package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowColumn
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.isAltPressed
import androidx.compose.ui.input.key.isCtrlPressed
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.os.ActivePopup
import com.example.os.OsAppId
import com.example.os.OsViewModel
import com.example.os.OsWindowState
import com.example.os.WallpaperStyle
import com.example.ui.apps.BrowserApp
import com.example.ui.apps.CalculatorApp
import com.example.ui.apps.FileExplorerApp
import com.example.ui.apps.NotepadApp
import com.example.ui.apps.SettingsApp
import com.example.ui.apps.TaskManagerApp
import com.example.ui.apps.TerminalApp
import com.example.ui.components.DesktopContextMenu
import com.example.ui.components.DesktopIconTile
import com.example.ui.components.DesktopWallpaperBackground
import com.example.ui.components.DownloadedAppDesktopTile
import com.example.ui.components.FloatingOsWindow
import com.example.ui.components.Win11CalendarPopup
import com.example.ui.components.Win11DownloadNotificationBanner
import com.example.ui.components.Win11QuickSettings
import com.example.ui.components.Win11StartMenu
import com.example.ui.components.Win11Taskbar
import com.example.ui.components.WinLockScreen
import com.example.ui.theme.LocalWinOsPalette
import com.example.ui.theme.WinOS11Theme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val vm: OsViewModel = viewModel()
            val settings by vm.settings.collectAsStateWithLifecycle()

            WinOS11Theme(
                darkTheme = settings.darkTheme,
                accentColor = settings.accent.color,
            ) {
                WinOS11DesktopShell(vm = vm)
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun WinOS11DesktopShell(vm: OsViewModel) {
    val settings by vm.settings.collectAsStateWithLifecycle()
    val windows by vm.windows.collectAsStateWithLifecycle()
    val activeWindowId by vm.activeWindowId.collectAsStateWithLifecycle()
    val activePopup by vm.activePopup.collectAsStateWithLifecycle()
    val contextMenu by vm.contextMenu.collectAsStateWithLifecycle()
    val isLocked by vm.isLocked.collectAsStateWithLifecycle()
    val toastMessage by vm.toastMessage.collectAsStateWithLifecycle()
    val telemetry by vm.telemetry.collectAsStateWithLifecycle()
    val installedApps by vm.installedApps.collectAsStateWithLifecycle()
    val downloadedApps by vm.downloadedApps.collectAsStateWithLifecycle()
    val recentDownloads by vm.recentDownloads.collectAsStateWithLifecycle()
    val activeDownloadBanner by vm.activeDownloadBanner.collectAsStateWithLifecycle()
    val chromeIcon by vm.chromeIcon.collectAsStateWithLifecycle()
    val playStoreIcon by vm.playStoreIcon.collectAsStateWithLifecycle()
    val torchOn by vm.torchOn.collectAsStateWithLifecycle()
    val nightLight by vm.nightLight.collectAsStateWithLifecycle()
    val fsRevision by vm.fsRevision.collectAsStateWithLifecycle()
    val recentApps by vm.recentApps.collectAsStateWithLifecycle()

    // Re-check for newly downloaded/installed apps whenever returning from Chrome or Play Store
    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                vm.refreshInstalledApps(detectNew = true)
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    val wallpaperRes = when (settings.wallpaper) {
        WallpaperStyle.BLOOM_LIGHT -> R.drawable.img_wallpaper_bloom_light
        WallpaperStyle.BLOOM_DARK, WallpaperStyle.MIDNIGHT_BLUE -> R.drawable.img_wallpaper_bloom_dark
    }

    if (isLocked) {
        WinLockScreen(
            wallpaperResId = wallpaperRes,
            userName = settings.userName,
            telemetry = telemetry,
            onUnlock = vm::unlockScreen,
        )
        return
    }

    // Back button behavior on Android devices / tablets
    BackHandler(enabled = activePopup != ActivePopup.NONE || contextMenu.visible || windows.any { !it.isMinimized }) {
        when {
            activePopup != ActivePopup.NONE || contextMenu.visible -> vm.dismissPopups()
            else -> {
                val top = windows.filter { !it.isMinimized }.maxByOrNull { it.zIndex }
                if (top != null) vm.minimizeWindow(top.id)
            }
        }
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .onPreviewKeyEvent { ev ->
                if (ev.type != KeyEventType.KeyDown) return@onPreviewKeyEvent false
                when {
                    ev.isCtrlPressed && ev.key == Key.E -> {
                        vm.openApp(OsAppId.FILE_EXPLORER)
                        true
                    }
                    ev.isCtrlPressed && ev.key == Key.Escape -> {
                        vm.togglePopup(ActivePopup.START_MENU)
                        true
                    }
                    ev.isAltPressed && ev.key == Key.Tab -> {
                        vm.cycleWindowFocus()
                        true
                    }
                    ev.isAltPressed && ev.key == Key.F4 -> {
                        activeWindowId?.let { vm.closeWindow(it) }
                        true
                    }
                    ev.key == Key.Escape && (activePopup != ActivePopup.NONE || contextMenu.visible) -> {
                        vm.dismissPopups()
                        true
                    }
                    else -> false
                }
            },
    ) {
        val isCompact = maxWidth < 600.dp

        DesktopWallpaperBackground(wallpaperResId = wallpaperRes) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .windowInsetsPadding(WindowInsets.safeDrawing),
            ) {
                // Main Desktop Canvas (above Taskbar)
                BoxWithConstraints(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .pointerInput(Unit) {
                            detectTapGestures(
                                onTap = { vm.dismissPopups() },
                                onLongPress = { offset -> vm.showContextMenu(offset.x, offset.y) },
                            )
                        }
                        .testTag("win11_desktop_canvas"),
                ) {
                    val desktopW = maxWidth.value
                    val desktopH = maxHeight.value

                    // Desktop Icons Column / Grid (larger & clearer for both preview & laptop screens)
                    if (settings.showDesktopIcons) {
                        FlowColumn(
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(horizontal = 14.dp, vertical = 16.dp),
                        ) {
                            DesktopIconTile(
                                label = "This PC",
                                isThisPc = true,
                                onOpen = { vm.openApp(OsAppId.FILE_EXPLORER, isCompactScreen = isCompact) },
                            )
                            OsAppId.entries.forEach { appId ->
                                DesktopIconTile(
                                    label = appId.title,
                                    appId = appId,
                                    chromeIconBitmap = chromeIcon,
                                    playStoreIconBitmap = playStoreIcon,
                                    onOpen = { vm.openApp(appId, isCompactScreen = isCompact) },
                                )
                            }
                            downloadedApps.forEach { app ->
                                DownloadedAppDesktopTile(
                                    app = app,
                                    onOpen = { vm.launchAndroidApp(app) },
                                )
                            }
                        }
                    }

                    // Floating OS Windows
                    windows.forEach { win ->
                        FloatingOsWindow(
                            window = win,
                            isActive = win.id == activeWindowId,
                            desktopWidthDp = desktopW,
                            desktopHeightDp = desktopH,
                            chromeIconBitmap = chromeIcon,
                            playStoreIconBitmap = playStoreIcon,
                            onFocus = { vm.focusAndRestoreWindow(win.id) },
                            onMove = { dx, dy -> vm.moveWindow(win.id, dx, dy, desktopW, desktopH) },
                            onMinimize = { vm.minimizeWindow(win.id) },
                            onToggleMaximize = { vm.toggleMaximizeWindow(win.id) },
                            onClose = { vm.closeWindow(win.id) },
                        ) {
                            RenderOsWindowContent(
                                win = win,
                                vm = vm,
                                fsRevision = fsRevision,
                                isCompact = isCompact,
                                chromeIcon = chromeIcon,
                            )
                        }
                    }

                    // Start Menu Overlay
                    androidx.compose.animation.AnimatedVisibility(
                        visible = activePopup == ActivePopup.START_MENU,
                        enter = slideInVertically(initialOffsetY = { it / 4 }) + fadeIn(),
                        exit = slideOutVertically(targetOffsetY = { it / 4 }) + fadeOut(),
                        modifier = Modifier
                            .align(if (settings.taskbarAlign == com.example.os.TaskbarAlign.LEFT && !isCompact) Alignment.BottomStart else Alignment.BottomCenter)
                            .padding(bottom = 10.dp, start = 10.dp, end = 10.dp)
                            .zIndex(999f),
                    ) {
                        Win11StartMenu(
                            userName = settings.userName,
                            recentApps = recentApps,
                            installedApps = installedApps,
                            downloadedApps = downloadedApps,
                            recentDownloads = recentDownloads,
                            chromeIconBitmap = chromeIcon,
                            playStoreIconBitmap = playStoreIcon,
                            onOpenOsApp = { vm.openApp(it, isCompactScreen = isCompact) },
                            onLaunchAndroidApp = vm::launchAndroidApp,
                            onOpenDownloadNotice = { vm.openDownloadNotice(it, isCompactScreen = isCompact) },
                            onLock = vm::lockScreen,
                            onRestartDesktop = {
                                vm.closeAllWindows()
                                vm.dismissPopups()
                                vm.showToast("Desktop restarted")
                            },
                            onOpenAndroidLauncher = { vm.launchAndroidSetting("settings") },
                        )
                    }

                    // Quick Settings Overlay
                    androidx.compose.animation.AnimatedVisibility(
                        visible = activePopup == ActivePopup.QUICK_SETTINGS,
                        enter = slideInVertically(initialOffsetY = { it / 4 }) + fadeIn(),
                        exit = slideOutVertically(targetOffsetY = { it / 4 }) + fadeOut(),
                        modifier = Modifier
                            .align(Alignment.BottomEnd)
                            .padding(bottom = 10.dp, end = 10.dp)
                            .zIndex(999f),
                    ) {
                        Win11QuickSettings(
                            telemetry = telemetry,
                            nightLight = nightLight,
                            torchOn = torchOn,
                            onToggleNightLight = vm::toggleNightLight,
                            onToggleFlashlight = vm::toggleFlashlight,
                            onOpenSetting = vm::launchAndroidSetting,
                            onOpenOsSettings = { vm.openApp(OsAppId.SETTINGS, isCompactScreen = isCompact) },
                        )
                    }

                    // Calendar Popup Overlay
                    androidx.compose.animation.AnimatedVisibility(
                        visible = activePopup == ActivePopup.CALENDAR,
                        enter = slideInVertically(initialOffsetY = { it / 4 }) + fadeIn(),
                        exit = slideOutVertically(targetOffsetY = { it / 4 }) + fadeOut(),
                        modifier = Modifier
                            .align(Alignment.BottomEnd)
                            .padding(bottom = 10.dp, end = 10.dp)
                            .zIndex(999f),
                    ) {
                        Win11CalendarPopup()
                    }

                    // Context Menu (long-press / right-click feel)
                    if (contextMenu.visible) {
                        DesktopContextMenu(
                            onRefresh = {
                                vm.refreshInstalledApps()
                                vm.refreshTelemetry()
                                vm.notifyFsChanged()
                                vm.dismissPopups()
                                vm.showToast("Desktop refreshed")
                            },
                            onOpenExplorer = { vm.openApp(OsAppId.FILE_EXPLORER, isCompactScreen = isCompact) },
                            onOpenTerminal = { vm.openApp(OsAppId.TERMINAL, isCompactScreen = isCompact) },
                            onOpenSettings = { vm.openApp(OsAppId.SETTINGS, isCompactScreen = isCompact) },
                            onToggleWallpaper = {
                                val list = WallpaperStyle.entries
                                val next = list[(list.indexOf(settings.wallpaper) + 1) % list.size]
                                vm.updateSettings { it.copy(wallpaper = next, darkTheme = next != WallpaperStyle.BLOOM_LIGHT) }
                                vm.dismissPopups()
                            },
                            modifier = Modifier
                                .align(Alignment.Center)
                                .zIndex(1000f),
                        )
                    }

                    // Download Detection Banner ("You downloaded this")
                    androidx.compose.animation.AnimatedVisibility(
                        visible = activeDownloadBanner != null,
                        enter = slideInVertically(initialOffsetY = { it / 2 }) + fadeIn(),
                        exit = slideOutVertically(targetOffsetY = { it / 2 }) + fadeOut(),
                        modifier = Modifier
                            .align(Alignment.BottomEnd)
                            .padding(end = 14.dp, bottom = 14.dp)
                            .zIndex(1200f),
                    ) {
                        activeDownloadBanner?.let { notice ->
                            Win11DownloadNotificationBanner(
                                notice = notice,
                                onOpen = { vm.openDownloadNotice(notice, isCompactScreen = isCompact) },
                                onDismiss = vm::dismissDownloadBanner,
                            )
                        }
                    }

                    // Toast Notification
                    androidx.compose.animation.AnimatedVisibility(
                        visible = !toastMessage.isNullOrBlank() && activeDownloadBanner == null,
                        enter = fadeIn(),
                        exit = fadeOut(),
                        modifier = Modifier
                            .align(Alignment.BottomEnd)
                            .padding(end = 14.dp, bottom = 14.dp)
                            .zIndex(1100f),
                    ) {
                        val palette = LocalWinOsPalette.current
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = palette.popupBg,
                            border = BorderStroke(1.dp, palette.accent.copy(alpha = 0.55f)),
                            shadowElevation = 12.dp,
                        ) {
                            Text(
                                text = toastMessage.orEmpty(),
                                color = palette.textPrimary,
                                fontSize = 12.5.sp,
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                            )
                        }
                    }
                }

                // Bottom Windows 11 Taskbar
                Win11Taskbar(
                    align = settings.taskbarAlign,
                    isCompact = isCompact,
                    openWindows = windows,
                    activeWindowId = activeWindowId,
                    activePopup = activePopup,
                    telemetry = telemetry,
                    chromeIconBitmap = chromeIcon,
                    playStoreIconBitmap = playStoreIcon,
                    onToggleStartMenu = { vm.togglePopup(ActivePopup.START_MENU) },
                    onToggleQuickSettings = { vm.togglePopup(ActivePopup.QUICK_SETTINGS) },
                    onToggleCalendar = { vm.togglePopup(ActivePopup.CALENDAR) },
                    onAppIconClick = { appId -> vm.onTaskbarAppClicked(appId, isCompactScreen = isCompact) },
                    onShowDesktop = vm::showDesktop,
                )
            }

            // Night Light warm tint overlay
            if (nightLight) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Color(0x24FF9E44))
                        .zIndex(2000f),
                )
            }
        }
    }
}

@Composable
private fun RenderOsWindowContent(
    win: OsWindowState,
    vm: OsViewModel,
    fsRevision: Int,
    isCompact: Boolean,
    chromeIcon: android.graphics.Bitmap?,
) {
    val telemetry by vm.telemetry.collectAsStateWithLifecycle()
    val settings by vm.settings.collectAsStateWithLifecycle()
    val installedApps by vm.installedApps.collectAsStateWithLifecycle()
    val pinnedPackages by vm.pinnedPackages.collectAsStateWithLifecycle()
    val windows by vm.windows.collectAsStateWithLifecycle()

    when (win.appId) {
        OsAppId.FILE_EXPLORER -> FileExplorerApp(
            fs = vm.fs,
            fsRevision = fsRevision,
            startInRecycleBin = false,
            onFsChanged = vm::notifyFsChanged,
            onOpenInNotepad = { path -> vm.openApp(OsAppId.NOTEPAD, filePathArg = path, isCompactScreen = isCompact) },
            onToast = vm::showToast,
        )
        OsAppId.RECYCLE_BIN -> FileExplorerApp(
            fs = vm.fs,
            fsRevision = fsRevision,
            startInRecycleBin = true,
            onFsChanged = vm::notifyFsChanged,
            onOpenInNotepad = { path -> vm.openApp(OsAppId.NOTEPAD, filePathArg = path, isCompactScreen = isCompact) },
            onToast = vm::showToast,
        )
        OsAppId.BROWSER -> BrowserApp(
            fs = vm.fs,
            chromeIconBitmap = chromeIcon,
            initialUrl = win.urlArg,
            onFileDownloaded = vm::onFileDownloaded,
            onToast = vm::showToast,
        )
        OsAppId.PLAY_STORE -> Unit
        OsAppId.NOTEPAD -> NotepadApp(
            fs = vm.fs,
            initialFilePath = win.filePathArg,
            onTitleChanged = { title -> vm.updateWindowTitle(win.id, title) },
            onFsChanged = vm::notifyFsChanged,
            onToast = vm::showToast,
        )
        OsAppId.CALCULATOR -> CalculatorApp()
        OsAppId.TERMINAL -> TerminalApp(
            fs = vm.fs,
            telemetry = telemetry,
            installedApps = installedApps,
            onFsChanged = vm::notifyFsChanged,
            onOpenOsApp = { appId, path -> vm.openApp(appId, filePathArg = path, isCompactScreen = isCompact) },
        )
        OsAppId.SETTINGS -> SettingsApp(
            settings = settings,
            telemetry = telemetry,
            installedApps = installedApps,
            pinnedPackages = pinnedPackages,
            onUpdateSettings = vm::updateSettings,
            onOpenAndroidSetting = vm::launchAndroidSetting,
            onLaunchAndroidApp = vm::launchAndroidApp,
            onTogglePinApp = vm::togglePinAppToDesktop,
        )
        OsAppId.TASK_MANAGER -> TaskManagerApp(
            telemetry = telemetry,
            openWindows = windows,
            onFocusWindow = vm::focusAndRestoreWindow,
            onEndTask = vm::closeWindow,
        )
    }
}
