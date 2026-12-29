package com.example.os

import android.graphics.Bitmap
import androidx.compose.ui.graphics.Color
import com.example.ui.theme.WinBlue
import com.example.ui.theme.WinCyanAccent
import com.example.ui.theme.WinEmeraldAccent
import com.example.ui.theme.WinSky
import com.example.ui.theme.WinVioletAccent

enum class OsAppId(val title: String) {
    FILE_EXPLORER("File Explorer"),
    BROWSER("Chrome"),
    PLAY_STORE("Play Store"),
    NOTEPAD("Notepad"),
    CALCULATOR("Calculator"),
    TERMINAL("Terminal"),
    SETTINGS("Settings"),
    TASK_MANAGER("Task Manager"),
    RECYCLE_BIN("Recycle Bin"),
}

data class DownloadNotice(
    val id: String,
    val title: String,
    val subtitle: String,
    val packageName: String? = null,
    val filePath: String? = null,
    val icon: Bitmap? = null,
    val timestampMs: Long = System.currentTimeMillis(),
)

data class OsWindowState(
    val id: String,
    val appId: OsAppId,
    val title: String,
    val xDp: Float,
    val yDp: Float,
    val widthDp: Float,
    val heightDp: Float,
    val isMinimized: Boolean = false,
    val isMaximized: Boolean = false,
    val zIndex: Int = 1,
    val filePathArg: String? = null,
    val urlArg: String? = null,
)

enum class WallpaperStyle(val label: String) {
    BLOOM_DARK("Bloom Dark"),
    BLOOM_LIGHT("Bloom Light"),
    MIDNIGHT_BLUE("Midnight Flow"),
}

enum class TaskbarAlign(val label: String) {
    CENTER("Center"),
    LEFT("Left"),
}

enum class AccentOption(val label: String, val color: Color) {
    SKY("Windows Blue", WinSky),
    COBALT("Classic Blue", WinBlue),
    TEAL("Fluent Teal", WinCyanAccent),
    VIOLET("Royal Violet", WinVioletAccent),
    EMERALD("Forest Green", WinEmeraldAccent),
}

data class OsSettings(
    val darkTheme: Boolean = true,
    val wallpaper: WallpaperStyle = WallpaperStyle.BLOOM_DARK,
    val taskbarAlign: TaskbarAlign = TaskbarAlign.CENTER,
    val accent: AccentOption = AccentOption.SKY,
    val showDesktopIcons: Boolean = true,
    val userName: String = "User",
)

data class OsFileEntry(
    val name: String,
    val path: String,
    val isDirectory: Boolean,
    val sizeBytes: Long,
    val lastModifiedMs: Long,
    val extension: String,
)

data class InstalledAndroidApp(
    val label: String,
    val packageName: String,
    val icon: Bitmap?,
)

data class SystemTelemetry(
    val androidVersion: String,
    val apiLevel: Int,
    val deviceModel: String,
    val batteryPercent: Int,
    val isCharging: Boolean,
    val ramUsedMb: Long,
    val ramTotalMb: Long,
    val storageUsedGb: Float,
    val storageTotalGb: Float,
    val isWifiConnected: Boolean,
    val isDesktopFormFactor: Boolean,
    val hasHardwareKeyboard: Boolean,
)

enum class ActivePopup {
    NONE,
    START_MENU,
    QUICK_SETTINGS,
    CALENDAR,
    POWER_MENU,
}

data class DesktopContextMenuState(
    val visible: Boolean = false,
    val xPx: Float = 0f,
    val yPx: Float = 0f,
)
