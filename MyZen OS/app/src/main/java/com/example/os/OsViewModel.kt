package com.example.os

import android.app.Application
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Bitmap
import androidx.core.content.ContextCompat
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.util.UUID

class OsViewModel(application: Application) : AndroidViewModel(application) {
    val fs = OsFileSystem(application)
    private val prefs = application.getSharedPreferences("winos11_prefs", Context.MODE_PRIVATE)

    private val _settings = MutableStateFlow(loadSettings())
    val settings: StateFlow<OsSettings> = _settings.asStateFlow()

    private val _windows = MutableStateFlow<List<OsWindowState>>(emptyList())
    val windows: StateFlow<List<OsWindowState>> = _windows.asStateFlow()

    private val _activeWindowId = MutableStateFlow<String?>(null)
    val activeWindowId: StateFlow<String?> = _activeWindowId.asStateFlow()

    private val _activePopup = MutableStateFlow(ActivePopup.NONE)
    val activePopup: StateFlow<ActivePopup> = _activePopup.asStateFlow()

    private val _contextMenu = MutableStateFlow(DesktopContextMenuState())
    val contextMenu: StateFlow<DesktopContextMenuState> = _contextMenu.asStateFlow()

    private val _isLocked = MutableStateFlow(false)
    val isLocked: StateFlow<Boolean> = _isLocked.asStateFlow()

    private val _toastMessage = MutableStateFlow<String?>(null)
    val toastMessage: StateFlow<String?> = _toastMessage.asStateFlow()

    private val _telemetry = MutableStateFlow(OsSystemHelper.getTelemetry(application))
    val telemetry: StateFlow<SystemTelemetry> = _telemetry.asStateFlow()

    private val _installedApps = MutableStateFlow<List<InstalledAndroidApp>>(emptyList())
    val installedApps: StateFlow<List<InstalledAndroidApp>> = _installedApps.asStateFlow()

    private val _downloadedApps = MutableStateFlow<List<InstalledAndroidApp>>(emptyList())
    val downloadedApps: StateFlow<List<InstalledAndroidApp>> = _downloadedApps.asStateFlow()

    private val _pinnedPackages = MutableStateFlow<Set<String>>(
        prefs.getStringSet("pinned_desktop_packages", emptySet())?.toSet() ?: emptySet()
    )
    val pinnedPackages: StateFlow<Set<String>> = _pinnedPackages.asStateFlow()

    private val _recentDownloads = MutableStateFlow<List<DownloadNotice>>(emptyList())
    val recentDownloads: StateFlow<List<DownloadNotice>> = _recentDownloads.asStateFlow()

    private val _activeDownloadBanner = MutableStateFlow<DownloadNotice?>(null)
    val activeDownloadBanner: StateFlow<DownloadNotice?> = _activeDownloadBanner.asStateFlow()

    private val _chromeIcon = MutableStateFlow<Bitmap?>(null)
    val chromeIcon: StateFlow<Bitmap?> = _chromeIcon.asStateFlow()

    private val _playStoreIcon = MutableStateFlow<Bitmap?>(null)
    val playStoreIcon: StateFlow<Bitmap?> = _playStoreIcon.asStateFlow()

    private val _torchOn = MutableStateFlow(false)
    val torchOn: StateFlow<Boolean> = _torchOn.asStateFlow()

    private val _nightLight = MutableStateFlow(false)
    val nightLight: StateFlow<Boolean> = _nightLight.asStateFlow()

    private val _fsRevision = MutableStateFlow(0)
    val fsRevision: StateFlow<Int> = _fsRevision.asStateFlow()

    private val _recentApps = MutableStateFlow<List<OsAppId>>(
        listOf(OsAppId.FILE_EXPLORER, OsAppId.BROWSER, OsAppId.PLAY_STORE, OsAppId.SETTINGS)
    )
    val recentApps: StateFlow<List<OsAppId>> = _recentApps.asStateFlow()

    private var nextZ = 1
    private var openOffsetCount = 0

    private val packageAddedReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            val action = intent?.action ?: return
            val replacing = intent.getBooleanExtra(Intent.EXTRA_REPLACING, false)
            when (action) {
                Intent.ACTION_PACKAGE_ADDED -> refreshInstalledApps(detectNew = true)
                Intent.ACTION_PACKAGE_REPLACED -> refreshInstalledApps(detectNew = false)
                Intent.ACTION_PACKAGE_REMOVED -> if (!replacing) refreshInstalledApps(detectNew = false)
            }
        }
    }

    init {
        registerPackageReceiver()
        refreshInstalledApps(detectNew = true)
        viewModelScope.launch {
            while (true) {
                _telemetry.value = OsSystemHelper.getTelemetry(getApplication())
                delay(5000L)
            }
        }
    }

    private fun registerPackageReceiver() {
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_PACKAGE_ADDED)
            addAction(Intent.ACTION_PACKAGE_REPLACED)
            addAction(Intent.ACTION_PACKAGE_REMOVED)
            addDataScheme("package")
        }
        runCatching {
            ContextCompat.registerReceiver(
                getApplication(),
                packageAddedReceiver,
                filter,
                ContextCompat.RECEIVER_EXPORTED,
            )
        }
    }

    override fun onCleared() {
        runCatching { getApplication<Application>().unregisterReceiver(packageAddedReceiver) }
        super.onCleared()
    }

    fun refreshInstalledApps(detectNew: Boolean = true) {
        viewModelScope.launch {
            val ctx = getApplication<Application>()
            val list = withContext(Dispatchers.IO) { OsSystemHelper.queryInstalledApps(ctx) }
            val chrome = withContext(Dispatchers.IO) { OsSystemHelper.getRealChromeIcon(ctx) }
            val playStore = withContext(Dispatchers.IO) { OsSystemHelper.getRealPlayStoreIcon(ctx) }

            _installedApps.value = list
            _chromeIcon.value = chrome
            _playStoreIcon.value = playStore

            val currentPkgs = list.map { it.packageName }.toSet()
            val storedKnown = prefs.getStringSet("known_packages", null)
            val storedDownloaded = prefs.getStringSet("downloaded_packages", emptySet())?.toMutableSet() ?: mutableSetOf()

            if (storedKnown == null) {
                // First launch baseline so pre-installed system apps aren't flagged as newly downloaded
                prefs.edit().putStringSet("known_packages", currentPkgs).apply()
            } else {
                // Prune uninstalled packages from downloaded set
                storedDownloaded.retainAll(currentPkgs)
                if (detectNew) {
                    val newlyAdded = currentPkgs - storedKnown
                    if (newlyAdded.isNotEmpty()) {
                        storedDownloaded.addAll(newlyAdded)
                        val updatedKnown = storedKnown + newlyAdded
                        prefs.edit()
                            .putStringSet("known_packages", updatedKnown)
                            .putStringSet("downloaded_packages", storedDownloaded)
                            .apply()

                        val newApps = list.filter { it.packageName in newlyAdded }
                        newApps.forEach { app ->
                            val notice = DownloadNotice(
                                id = UUID.randomUUID().toString(),
                                title = app.label,
                                subtitle = "App downloaded & ready to open",
                                packageName = app.packageName,
                                icon = app.icon,
                            )
                            pushDownloadNotice(notice)
                        }
                    } else {
                        prefs.edit()
                            .putStringSet("downloaded_packages", storedDownloaded)
                            .apply()
                    }
                }
            }

            val activePinned = _pinnedPackages.value.intersect(currentPkgs)
            if (activePinned.size != _pinnedPackages.value.size) {
                _pinnedPackages.value = activePinned
                prefs.edit().putStringSet("pinned_desktop_packages", activePinned).apply()
            }

            // Show both newly downloaded apps AND user-pinned apps right inside WinOS 11 desktop
            val desktopPkgs = storedDownloaded + activePinned
            _downloadedApps.value = list.filter { it.packageName in desktopPkgs }

            // Also surface saved files in Downloads folder if recentDownloads is empty
            if (_recentDownloads.value.isEmpty()) {
                val savedFiles = withContext(Dispatchers.IO) {
                    fs.downloadsDir.listFiles()
                        .orEmpty()
                        .filter { it.isFile }
                        .sortedByDescending { it.lastModified() }
                        .take(5)
                }
                if (savedFiles.isNotEmpty()) {
                    _recentDownloads.value = savedFiles.map { f ->
                        DownloadNotice(
                            id = "file_${f.name}",
                            title = f.name,
                            subtitle = "Saved in Downloads",
                            filePath = f.absolutePath,
                            timestampMs = f.lastModified(),
                        )
                    }
                }
            }
        }
    }

    fun togglePinAppToDesktop(app: InstalledAndroidApp) {
        val current = _pinnedPackages.value.toMutableSet()
        val added = if (app.packageName in current) {
            current.remove(app.packageName)
            false
        } else {
            current.add(app.packageName)
            true
        }
        _pinnedPackages.value = current
        prefs.edit().putStringSet("pinned_desktop_packages", current).apply()
        val storedDownloaded = prefs.getStringSet("downloaded_packages", emptySet()) ?: emptySet()
        _downloadedApps.value = _installedApps.value.filter {
            it.packageName in storedDownloaded || it.packageName in current
        }
        showToast(if (added) "Added ${app.label} to WinOS 11" else "Removed ${app.label} from desktop")
    }

    private fun pushDownloadNotice(notice: DownloadNotice) {
        _recentDownloads.value = (listOf(notice) + _recentDownloads.value.filterNot {
            (notice.packageName != null && it.packageName == notice.packageName) ||
                (notice.filePath != null && it.filePath == notice.filePath)
        }).take(12)
        _activeDownloadBanner.value = notice
        val id = notice.id
        viewModelScope.launch {
            delay(8000L)
            if (_activeDownloadBanner.value?.id == id) {
                _activeDownloadBanner.value = null
            }
        }
    }

    fun onFileDownloaded(file: File) {
        notifyFsChanged()
        val notice = DownloadNotice(
            id = UUID.randomUUID().toString(),
            title = file.name,
            subtitle = "Saved to Downloads",
            filePath = file.absolutePath,
        )
        pushDownloadNotice(notice)
    }

    fun dismissDownloadBanner() {
        _activeDownloadBanner.value = null
    }

    fun clearRecentDownloads() {
        _recentDownloads.value = emptyList()
    }

    fun openDownloadNotice(notice: DownloadNotice, isCompactScreen: Boolean) {
        _activeDownloadBanner.value = null
        dismissPopups()
        when {
            notice.packageName != null -> {
                val ok = OsSystemHelper.launchPackage(getApplication(), notice.packageName)
                if (!ok) showToast("Could not open ${notice.title}")
            }
            notice.filePath != null -> {
                val file = File(notice.filePath)
                val ext = file.extension.lowercase()
                if (ext in setOf("txt", "md", "json", "kt", "csv", "log", "xml", "html")) {
                    openApp(OsAppId.NOTEPAD, filePathArg = file.absolutePath, isCompactScreen = isCompactScreen)
                } else {
                    openApp(OsAppId.FILE_EXPLORER, isCompactScreen = isCompactScreen)
                }
            }
        }
    }

    fun refreshTelemetry() {
        _telemetry.value = OsSystemHelper.getTelemetry(getApplication())
    }

    fun notifyFsChanged() {
        _fsRevision.value += 1
    }

    fun showToast(message: String) {
        _toastMessage.value = message
        viewModelScope.launch {
            delay(2600L)
            if (_toastMessage.value == message) _toastMessage.value = null
        }
    }

    fun dismissPopups() {
        _activePopup.value = ActivePopup.NONE
        _contextMenu.value = DesktopContextMenuState(visible = false)
    }

    fun togglePopup(popup: ActivePopup) {
        _contextMenu.value = DesktopContextMenuState(visible = false)
        _activePopup.value = if (_activePopup.value == popup) ActivePopup.NONE else popup
        if (_activePopup.value == ActivePopup.QUICK_SETTINGS) {
            refreshTelemetry()
        }
    }

    fun showContextMenu(xPx: Float, yPx: Float) {
        _activePopup.value = ActivePopup.NONE
        _contextMenu.value = DesktopContextMenuState(visible = true, xPx = xPx, yPx = yPx)
    }

    fun lockScreen() {
        dismissPopups()
        _isLocked.value = true
    }

    fun unlockScreen() {
        _isLocked.value = false
    }

    fun toggleNightLight() {
        _nightLight.value = !_nightLight.value
        showToast(if (_nightLight.value) "Night Light ON" else "Night Light OFF")
    }

    fun toggleFlashlight() {
        val (on, msg) = OsSystemHelper.toggleFlashlight(getApplication())
        _torchOn.value = on
        showToast(msg)
    }

    fun openApp(
        appId: OsAppId,
        filePathArg: String? = null,
        urlArg: String? = null,
        isCompactScreen: Boolean = false,
        forceInternalBrowser: Boolean = false,
    ) {
        dismissPopups()

        // Track recent apps
        _recentApps.value = (listOf(appId) + _recentApps.value.filterNot { it == appId }).take(6)

        // Launch the exact real Android Chrome app directly whenever Chrome is clicked
        if (appId == OsAppId.BROWSER && !forceInternalBrowser) {
            val launched = OsSystemHelper.launchRealChrome(getApplication(), urlArg)
            if (launched) {
                showToast("Opening Chrome...")
                return
            } else {
                showToast("Chrome app not found — opening built-in Chrome")
            }
        }

        // Launch the real Google Play Store app directly whenever Play Store is clicked
        if (appId == OsAppId.PLAY_STORE) {
            val launched = OsSystemHelper.launchRealPlayStore(getApplication())
            showToast(if (launched) "Opening Play Store..." else "Play Store not available on this device")
            return
        }

        // Reuse existing non-notepad/non-file window when no special argument is requested
        val existing = _windows.value.firstOrNull {
            it.appId == appId && (filePathArg == null || it.filePathArg == filePathArg) && (urlArg == null)
        }
        if (existing != null) {
            focusAndRestoreWindow(existing.id)
            return
        }

        val (defaultW, defaultH) = when (appId) {
            OsAppId.CALCULATOR -> 340f to 520f
            OsAppId.NOTEPAD -> 640f to 460f
            OsAppId.TERMINAL -> 680f to 440f
            OsAppId.SETTINGS -> 780f to 540f
            OsAppId.TASK_MANAGER -> 680f to 480f
            OsAppId.BROWSER -> 840f to 560f
            OsAppId.FILE_EXPLORER, OsAppId.RECYCLE_BIN -> 780f to 520f
            OsAppId.PLAY_STORE -> 780f to 520f
        }

        val cascade = (openOffsetCount % 6) * 28f
        openOffsetCount++

        val id = UUID.randomUUID().toString()
        val windowTitle = when {
            appId == OsAppId.NOTEPAD && filePathArg != null -> "${File(filePathArg).name} - Notepad"
            else -> appId.title
        }

        val win = OsWindowState(
            id = id,
            appId = appId,
            title = windowTitle,
            xDp = 96f + cascade,
            yDp = 32f + cascade,
            widthDp = defaultW,
            heightDp = defaultH,
            isMinimized = false,
            isMaximized = isCompactScreen,
            zIndex = ++nextZ,
            filePathArg = filePathArg,
            urlArg = urlArg,
        )
        _windows.value = _windows.value + win
        _activeWindowId.value = id
    }

    fun focusAndRestoreWindow(id: String) {
        val z = ++nextZ
        _windows.value = _windows.value.map { w ->
            if (w.id == id) w.copy(isMinimized = false, zIndex = z) else w
        }
        _activeWindowId.value = id
    }

    fun minimizeWindow(id: String) {
        _windows.value = _windows.value.map { w ->
            if (w.id == id) w.copy(isMinimized = true) else w
        }
        if (_activeWindowId.value == id) {
            _activeWindowId.value = _windows.value
                .filter { !it.isMinimized }
                .maxByOrNull { it.zIndex }?.id
        }
    }

    fun toggleMaximizeWindow(id: String) {
        val z = ++nextZ
        _windows.value = _windows.value.map { w ->
            if (w.id == id) w.copy(isMaximized = !w.isMaximized, isMinimized = false, zIndex = z) else w
        }
        _activeWindowId.value = id
    }

    fun closeWindow(id: String) {
        _windows.value = _windows.value.filterNot { it.id == id }
        if (_activeWindowId.value == id) {
            _activeWindowId.value = _windows.value
                .filter { !it.isMinimized }
                .maxByOrNull { it.zIndex }?.id
        }
    }

    fun closeAllWindows() {
        _windows.value = emptyList()
        _activeWindowId.value = null
    }

    fun onTaskbarAppClicked(appId: OsAppId, isCompactScreen: Boolean) {
        dismissPopups()
        if (appId == OsAppId.BROWSER || appId == OsAppId.PLAY_STORE) {
            openApp(appId, isCompactScreen = isCompactScreen)
            return
        }
        val matching = _windows.value.filter { it.appId == appId }
        if (matching.isEmpty()) {
            openApp(appId, isCompactScreen = isCompactScreen)
            return
        }
        val top = matching.maxByOrNull { it.zIndex } ?: return
        if (!top.isMinimized && _activeWindowId.value == top.id) {
            minimizeWindow(top.id)
        } else {
            focusAndRestoreWindow(top.id)
        }
    }

    fun moveWindow(id: String, deltaXDp: Float, deltaYDp: Float, maxW: Float, maxH: Float) {
        _windows.value = _windows.value.map { w ->
            if (w.id == id && !w.isMaximized) {
                val newX = (w.xDp + deltaXDp).coerceIn(-w.widthDp * 0.45f, (maxW - 140f).coerceAtLeast(0f))
                val newY = (w.yDp + deltaYDp).coerceIn(0f, (maxH - 80f).coerceAtLeast(0f))
                w.copy(xDp = newX, yDp = newY)
            } else w
        }
    }

    fun showDesktop() {
        dismissPopups()
        val anyVisible = _windows.value.any { !it.isMinimized }
        if (anyVisible) {
            _windows.value = _windows.value.map { it.copy(isMinimized = true) }
            _activeWindowId.value = null
        } else {
            _windows.value = _windows.value.map { it.copy(isMinimized = false) }
            _activeWindowId.value = _windows.value.maxByOrNull { it.zIndex }?.id
        }
    }

    fun cycleWindowFocus() {
        val list = _windows.value
        if (list.isEmpty()) return
        val curIdx = list.indexOfFirst { it.id == _activeWindowId.value }
        val next = list[(curIdx + 1) % list.size]
        focusAndRestoreWindow(next.id)
    }

    fun updateWindowTitle(id: String, newTitle: String) {
        _windows.value = _windows.value.map { w ->
            if (w.id == id) w.copy(title = newTitle) else w
        }
    }

    fun launchAndroidApp(app: InstalledAndroidApp) {
        dismissPopups()
        val ok = OsSystemHelper.launchPackage(getApplication(), app.packageName)
        showToast(if (ok) "Launched ${app.label}" else "Could not open ${app.label}")
    }

    fun launchAndroidSetting(target: String) {
        dismissPopups()
        OsSystemHelper.openAndroidSetting(getApplication(), target)
    }

    fun updateSettings(transform: (OsSettings) -> OsSettings) {
        val next = transform(_settings.value)
        _settings.value = next
        saveSettings(next)
    }

    private fun loadSettings(): OsSettings {
        val dark = prefs.getBoolean("dark_theme", true)
        val wpName = prefs.getString("wallpaper", WallpaperStyle.BLOOM_DARK.name)
        val wp = runCatching { WallpaperStyle.valueOf(wpName.orEmpty()) }.getOrDefault(WallpaperStyle.BLOOM_DARK)
        val alignName = prefs.getString("taskbar_align", TaskbarAlign.CENTER.name)
        val align = runCatching { TaskbarAlign.valueOf(alignName.orEmpty()) }.getOrDefault(TaskbarAlign.CENTER)
        val accentName = prefs.getString("accent", AccentOption.SKY.name)
        val accent = runCatching { AccentOption.valueOf(accentName.orEmpty()) }.getOrDefault(AccentOption.SKY)
        val showIcons = prefs.getBoolean("show_desktop_icons", true)
        val userName = prefs.getString("user_name", "User").orEmpty().ifBlank { "User" }
        return OsSettings(dark, wp, align, accent, showIcons, userName)
    }

    private fun saveSettings(s: OsSettings) {
        prefs.edit()
            .putBoolean("dark_theme", s.darkTheme)
            .putString("wallpaper", s.wallpaper.name)
            .putString("taskbar_align", s.taskbarAlign.name)
            .putString("accent", s.accent.name)
            .putBoolean("show_desktop_icons", s.showDesktopIcons)
            .putString("user_name", s.userName)
            .apply()
    }
}
