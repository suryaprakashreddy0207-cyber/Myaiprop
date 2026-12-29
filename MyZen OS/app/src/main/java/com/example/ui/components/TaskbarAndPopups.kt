package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.hoverable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.automirrored.rounded.ExitToApp
import androidx.compose.material.icons.rounded.Apps
import androidx.compose.material.icons.rounded.BatteryChargingFull
import androidx.compose.material.icons.rounded.BatteryFull
import androidx.compose.material.icons.rounded.Bluetooth
import androidx.compose.material.icons.rounded.Brightness6
import androidx.compose.material.icons.rounded.ChevronLeft
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.FlashlightOff
import androidx.compose.material.icons.rounded.FlashlightOn
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.NightlightRound
import androidx.compose.material.icons.rounded.PowerSettingsNew
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material.icons.rounded.Wallpaper
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material.icons.rounded.WifiOff
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.PointerIcon
import androidx.compose.ui.input.pointer.pointerHoverIcon
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.material.icons.rounded.DownloadDone
import com.example.os.ActivePopup
import com.example.os.DownloadNotice
import com.example.os.InstalledAndroidApp
import com.example.os.OsAppId
import com.example.os.OsWindowState
import com.example.os.SystemTelemetry
import com.example.os.TaskbarAlign
import com.example.ui.theme.LocalWinOsPalette
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

private val pinnedTaskbarApps = listOf(
    OsAppId.FILE_EXPLORER,
    OsAppId.BROWSER,
    OsAppId.PLAY_STORE,
    OsAppId.TERMINAL,
    OsAppId.NOTEPAD,
    OsAppId.CALCULATOR,
    OsAppId.TASK_MANAGER,
    OsAppId.SETTINGS,
)

@Composable
fun Win11Taskbar(
    align: TaskbarAlign,
    isCompact: Boolean,
    openWindows: List<OsWindowState>,
    activeWindowId: String?,
    activePopup: ActivePopup,
    telemetry: SystemTelemetry,
    chromeIconBitmap: android.graphics.Bitmap? = null,
    playStoreIconBitmap: android.graphics.Bitmap? = null,
    onToggleStartMenu: () -> Unit,
    onToggleQuickSettings: () -> Unit,
    onToggleCalendar: () -> Unit,
    onAppIconClick: (OsAppId) -> Unit,
    onShowDesktop: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalWinOsPalette.current
    var now by remember { mutableStateOf(Date()) }
    LaunchedEffect(Unit) {
        while (true) {
            now = Date()
            delay(15_000L)
        }
    }
    val timeStr = remember(now) { SimpleDateFormat("HH:mm", Locale.getDefault()).format(now) }
    val dateStr = remember(now) { SimpleDateFormat("M/d/yyyy", Locale.getDefault()).format(now) }

    val visibleBarApps = if (isCompact) {
        listOf(OsAppId.FILE_EXPLORER, OsAppId.BROWSER, OsAppId.PLAY_STORE)
    } else {
        pinnedTaskbarApps
    }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(58.dp)
            .background(palette.taskbarBg)
            .border(BorderStroke(0.75.dp, palette.windowStroke))
            .padding(horizontal = if (isCompact) 6.dp else 8.dp)
            .testTag("win11_taskbar"),
    ) {
        val taskbarIconsRow: @Composable () -> Unit = {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(if (isCompact) 2.dp else 4.dp),
            ) {
                // Start Button
                TaskbarSlotButton(
                    isSelected = activePopup == ActivePopup.START_MENU,
                    hasOpenWindow = false,
                    onClick = onToggleStartMenu,
                    testTag = "taskbar_start_button",
                ) {
                    WinLogoIcon(size = 26.dp)
                }

                // Taskbar Search icon (opens Start menu)
                if (!isCompact) {
                    Surface(
                        onClick = onToggleStartMenu,
                        shape = RoundedCornerShape(99.dp),
                        color = if (palette.isDark) Color(0x33FFFFFF) else Color(0x88FFFFFF),
                        border = BorderStroke(0.75.dp, palette.windowStroke),
                        modifier = Modifier
                            .height(34.dp)
                            .pointerHoverIcon(PointerIcon.Hand)
                            .testTag("taskbar_search_box"),
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 10.dp),
                        ) {
                            Icon(Icons.Rounded.Search, contentDescription = "Search", tint = palette.textSecondary, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Search", color = palette.textSecondary, fontSize = 12.sp)
                        }
                    }
                }

                visibleBarApps.forEach { appId ->
                    val matching = openWindows.filter { it.appId == appId }
                    val isOpen = matching.isNotEmpty()
                    val isActive = matching.any { it.id == activeWindowId && !it.isMinimized }
                    TaskbarSlotButton(
                        isSelected = isActive,
                        hasOpenWindow = isOpen,
                        onClick = { onAppIconClick(appId) },
                        testTag = "taskbar_app_${appId.name.lowercase()}",
                    ) {
                        OsAppBadgeIcon(
                            appId = appId,
                            size = 30.dp,
                            chromeIconBitmap = chromeIconBitmap,
                            playStoreIconBitmap = playStoreIconBitmap,
                        )
                    }
                }
            }
        }

        if (align == TaskbarAlign.CENTER && !isCompact) {
            Box(modifier = Modifier.align(Alignment.Center)) {
                taskbarIconsRow()
            }
        } else {
            Box(modifier = Modifier.align(Alignment.CenterStart)) {
                taskbarIconsRow()
            }
        }

        // System Tray (right side)
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(2.dp),
            modifier = Modifier.align(Alignment.CenterEnd),
        ) {
            // Quick Settings pill
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(if (isCompact) 5.dp else 6.dp),
                modifier = Modifier
                    .height(48.dp)
                    .clip(RoundedCornerShape(6.dp))
                    .background(if (activePopup == ActivePopup.QUICK_SETTINGS) palette.hoverBg else Color.Transparent)
                    .pointerHoverIcon(PointerIcon.Hand)
                    .clickable(onClick = onToggleQuickSettings)
                    .padding(horizontal = if (isCompact) 6.dp else 8.dp)
                    .testTag("taskbar_quick_settings"),
            ) {
                Icon(
                    if (telemetry.isWifiConnected) Icons.Rounded.Wifi else Icons.Rounded.WifiOff,
                    contentDescription = "Network",
                    tint = palette.textPrimary,
                    modifier = Modifier.size(16.dp),
                )
                if (!isCompact) {
                    Icon(
                        Icons.Rounded.VolumeUp,
                        contentDescription = "Sound",
                        tint = palette.textPrimary,
                        modifier = Modifier.size(16.dp),
                    )
                }
                Icon(
                    if (telemetry.isCharging) Icons.Rounded.BatteryChargingFull else Icons.Rounded.BatteryFull,
                    contentDescription = "Battery",
                    tint = palette.textPrimary,
                    modifier = Modifier.size(16.dp),
                )
            }

            // Clock & Date
            Column(
                horizontalAlignment = Alignment.End,
                verticalArrangement = Arrangement.Center,
                modifier = Modifier
                    .height(48.dp)
                    .clip(RoundedCornerShape(6.dp))
                    .background(if (activePopup == ActivePopup.CALENDAR) palette.hoverBg else Color.Transparent)
                    .pointerHoverIcon(PointerIcon.Hand)
                    .clickable(onClick = onToggleCalendar)
                    .padding(horizontal = if (isCompact) 6.dp else 8.dp)
                    .testTag("taskbar_clock"),
            ) {
                Text(timeStr, color = palette.textPrimary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                if (!isCompact) {
                    Text(dateStr, color = palette.textSecondary, fontSize = 10.sp)
                }
            }

            // Show Desktop sliver
            Box(
                modifier = Modifier
                    .width(6.dp)
                    .height(34.dp)
                    .clip(RoundedCornerShape(2.dp))
                    .pointerHoverIcon(PointerIcon.Hand)
                    .clickable(onClick = onShowDesktop)
                    .background(palette.windowStroke.copy(alpha = 0.25f))
                    .testTag("taskbar_show_desktop"),
            )
        }
    }
}

@Composable
private fun TaskbarSlotButton(
    isSelected: Boolean,
    hasOpenWindow: Boolean,
    onClick: () -> Unit,
    testTag: String,
    content: @Composable () -> Unit,
) {
    val palette = LocalWinOsPalette.current
    val interaction = remember { MutableInteractionSource() }
    val hovered by interaction.collectIsHoveredAsState()

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(46.dp)
            .clip(RoundedCornerShape(8.dp))
            .background(
                when {
                    isSelected -> palette.hoverBg
                    hovered -> palette.hoverBg.copy(alpha = 0.7f)
                    else -> Color.Transparent
                }
            )
            .hoverable(interaction)
            .pointerHoverIcon(PointerIcon.Hand)
            .clickable(onClick = onClick)
            .testTag(testTag),
    ) {
        content()
        if (hasOpenWindow || isSelected) {
            Box(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 2.dp)
                    .width(if (isSelected) 16.dp else 7.dp)
                    .height(3.dp)
                    .clip(RoundedCornerShape(2.dp))
                    .background(if (isSelected) palette.accent else palette.textSecondary),
            )
        }
    }
}

@Composable
fun Win11StartMenu(
    userName: String,
    recentApps: List<OsAppId>,
    installedApps: List<InstalledAndroidApp>,
    downloadedApps: List<InstalledAndroidApp> = emptyList(),
    recentDownloads: List<DownloadNotice> = emptyList(),
    chromeIconBitmap: android.graphics.Bitmap? = null,
    playStoreIconBitmap: android.graphics.Bitmap? = null,
    onOpenOsApp: (OsAppId) -> Unit,
    onLaunchAndroidApp: (InstalledAndroidApp) -> Unit,
    onOpenDownloadNotice: (DownloadNotice) -> Unit = {},
    onLock: () -> Unit,
    onRestartDesktop: () -> Unit,
    onOpenAndroidLauncher: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalWinOsPalette.current
    var search by remember { mutableStateOf("") }
    var showAllApps by remember { mutableStateOf(false) }
    var showPowerMenu by remember { mutableStateOf(false) }

    val matchingOsApps = remember(search) {
        if (search.isBlank()) OsAppId.entries
        else OsAppId.entries.filter { it.title.contains(search, ignoreCase = true) }
    }
    val matchingAndroidApps = remember(search, installedApps) {
        if (search.isBlank()) installedApps
        else installedApps.filter { it.label.contains(search, ignoreCase = true) }
    }

    Surface(
        shape = RoundedCornerShape(12.dp),
        color = palette.popupBg,
        border = BorderStroke(1.dp, palette.windowStroke),
        shadowElevation = 24.dp,
        modifier = modifier
            .widthIn(max = 580.dp)
            .fillMaxWidth(0.96f)
            .height(540.dp)
            .testTag("win11_start_menu"),
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            Column(
                modifier = Modifier
                    .weight(1f)
                    .padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 10.dp),
            ) {
                // Search Box
                OutlinedTextField(
                    value = search,
                    onValueChange = { search = it },
                    placeholder = { Text("Search for apps, settings, and documents", fontSize = 13.sp, color = palette.textSecondary) },
                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null, tint = palette.accent, modifier = Modifier.size(18.dp)) },
                    singleLine = true,
                    shape = RoundedCornerShape(99.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = palette.accent,
                        unfocusedBorderColor = palette.windowStroke,
                        focusedContainerColor = palette.windowCard.copy(alpha = 0.7f),
                        unfocusedContainerColor = palette.windowCard.copy(alpha = 0.55f),
                        focusedTextColor = palette.textPrimary,
                        unfocusedTextColor = palette.textPrimary,
                    ),
                    modifier = Modifier.fillMaxWidth().testTag("start_menu_search"),
                )

                Spacer(Modifier.height(14.dp))

                if (showAllApps || search.isNotBlank()) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp),
                    ) {
                        Text(
                            text = if (search.isNotBlank()) "Search Results" else "All Apps",
                            color = palette.textPrimary,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 13.sp,
                        )
                        if (search.isBlank()) {
                            Surface(
                                onClick = { showAllApps = false },
                                shape = RoundedCornerShape(6.dp),
                                color = palette.windowCard,
                                modifier = Modifier.pointerHoverIcon(PointerIcon.Hand),
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)) {
                                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = palette.textPrimary, modifier = Modifier.size(14.dp))
                                    Spacer(Modifier.width(4.dp))
                                    Text("Back", color = palette.textPrimary, fontSize = 12.sp)
                                }
                            }
                        }
                    }

                    LazyColumn(
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        items(matchingOsApps, key = { "os_${it.name}" }) { appId ->
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .pointerHoverIcon(PointerIcon.Hand)
                                    .clickable { onOpenOsApp(appId) }
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                            ) {
                                OsAppBadgeIcon(
                                    appId = appId,
                                    size = 34.dp,
                                    chromeIconBitmap = chromeIconBitmap,
                                    playStoreIconBitmap = playStoreIconBitmap,
                                )
                                Spacer(Modifier.width(12.dp))
                                Text(appId.title, color = palette.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                                Spacer(Modifier.weight(1f))
                                Text("System", color = palette.textSecondary, fontSize = 11.sp)
                            }
                        }
                        items(matchingAndroidApps, key = { "android_${it.packageName}" }) { app ->
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .pointerHoverIcon(PointerIcon.Hand)
                                    .clickable { onLaunchAndroidApp(app) }
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                            ) {
                                if (app.icon != null) {
                                    Image(
                                        bitmap = app.icon.asImageBitmap(),
                                        contentDescription = app.label,
                                        modifier = Modifier.size(28.dp).clip(RoundedCornerShape(6.dp)),
                                    )
                                } else {
                                    Icon(Icons.Rounded.Apps, contentDescription = null, tint = palette.accent, modifier = Modifier.size(26.dp))
                                }
                                Spacer(Modifier.width(12.dp))
                                Text(app.label, color = palette.textPrimary, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                } else {
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState()),
                    ) {
                        // Pinned header
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.fillMaxWidth().padding(bottom = 10.dp),
                        ) {
                            Text("Pinned", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                            Surface(
                                onClick = { showAllApps = true },
                                shape = RoundedCornerShape(6.dp),
                                color = palette.windowCard,
                                border = BorderStroke(0.5.dp, palette.windowStroke),
                                modifier = Modifier.pointerHoverIcon(PointerIcon.Hand).testTag("start_all_apps_btn"),
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)) {
                                    Text("All apps", color = palette.textPrimary, fontSize = 12.sp)
                                    Spacer(Modifier.width(4.dp))
                                    Icon(Icons.AutoMirrored.Rounded.ArrowForward, contentDescription = null, tint = palette.textPrimary, modifier = Modifier.size(14.dp))
                                }
                            }
                        }

                    // Balanced 3x3 Pinned WinOS 11 Apps (includes Chrome & Play Store)
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        OsAppId.entries.chunked(3).forEach { rowItems ->
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                rowItems.forEach { appId ->
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        modifier = Modifier
                                            .weight(1f)
                                            .clip(RoundedCornerShape(8.dp))
                                            .pointerHoverIcon(PointerIcon.Hand)
                                            .clickable { onOpenOsApp(appId) }
                                            .padding(vertical = 7.dp, horizontal = 4.dp),
                                    ) {
                                        OsAppBadgeIcon(
                                            appId = appId,
                                            size = 40.dp,
                                            chromeIconBitmap = chromeIconBitmap,
                                            playStoreIconBitmap = playStoreIconBitmap,
                                        )
                                        Spacer(Modifier.height(5.dp))
                                        Text(
                                            text = appId.title,
                                            color = palette.textPrimary,
                                            fontSize = 11.5.sp,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                            textAlign = TextAlign.Center,
                                        )
                                    }
                                }
                                repeat(3 - rowItems.size) { Spacer(Modifier.weight(1f)) }
                            }
                        }
                    }

                    Spacer(Modifier.height(12.dp))
                    Text("Downloaded", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, modifier = Modifier.padding(bottom = 6.dp))

                    if (recentDownloads.isNotEmpty()) {
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            recentDownloads.take(3).forEach { notice ->
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(palette.windowCard.copy(alpha = 0.55f))
                                        .pointerHoverIcon(PointerIcon.Hand)
                                        .clickable { onOpenDownloadNotice(notice) }
                                        .padding(horizontal = 10.dp, vertical = 7.dp),
                                ) {
                                    if (notice.icon != null) {
                                        Image(
                                            bitmap = notice.icon.asImageBitmap(),
                                            contentDescription = notice.title,
                                            modifier = Modifier.size(26.dp).clip(RoundedCornerShape(6.dp)),
                                        )
                                    } else {
                                        Icon(Icons.Rounded.DownloadDone, contentDescription = null, tint = Color(0xFF6CCB5F), modifier = Modifier.size(22.dp))
                                    }
                                    Spacer(Modifier.width(10.dp))
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(notice.title, color = palette.textPrimary, fontSize = 12.sp, fontWeight = FontWeight.Medium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                        Text(notice.subtitle, color = palette.textSecondary, fontSize = 10.5.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    }
                                }
                            }
                        }
                    } else if (downloadedApps.isNotEmpty()) {
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            downloadedApps.take(4).chunked(2).forEach { rowApps ->
                                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                                    rowApps.forEach { app ->
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            modifier = Modifier
                                                .weight(1f)
                                                .clip(RoundedCornerShape(8.dp))
                                                .pointerHoverIcon(PointerIcon.Hand)
                                                .clickable { onLaunchAndroidApp(app) }
                                                .padding(horizontal = 8.dp, vertical = 6.dp),
                                        ) {
                                            if (app.icon != null) {
                                                Image(
                                                    bitmap = app.icon.asImageBitmap(),
                                                    contentDescription = app.label,
                                                    modifier = Modifier.size(26.dp).clip(RoundedCornerShape(6.dp)),
                                                )
                                            } else {
                                                Icon(Icons.Rounded.Apps, contentDescription = null, tint = palette.accent, modifier = Modifier.size(22.dp))
                                            }
                                            Spacer(Modifier.width(10.dp))
                                            Text(app.label, color = palette.textPrimary, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                        }
                                    }
                                    if (rowApps.size == 1) Spacer(Modifier.weight(1f))
                                }
                            }
                        }
                    } else {
                        Text(
                            "Apps & files you download from Chrome or Play Store appear here automatically.",
                            color = palette.textSecondary,
                            fontSize = 11.5.sp,
                        )
                    }
                    }
                }
            }

            // Bottom User & Power Bar
            HorizontalDivider(color = palette.windowStroke)
            Box {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                        .background(if (palette.isDark) Color(0x33000000) else Color(0x14000000))
                        .padding(horizontal = 20.dp),
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .size(30.dp)
                                .clip(CircleShape)
                                .background(palette.accent.copy(alpha = 0.25f)),
                        ) {
                            Text(
                                userName.firstOrNull()?.uppercase() ?: "U",
                                color = palette.textPrimary,
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp,
                            )
                        }
                        Text(userName, color = palette.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                    }
                    IconButton(
                        onClick = { showPowerMenu = !showPowerMenu },
                        modifier = Modifier.pointerHoverIcon(PointerIcon.Hand).testTag("start_power_button"),
                    ) {
                        Icon(Icons.Rounded.PowerSettingsNew, contentDescription = "Power options", tint = palette.textPrimary, modifier = Modifier.size(20.dp))
                    }
                }

                if (showPowerMenu) {
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = palette.windowCard,
                        border = BorderStroke(1.dp, palette.windowStroke),
                        shadowElevation = 12.dp,
                        modifier = Modifier
                            .align(Alignment.BottomEnd)
                            .padding(end = 16.dp, bottom = 54.dp)
                            .width(190.dp),
                    ) {
                        Column(modifier = Modifier.padding(4.dp)) {
                            PowerMenuItem(Icons.Rounded.Lock, "Lock") {
                                showPowerMenu = false
                                onLock()
                            }
                            PowerMenuItem(Icons.Rounded.Refresh, "Restart Desktop") {
                                showPowerMenu = false
                                onRestartDesktop()
                            }
                            PowerMenuItem(Icons.AutoMirrored.Rounded.ExitToApp, "Android Settings") {
                                showPowerMenu = false
                                onOpenAndroidLauncher()
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PowerMenuItem(icon: ImageVector, label: String, onClick: () -> Unit) {
    val palette = LocalWinOsPalette.current
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(6.dp))
            .pointerHoverIcon(PointerIcon.Hand)
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 9.dp),
    ) {
        Icon(icon, contentDescription = null, tint = palette.textPrimary, modifier = Modifier.size(16.dp))
        Spacer(Modifier.width(10.dp))
        Text(label, color = palette.textPrimary, fontSize = 12.5.sp)
    }
}

@Composable
fun Win11QuickSettings(
    telemetry: SystemTelemetry,
    nightLight: Boolean,
    torchOn: Boolean,
    onToggleNightLight: () -> Unit,
    onToggleFlashlight: () -> Unit,
    onOpenSetting: (String) -> Unit,
    onOpenOsSettings: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalWinOsPalette.current
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = palette.popupBg,
        border = BorderStroke(1.dp, palette.windowStroke),
        shadowElevation = 20.dp,
        modifier = modifier.width(332.dp).testTag("win11_quick_settings"),
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                QuickTile("Wi-Fi", Icons.Rounded.Wifi, telemetry.isWifiConnected, { onOpenSetting("wifi") }, Modifier.weight(1f))
                QuickTile("Bluetooth", Icons.Rounded.Bluetooth, false, { onOpenSetting("bluetooth") }, Modifier.weight(1f))
                QuickTile("Night light", Icons.Rounded.NightlightRound, nightLight, onToggleNightLight, Modifier.weight(1f))
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                QuickTile("Flashlight", if (torchOn) Icons.Rounded.FlashlightOn else Icons.Rounded.FlashlightOff, torchOn, onToggleFlashlight, Modifier.weight(1f))
                QuickTile("Display", Icons.Rounded.Brightness6, false, { onOpenSetting("display") }, Modifier.weight(1f))
                QuickTile("Sound", Icons.Rounded.VolumeUp, false, { onOpenSetting("sound") }, Modifier.weight(1f))
            }
            HorizontalDivider(color = palette.windowStroke)
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Icon(
                        if (telemetry.isCharging) Icons.Rounded.BatteryChargingFull else Icons.Rounded.BatteryFull,
                        contentDescription = null,
                        tint = palette.textPrimary,
                        modifier = Modifier.size(18.dp),
                    )
                    Text(
                        text = if (telemetry.batteryPercent >= 0) "${telemetry.batteryPercent}%${if (telemetry.isCharging) " · Charging" else ""}" else "Power Ready",
                        color = palette.textPrimary,
                        fontSize = 12.sp,
                    )
                }
                IconButton(onClick = onOpenOsSettings, modifier = Modifier.pointerHoverIcon(PointerIcon.Hand)) {
                    Icon(Icons.Rounded.Settings, contentDescription = "Open Settings", tint = palette.textPrimary, modifier = Modifier.size(18.dp))
                }
            }
        }
    }
}

@Composable
private fun QuickTile(
    label: String,
    icon: ImageVector,
    active: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalWinOsPalette.current
    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = modifier) {
        Surface(
            onClick = onClick,
            shape = RoundedCornerShape(8.dp),
            color = if (active) palette.accent else palette.windowCard,
            border = BorderStroke(0.75.dp, if (active) palette.accent else palette.windowStroke),
            modifier = Modifier.fillMaxWidth().height(48.dp).pointerHoverIcon(PointerIcon.Hand),
        ) {
            Box(contentAlignment = Alignment.Center) {
                Icon(
                    icon,
                    contentDescription = label,
                    tint = if (active) palette.onAccent else palette.textPrimary,
                    modifier = Modifier.size(20.dp),
                )
            }
        }
        Spacer(Modifier.height(4.dp))
        Text(label, color = palette.textPrimary, fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
fun Win11CalendarPopup(modifier: Modifier = Modifier) {
    val palette = LocalWinOsPalette.current
    var monthOffset by remember { mutableStateOf(0) }
    val todayCal = remember { Calendar.getInstance() }
    val displayCal = remember(monthOffset) {
        Calendar.getInstance().apply {
            set(Calendar.DAY_OF_MONTH, 1)
            add(Calendar.MONTH, monthOffset)
        }
    }
    val monthTitle = remember(displayCal.timeInMillis) {
        SimpleDateFormat("MMMM yyyy", Locale.getDefault()).format(displayCal.time)
    }
    val daysInMonth = displayCal.getActualMaximum(Calendar.DAY_OF_MONTH)
    val startDayOfWeek = displayCal.get(Calendar.DAY_OF_WEEK) - 1
    val cells = remember(monthOffset) {
        List(startDayOfWeek) { 0 } + (1..daysInMonth).toList()
    }
    val isCurrentMonth = displayCal.get(Calendar.YEAR) == todayCal.get(Calendar.YEAR) &&
        displayCal.get(Calendar.MONTH) == todayCal.get(Calendar.MONTH)

    Surface(
        shape = RoundedCornerShape(12.dp),
        color = palette.popupBg,
        border = BorderStroke(1.dp, palette.windowStroke),
        shadowElevation = 20.dp,
        modifier = modifier.width(304.dp).testTag("win11_calendar_popup"),
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(
                SimpleDateFormat("EEEE, MMMM d", Locale.getDefault()).format(todayCal.time),
                color = palette.textPrimary,
                fontWeight = FontWeight.SemiBold,
                fontSize = 14.sp,
            )
            HorizontalDivider(color = palette.windowStroke)
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                Text(monthTitle, color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, modifier = Modifier.weight(1f))
                IconButton(onClick = { monthOffset-- }, modifier = Modifier.pointerHoverIcon(PointerIcon.Hand)) {
                    Icon(Icons.Rounded.ChevronLeft, contentDescription = "Previous month", tint = palette.textPrimary)
                }
                IconButton(onClick = { monthOffset++ }, modifier = Modifier.pointerHoverIcon(PointerIcon.Hand)) {
                    Icon(Icons.Rounded.ChevronRight, contentDescription = "Next month", tint = palette.textPrimary)
                }
            }
            Row(modifier = Modifier.fillMaxWidth()) {
                listOf("Su", "Mo", "Tu", "We", "Th", "Fr", "Sa").forEach { d ->
                    Text(d, color = palette.textSecondary, fontSize = 11.sp, textAlign = TextAlign.Center, modifier = Modifier.weight(1f))
                }
            }
            cells.chunked(7).forEach { week ->
                Row(modifier = Modifier.fillMaxWidth()) {
                    week.forEach { day ->
                        val isToday = isCurrentMonth && day == todayCal.get(Calendar.DAY_OF_MONTH)
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .weight(1f)
                                .height(32.dp)
                                .padding(2.dp)
                                .clip(CircleShape)
                                .background(if (isToday) palette.accent else Color.Transparent),
                        ) {
                            if (day > 0) {
                                Text(
                                    day.toString(),
                                    color = if (isToday) palette.onAccent else palette.textPrimary,
                                    fontSize = 12.sp,
                                    fontWeight = if (isToday) FontWeight.Bold else FontWeight.Normal,
                                )
                            }
                        }
                    }
                    repeat(7 - week.size) { Spacer(Modifier.weight(1f)) }
                }
            }
        }
    }
}

@Composable
fun DesktopContextMenu(
    onRefresh: () -> Unit,
    onOpenExplorer: () -> Unit,
    onOpenTerminal: () -> Unit,
    onOpenSettings: () -> Unit,
    onToggleWallpaper: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalWinOsPalette.current
    Surface(
        shape = RoundedCornerShape(10.dp),
        color = palette.popupBg,
        border = BorderStroke(1.dp, palette.windowStroke),
        shadowElevation = 18.dp,
        modifier = modifier.width(210.dp),
    ) {
        Column(modifier = Modifier.padding(6.dp)) {
            PowerMenuItem(Icons.Rounded.Refresh, "Refresh") { onRefresh() }
            PowerMenuItem(Icons.Rounded.Apps, "Open File Explorer") { onOpenExplorer() }
            PowerMenuItem(Icons.Rounded.Wallpaper, "Next Wallpaper") { onToggleWallpaper() }
            HorizontalDivider(color = palette.windowStroke, modifier = Modifier.padding(vertical = 4.dp))
            PowerMenuItem(Icons.Rounded.Search, "Open in Terminal") { onOpenTerminal() }
            PowerMenuItem(Icons.Rounded.Settings, "Personalize") { onOpenSettings() }
        }
    }
}
