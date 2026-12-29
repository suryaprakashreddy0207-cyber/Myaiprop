package com.example.os

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.Environment
import android.os.StatFs
import android.provider.MediaStore
import android.provider.Settings

object OsSystemHelper {
    private var torchEnabled = false

    fun getTelemetry(context: Context): SystemTelemetry {
        val bm = context.getSystemService(Context.BATTERY_SERVICE) as? BatteryManager
        val battery = bm?.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)?.coerceIn(0, 100) ?: -1
        val isCharging = bm?.isCharging ?: false

        val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
        val memInfo = ActivityManager.MemoryInfo()
        am?.getMemoryInfo(memInfo)
        val totalRamMb = memInfo.totalMem / (1024L * 1024L)
        val usedRamMb = (memInfo.totalMem - memInfo.availMem).coerceAtLeast(0L) / (1024L * 1024L)

        val stat = runCatching { StatFs(Environment.getDataDirectory().path) }.getOrNull()
        val totalBytes = stat?.totalBytes ?: 1L
        val availBytes = stat?.availableBytes ?: 0L
        val totalGb = totalBytes / (1024f * 1024f * 1024f)
        val usedGb = (totalBytes - availBytes).coerceAtLeast(0L) / (1024f * 1024f * 1024f)

        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
        val caps = cm?.getNetworkCapabilities(cm.activeNetwork)
        val wifiConnected = caps?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) == true ||
            caps?.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) == true

        val config = context.resources.configuration
        val pm = context.packageManager
        val isPc = runCatching { pm.hasSystemFeature(PackageManager.FEATURE_PC) }.getOrDefault(false)
        val isDeskUi = (config.uiMode and Configuration.UI_MODE_TYPE_MASK) == Configuration.UI_MODE_TYPE_DESK
        val hasHwKb = config.keyboard == Configuration.KEYBOARD_QWERTY ||
            config.hardKeyboardHidden == Configuration.HARDKEYBOARDHIDDEN_NO

        return SystemTelemetry(
            androidVersion = Build.VERSION.RELEASE ?: "17",
            apiLevel = Build.VERSION.SDK_INT,
            deviceModel = "${Build.MANUFACTURER.orEmpty()} ${Build.MODEL.orEmpty()}".trim().ifEmpty { "WinOS 11 PC" },
            batteryPercent = battery,
            isCharging = isCharging,
            ramUsedMb = usedRamMb,
            ramTotalMb = totalRamMb,
            storageUsedGb = usedGb,
            storageTotalGb = totalGb,
            isWifiConnected = wifiConnected,
            isDesktopFormFactor = isPc || isDeskUi || config.smallestScreenWidthDp >= 600,
            hasHardwareKeyboard = hasHwKb,
        )
    }

    fun queryInstalledApps(context: Context): List<InstalledAndroidApp> {
        val pm = context.packageManager
        val myPkg = context.packageName
        val mainIntent = Intent(Intent.ACTION_MAIN, null).addCategory(Intent.CATEGORY_LAUNCHER)
        val resolved = runCatching { pm.queryIntentActivities(mainIntent, 0) }.getOrDefault(emptyList())
        return resolved
            .mapNotNull { info ->
                val pkg = info.activityInfo?.packageName ?: return@mapNotNull null
                if (pkg == myPkg) return@mapNotNull null
                val label = info.loadLabel(pm)?.toString()?.trim().orEmpty()
                if (label.isEmpty()) return@mapNotNull null
                val iconBmp = runCatching { drawableToBitmap(info.loadIcon(pm)) }.getOrNull()
                InstalledAndroidApp(label = label, packageName = pkg, icon = iconBmp)
            }
            .distinctBy { it.packageName }
            .sortedBy { it.label.lowercase() }
    }

    fun getAppIcon(context: Context, packageName: String): Bitmap? = runCatching {
        val drawable = context.packageManager.getApplicationIcon(packageName)
        drawableToBitmap(drawable)
    }.getOrNull()

    fun getRealChromeIcon(context: Context): Bitmap? =
        getAppIcon(context, "com.android.chrome")

    fun isChromeInstalled(context: Context): Boolean =
        context.packageManager.getLaunchIntentForPackage("com.android.chrome") != null

    fun launchRealChrome(context: Context, url: String? = null): Boolean {
        val chromePackages = listOf(
            "com.android.chrome",
            "com.chrome.beta",
            "com.chrome.dev",
            "com.chrome.canary",
        )
        val safeUrl = url?.takeIf { it.isNotBlank() }?.let {
            if (it.startsWith("http://") || it.startsWith("https://")) it else "https://$it"
        }
        val pm = context.packageManager

        for (pkg in chromePackages) {
            if (safeUrl != null) {
                val viewIntent = Intent(Intent.ACTION_VIEW, Uri.parse(safeUrl)).apply {
                    setPackage(pkg)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                if (viewIntent.resolveActivity(pm) != null) {
                    val ok = runCatching { context.startActivity(viewIntent); true }.getOrDefault(false)
                    if (ok) return true
                }
            }
            if (launchPackage(context, pkg)) return true
        }

        // Fall back to system default browser for full Google/Gmail sign-in support
        if (safeUrl != null) {
            return openUrl(context, safeUrl)
        }
        return false
    }

    fun launchGmail(context: Context): Boolean {
        if (launchPackage(context, "com.google.android.gm")) return true
        return launchRealChrome(context, "https://mail.google.com")
    }

    fun openFileExternally(context: Context, file: java.io.File): Boolean = runCatching {
        val uri = androidx.core.content.FileProvider.getUriForFile(
            context,
            "${context.packageName}.fileprovider",
            file,
        )
        val ext = file.extension.lowercase()
        val mime = android.webkit.MimeTypeMap.getSingleton()
            .getMimeTypeFromExtension(ext)
            ?: if (ext == "apk") "application/vnd.android.package-archive" else "*/*"
        val intent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, mime)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        if (intent.resolveActivity(context.packageManager) != null) {
            context.startActivity(intent)
            true
        } else {
            false
        }
    }.getOrDefault(false)

    fun getRealPlayStoreIcon(context: Context): Bitmap? =
        getAppIcon(context, "com.android.vending")

    fun isPlayStoreInstalled(context: Context): Boolean =
        context.packageManager.getLaunchIntentForPackage("com.android.vending") != null

    fun launchRealPlayStore(context: Context): Boolean {
        val playPkg = "com.android.vending"
        if (launchPackage(context, playPkg)) return true
        return openUrl(context, "https://play.google.com/store")
    }

    fun launchPackage(context: Context, packageName: String): Boolean = runCatching {
        val intent = context.packageManager.getLaunchIntentForPackage(packageName) ?: return false
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        true
    }.getOrDefault(false)

    fun launchAppByNameOrUrl(context: Context, nameOrPkg: String): String {
        val lower = nameOrPkg.trim().lowercase()
        val pm = context.packageManager

        val aliases = mapOf(
            "chrome" to ("com.android.chrome" to "https://www.google.com"),
            "youtube" to ("com.google.android.youtube" to "https://www.youtube.com"),
            "gmail" to ("com.google.android.gm" to "https://mail.google.com"),
            "maps" to ("com.google.android.apps.maps" to "https://maps.google.com"),
            "photos" to ("com.google.android.apps.photos" to "https://photos.google.com"),
            "spotify" to ("com.spotify.music" to "https://open.spotify.com"),
            "whatsapp" to ("com.whatsapp" to "https://web.whatsapp.com"),
            "play store" to ("com.android.vending" to "https://play.google.com/store"),
        )
        aliases[lower]?.let { (pkg, webUrl) ->
            if (launchPackage(context, pkg)) return "Opened $nameOrPkg"
            if (openUrl(context, webUrl)) return "Opened $nameOrPkg in browser"
        }

        if (lower == "camera") {
            val cam = Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            if (cam.resolveActivity(pm) != null) {
                context.startActivity(cam)
                return "Opened Camera"
            }
        }
        if (lower.contains(".")) {
            if (launchPackage(context, nameOrPkg.trim())) return "Opened $nameOrPkg"
        }
        val fuzzy = queryInstalledApps(context).firstOrNull {
            it.label.lowercase() == lower || it.label.lowercase().contains(lower)
        }
        if (fuzzy != null && launchPackage(context, fuzzy.packageName)) {
            return "Opened ${fuzzy.label}"
        }
        return "App \"$nameOrPkg\" not installed on this device"
    }

    fun openUrl(context: Context, url: String): Boolean = runCatching {
        val safeUrl = if (url.startsWith("http://") || url.startsWith("https://")) url else "https://$url"
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(safeUrl)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        if (intent.resolveActivity(context.packageManager) != null) {
            context.startActivity(intent)
            true
        } else false
    }.getOrDefault(false)

    fun openAndroidSetting(context: Context, target: String): Boolean {
        val action = when (target.lowercase()) {
            "wifi" -> Settings.ACTION_WIFI_SETTINGS
            "bluetooth" -> Settings.ACTION_BLUETOOTH_SETTINGS
            "display" -> Settings.ACTION_DISPLAY_SETTINGS
            "sound" -> Settings.ACTION_SOUND_SETTINGS
            "battery" -> Settings.ACTION_BATTERY_SAVER_SETTINGS
            "storage" -> Settings.ACTION_INTERNAL_STORAGE_SETTINGS
            "apps" -> Settings.ACTION_APPLICATION_SETTINGS
            "home", "launcher" -> Settings.ACTION_HOME_SETTINGS
            "location" -> Settings.ACTION_LOCATION_SOURCE_SETTINGS
            else -> Settings.ACTION_SETTINGS
        }
        return runCatching {
            context.startActivity(Intent(action).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            true
        }.getOrElse {
            runCatching {
                context.startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                true
            }.getOrDefault(false)
        }
    }

    fun openAppInfo(context: Context, packageName: String) {
        runCatching {
            val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                data = Uri.parse("package:$packageName")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }
    }

    fun toggleFlashlight(context: Context): Pair<Boolean, String> = runCatching {
        val cm = context.getSystemService(Context.CAMERA_SERVICE) as? CameraManager
            ?: return false to "Flashlight unavailable"
        val camId = cm.cameraIdList.firstOrNull { id ->
            cm.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
        } ?: return false to "No flash hardware on this device"
        val next = !torchEnabled
        cm.setTorchMode(camId, next)
        torchEnabled = next
        next to if (next) "Flashlight ON" else "Flashlight OFF"
    }.getOrElse {
        false to "Flashlight unavailable"
    }

    fun isTorchOn(): Boolean = torchEnabled

    private fun drawableToBitmap(drawable: Drawable): Bitmap {
        if (drawable is BitmapDrawable && drawable.bitmap != null) {
            return Bitmap.createScaledBitmap(drawable.bitmap, 96, 96, true)
        }
        val bmp = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        drawable.setBounds(0, 0, 96, 96)
        drawable.draw(canvas)
        return bmp
    }
}
