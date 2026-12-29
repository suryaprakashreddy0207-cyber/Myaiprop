package com.example.ui.apps

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.input.pointer.PointerIcon
import androidx.compose.ui.input.pointer.pointerHoverIcon
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.os.OsWindowState
import com.example.os.SystemTelemetry
import com.example.ui.components.OsAppBadgeIcon
import com.example.ui.theme.LocalWinOsPalette
import com.example.ui.theme.WinStatusGreen
import com.example.ui.theme.WinStatusRed

@Composable
fun TaskManagerApp(
    telemetry: SystemTelemetry,
    openWindows: List<OsWindowState>,
    onFocusWindow: (String) -> Unit,
    onEndTask: (String) -> Unit,
) {
    val palette = LocalWinOsPalette.current
    val ramPct = if (telemetry.ramTotalMb > 0) (telemetry.ramUsedMb.toFloat() / telemetry.ramTotalMb.toFloat()).coerceIn(0f, 1f) else 0f
    val storagePct = if (telemetry.storageTotalGb > 0f) (telemetry.storageUsedGb / telemetry.storageTotalGb).coerceIn(0f, 1f) else 0f

    LazyColumn(
        verticalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier
            .fillMaxSize()
            .background(palette.windowBg)
            .padding(16.dp),
    ) {
        item {
            Text("Performance", color = palette.textPrimary, fontWeight = FontWeight.Bold, fontSize = 16.sp)
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                PerfCard(
                    title = "Memory",
                    subtitle = "${telemetry.ramUsedMb} / ${telemetry.ramTotalMb} MB (${(ramPct * 100).toInt()}%)",
                    progress = ramPct,
                    barColor = palette.accent,
                    modifier = Modifier.weight(1f),
                )
                PerfCard(
                    title = "Disk (C:)",
                    subtitle = "${"%.1f".format(telemetry.storageUsedGb)} / ${"%.1f".format(telemetry.storageTotalGb)} GB (${(storagePct * 100).toInt()}%)",
                    progress = storagePct,
                    barColor = WinStatusGreen,
                    modifier = Modifier.weight(1f),
                )
            }
        }
        item {
            HorizontalDivider(color = palette.windowStroke)
            Spacer(Modifier.height(6.dp))
            Text("Open Apps (${openWindows.size})", color = palette.textPrimary, fontWeight = FontWeight.Bold, fontSize = 16.sp)
        }

        if (openWindows.isEmpty()) {
            item {
                Text("No active windows running.", color = palette.textSecondary, fontSize = 12.5.sp)
            }
        } else {
            items(openWindows, key = { it.id }) { win ->
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = palette.windowCard,
                    border = BorderStroke(0.5.dp, palette.windowStroke),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                    ) {
                        OsAppBadgeIcon(appId = win.appId, size = 24.dp)
                        Spacer(Modifier.width(10.dp))
                        Column(Modifier.weight(1f)) {
                            Text(win.title, color = palette.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                            Text(
                                if (win.isMinimized) "Minimized" else "Running",
                                color = if (win.isMinimized) palette.textSecondary else WinStatusGreen,
                                fontSize = 11.sp,
                            )
                        }
                        OutlinedButton(
                            onClick = { onFocusWindow(win.id) },
                            modifier = Modifier.pointerHoverIcon(PointerIcon.Hand),
                        ) { Text("Switch", fontSize = 11.sp) }
                        Spacer(Modifier.width(6.dp))
                        OutlinedButton(
                            onClick = { onEndTask(win.id) },
                            modifier = Modifier.pointerHoverIcon(PointerIcon.Hand),
                        ) { Text("End task", color = WinStatusRed, fontSize = 11.sp) }
                    }
                }
            }
        }
    }
}

@Composable
private fun PerfCard(
    title: String,
    subtitle: String,
    progress: Float,
    barColor: androidx.compose.ui.graphics.Color,
    modifier: Modifier = Modifier,
) {
    val palette = LocalWinOsPalette.current
    Surface(
        shape = RoundedCornerShape(8.dp),
        color = palette.windowCard,
        border = BorderStroke(0.75.dp, palette.windowStroke),
        modifier = modifier,
    ) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(title, color = palette.textPrimary, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
            Text(subtitle, color = palette.textSecondary, fontSize = 11.sp)
            LinearProgressIndicator(
                progress = { progress },
                color = barColor,
                modifier = Modifier.fillMaxWidth().height(7.dp).clip(RoundedCornerShape(4.dp)),
            )
        }
    }
}
