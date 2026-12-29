package com.example.ui.apps

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Apps
import androidx.compose.material.icons.rounded.Brush
import androidx.compose.material.icons.rounded.Computer
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.os.AccentOption
import com.example.os.InstalledAndroidApp
import com.example.os.OsSettings
import com.example.os.OsSystemHelper
import com.example.os.SystemTelemetry
import com.example.os.TaskbarAlign
import com.example.os.WallpaperStyle
import com.example.ui.theme.LocalWinOsPalette

private data class SettingsSection(val label: String, val icon: ImageVector)

@Composable
fun SettingsApp(
    settings: OsSettings,
    telemetry: SystemTelemetry,
    installedApps: List<InstalledAndroidApp>,
    pinnedPackages: Set<String> = emptySet(),
    onUpdateSettings: ((OsSettings) -> OsSettings) -> Unit,
    onOpenAndroidSetting: (String) -> Unit,
    onLaunchAndroidApp: (InstalledAndroidApp) -> Unit,
    onTogglePinApp: (InstalledAndroidApp) -> Unit = {},
) {
    val palette = LocalWinOsPalette.current
    val context = LocalContext.current
    var sectionIdx by remember { mutableIntStateOf(0) }

    val sections = remember {
        listOf(
            SettingsSection("System", Icons.Rounded.Computer),
            SettingsSection("Personalization", Icons.Rounded.Brush),
            SettingsSection("Network", Icons.Rounded.Wifi),
            SettingsSection("Apps", Icons.Rounded.Apps),
            SettingsSection("About", Icons.Rounded.Info),
        )
    }

    BoxWithConstraints(modifier = Modifier.fillMaxSize().background(palette.windowBg)) {
        val showSidebar = maxWidth >= 460.dp
        Row(modifier = Modifier.fillMaxSize()) {
            if (showSidebar) {
                Column(
                    verticalArrangement = Arrangement.spacedBy(3.dp),
                    modifier = Modifier
                        .width(188.dp)
                        .fillMaxHeight()
                        .background(palette.windowSidebar)
                        .padding(10.dp),
                ) {
                    Text(
                        "Settings",
                        color = palette.textPrimary,
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp),
                    )
                    sections.forEachIndexed { idx, sec ->
                        val selected = sectionIdx == idx
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(6.dp))
                                .background(if (selected) palette.accent.copy(alpha = 0.2f) else Color.Transparent)
                                .pointerHoverIcon(PointerIcon.Hand)
                                .clickable { sectionIdx = idx }
                                .padding(horizontal = 10.dp, vertical = 9.dp)
                                .testTag("settings_nav_${sec.label.lowercase()}"),
                        ) {
                            Icon(sec.icon, contentDescription = sec.label, tint = if (selected) palette.accent else palette.textSecondary, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(10.dp))
                            Text(sec.label, color = palette.textPrimary, fontSize = 13.sp, fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal)
                        }
                    }
                }
                Box(modifier = Modifier.width(1.dp).fillMaxHeight().background(palette.windowStroke))
            }

            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.weight(1f).fillMaxHeight().padding(16.dp),
            ) {
                if (!showSidebar) {
                    item {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                            sections.forEachIndexed { idx, sec ->
                                Surface(
                                    onClick = { sectionIdx = idx },
                                    shape = RoundedCornerShape(6.dp),
                                    color = if (sectionIdx == idx) palette.accent else palette.windowCard,
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(vertical = 8.dp)) {
                                        Icon(sec.icon, contentDescription = sec.label, tint = if (sectionIdx == idx) palette.onAccent else palette.textPrimary, modifier = Modifier.size(18.dp))
                                    }
                                }
                            }
                        }
                    }
                }

                when (sectionIdx) {
                    0 -> {
                        item {
                            Text("System", color = palette.textPrimary, fontWeight = FontWeight.Bold, fontSize = 20.sp)
                        }
                        item {
                            SettingsCard {
                                Text(telemetry.deviceModel, color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                                Text("WinOS 11 · Powered by Android ${telemetry.androidVersion} (API ${telemetry.apiLevel})", color = palette.textSecondary, fontSize = 12.sp)
                                Spacer(Modifier.height(10.dp))
                                Button(
                                    onClick = { onOpenAndroidSetting("home") },
                                    colors = ButtonDefaults.buttonColors(containerColor = palette.accent, contentColor = palette.onAccent),
                                    shape = RoundedCornerShape(6.dp),
                                    modifier = Modifier.pointerHoverIcon(PointerIcon.Hand).testTag("set_default_home_btn"),
                                ) {
                                    Icon(Icons.Rounded.Home, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(Modifier.width(8.dp))
                                    Text("Set WinOS 11 as Default Home Launcher")
                                }
                            }
                        }
                        item {
                            SettingsCard {
                                Text("Storage", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.5.sp)
                                Text("${"%.1f".format(telemetry.storageUsedGb)} GB used of ${"%.1f".format(telemetry.storageTotalGb)} GB", color = palette.textSecondary, fontSize = 12.sp)
                                Spacer(Modifier.height(6.dp))
                                LinearProgressIndicator(
                                    progress = { (telemetry.storageUsedGb / telemetry.storageTotalGb.coerceAtLeast(1f)).coerceIn(0f, 1f) },
                                    color = palette.accent,
                                    modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(4.dp)),
                                )
                            }
                        }
                        item {
                            SettingsCard {
                                Text("System Controls", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.5.sp)
                                Spacer(Modifier.height(8.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    OutlinedButton(onClick = { onOpenAndroidSetting("display") }) { Text("Display") }
                                    OutlinedButton(onClick = { onOpenAndroidSetting("sound") }) { Text("Sound") }
                                    OutlinedButton(onClick = { onOpenAndroidSetting("battery") }) { Text("Battery") }
                                }
                            }
                        }
                    }

                    1 -> {
                        item {
                            Text("Personalization", color = palette.textPrimary, fontWeight = FontWeight.Bold, fontSize = 20.sp)
                        }
                        item {
                            SettingsCard {
                                Text("Desktop Wallpaper", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.5.sp)
                                Spacer(Modifier.height(8.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                                    WallpaperStyle.entries.forEach { wp ->
                                        val selected = settings.wallpaper == wp
                                        val resId = if (wp == WallpaperStyle.BLOOM_LIGHT) R.drawable.img_wallpaper_bloom_light else R.drawable.img_wallpaper_bloom_dark
                                        Column(
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            modifier = Modifier
                                                .weight(1f)
                                                .clip(RoundedCornerShape(8.dp))
                                                .pointerHoverIcon(PointerIcon.Hand)
                                                .clickable {
                                                    onUpdateSettings {
                                                        it.copy(
                                                            wallpaper = wp,
                                                            darkTheme = wp != WallpaperStyle.BLOOM_LIGHT,
                                                        )
                                                    }
                                                },
                                        ) {
                                            Surface(
                                                shape = RoundedCornerShape(8.dp),
                                                border = BorderStroke(if (selected) 2.5.dp else 1.dp, if (selected) palette.accent else palette.windowStroke),
                                                modifier = Modifier.fillMaxWidth().height(64.dp),
                                            ) {
                                                Image(
                                                    painter = painterResource(resId),
                                                    contentDescription = wp.label,
                                                    contentScale = ContentScale.Crop,
                                                    modifier = Modifier.fillMaxSize(),
                                                )
                                            }
                                            Spacer(Modifier.height(4.dp))
                                            Text(wp.label, color = palette.textPrimary, fontSize = 11.sp)
                                        }
                                    }
                                }
                            }
                        }
                        item {
                            SettingsCard {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                                    Column {
                                        Text("Dark Mode", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.5.sp)
                                        Text("Switch between Dark and Light Mica surfaces", color = palette.textSecondary, fontSize = 12.sp)
                                    }
                                    Switch(
                                        checked = settings.darkTheme,
                                        onCheckedChange = { dark -> onUpdateSettings { it.copy(darkTheme = dark) } },
                                    )
                                }
                                HorizontalDivider(color = palette.windowStroke, modifier = Modifier.padding(vertical = 10.dp))
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                                    Column {
                                        Text("Show Desktop Icons", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.5.sp)
                                        Text("Display This PC, Explorer, Chrome & Recycle Bin", color = palette.textSecondary, fontSize = 12.sp)
                                    }
                                    Switch(
                                        checked = settings.showDesktopIcons,
                                        onCheckedChange = { show -> onUpdateSettings { it.copy(showDesktopIcons = show) } },
                                    )
                                }
                                HorizontalDivider(color = palette.windowStroke, modifier = Modifier.padding(vertical = 10.dp))
                                Text("Taskbar Alignment", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.5.sp)
                                Spacer(Modifier.height(6.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    TaskbarAlign.entries.forEach { align ->
                                        val selected = settings.taskbarAlign == align
                                        Surface(
                                            onClick = { onUpdateSettings { it.copy(taskbarAlign = align) } },
                                            shape = RoundedCornerShape(6.dp),
                                            color = if (selected) palette.accent else palette.windowSidebar,
                                            modifier = Modifier.pointerHoverIcon(PointerIcon.Hand),
                                        ) {
                                            Text(align.label, color = if (selected) palette.onAccent else palette.textPrimary, fontSize = 12.sp, modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp))
                                        }
                                    }
                                }
                                HorizontalDivider(color = palette.windowStroke, modifier = Modifier.padding(vertical = 10.dp))
                                Text("Accent Color", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.5.sp)
                                Spacer(Modifier.height(6.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    AccentOption.entries.forEach { opt ->
                                        val selected = settings.accent == opt
                                        Box(
                                            modifier = Modifier
                                                .size(30.dp)
                                                .clip(CircleShape)
                                                .background(opt.color)
                                                .pointerHoverIcon(PointerIcon.Hand)
                                                .clickable { onUpdateSettings { it.copy(accent = opt) } }
                                                .then(
                                                    if (selected) Modifier.padding(2.dp) else Modifier
                                                ),
                                        )
                                    }
                                }
                            }
                        }
                        item {
                            SettingsCard {
                                OutlinedTextField(
                                    value = settings.userName,
                                    onValueChange = { name -> onUpdateSettings { it.copy(userName = name.take(24)) } },
                                    label = { Text("Profile Display Name") },
                                    singleLine = true,
                                    modifier = Modifier.fillMaxWidth(),
                                )
                            }
                        }
                    }

                    2 -> {
                        item {
                            Text("Network & Internet", color = palette.textPrimary, fontWeight = FontWeight.Bold, fontSize = 20.sp)
                        }
                        item {
                            SettingsCard {
                                Text(
                                    if (telemetry.isWifiConnected) "Connected (Wi-Fi / Ethernet)" else "No Wi-Fi detected (or using Mobile Data)",
                                    color = palette.textPrimary,
                                    fontWeight = FontWeight.SemiBold,
                                )
                                Spacer(Modifier.height(10.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Button(onClick = { onOpenAndroidSetting("wifi") }) { Text("Wi-Fi Settings") }
                                    OutlinedButton(onClick = { onOpenAndroidSetting("bluetooth") }) { Text("Bluetooth Settings") }
                                }
                            }
                        }
                    }

                    3 -> {
                        item {
                            Text("Installed Apps (${installedApps.size})", color = palette.textPrimary, fontWeight = FontWeight.Bold, fontSize = 20.sp)
                        }
                        items(installedApps, key = { it.packageName }) { app ->
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = palette.windowCard,
                                border = BorderStroke(0.5.dp, palette.windowStroke),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp)) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        if (app.icon != null) {
                                            Image(bitmap = app.icon.asImageBitmap(), contentDescription = app.label, modifier = Modifier.size(34.dp).clip(RoundedCornerShape(8.dp)))
                                        } else {
                                            Icon(Icons.Rounded.Apps, contentDescription = null, tint = palette.accent, modifier = Modifier.size(30.dp))
                                        }
                                        Spacer(Modifier.width(12.dp))
                                        Column(Modifier.weight(1f)) {
                                            Text(app.label, color = palette.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.Medium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                            Text(app.packageName, color = palette.textSecondary, fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                        }
                                    }
                                    Spacer(Modifier.height(8.dp))
                                    val isPinned = app.packageName in pinnedPackages
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        OutlinedButton(onClick = { onTogglePinApp(app) }) {
                                            Text(if (isPinned) "On Desktop" else "Add to Desktop", fontSize = 11.5.sp)
                                        }
                                        OutlinedButton(onClick = { onLaunchAndroidApp(app) }) {
                                            Text("Open", fontSize = 11.5.sp)
                                        }
                                        OutlinedButton(onClick = { OsSystemHelper.openAppInfo(context, app.packageName) }) {
                                            Text("Info", fontSize = 11.5.sp)
                                        }
                                    }
                                }
                            }
                        }
                    }

                    4 -> {
                        item {
                            Text("About WinOS 11", color = palette.textPrimary, fontWeight = FontWeight.Bold, fontSize = 20.sp)
                        }
                        item {
                            SettingsCard {
                                Text("Device Specifications", color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                                Spacer(Modifier.height(6.dp))
                                Text("Device Name: ${telemetry.deviceModel}", color = palette.textSecondary, fontSize = 12.5.sp)
                                Text("Installed RAM: ${telemetry.ramTotalMb} MB", color = palette.textSecondary, fontSize = 12.5.sp)
                                Text("Storage: ${"%.1f".format(telemetry.storageTotalGb)} GB", color = palette.textSecondary, fontSize = 12.5.sp)
                                Text("Edition: WinOS 11 Desktop Shell", color = palette.textSecondary, fontSize = 12.5.sp)
                                Text("Platform Base: Android ${telemetry.androidVersion} (API ${telemetry.apiLevel})", color = palette.textSecondary, fontSize = 12.5.sp)
                                Text("Form Factor: ${if (telemetry.isDesktopFormFactor) "Laptop / Desktop" else "Compact / Mobile"}", color = palette.textSecondary, fontSize = 12.5.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SettingsCard(content: @Composable () -> Unit) {
    val palette = LocalWinOsPalette.current
    Surface(
        shape = RoundedCornerShape(8.dp),
        color = palette.windowCard,
        border = BorderStroke(0.75.dp, palette.windowStroke),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            content()
        }
    }
}
