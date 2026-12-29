package com.example.ui.components

import android.graphics.Bitmap
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.hoverable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Calculate
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Computer
import androidx.compose.material.icons.rounded.CropSquare
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.FilterNone
import androidx.compose.material.icons.rounded.Folder
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material.icons.rounded.MonitorHeart
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Terminal
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.PointerIcon
import androidx.compose.ui.input.pointer.pointerHoverIcon
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import androidx.compose.material.icons.rounded.DownloadDone
import androidx.compose.material.icons.rounded.Shop
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.IconButton
import com.example.os.DownloadNotice
import com.example.os.InstalledAndroidApp
import com.example.os.OsAppId
import com.example.os.OsWindowState
import com.example.ui.theme.LocalWinOsPalette
import com.example.ui.theme.WinBlue
import com.example.ui.theme.WinFolderGold
import com.example.ui.theme.WinSky
import kotlin.math.roundToInt

/**
 * Windows 11-inspired 4-pane Fluent glass logo.
 */
@Composable
fun WinLogoIcon(size: Dp = 26.dp, modifier: Modifier = Modifier) {
    val gap = (size * 0.08f).coerceAtLeast(1.5.dp)
    val tileRadius = (size * 0.08f).coerceAtLeast(1.dp)
    Column(
        verticalArrangement = Arrangement.spacedBy(gap),
        modifier = modifier.size(size),
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(gap), modifier = Modifier.weight(1f)) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxSize()
                    .clip(RoundedCornerShape(tileRadius))
                    .background(Brush.linearGradient(listOf(Color(0xFF60CDFF), Color(0xFF0078D4))))
            )
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxSize()
                    .clip(RoundedCornerShape(tileRadius))
                    .background(Brush.linearGradient(listOf(Color(0xFF4CC2FF), Color(0xFF0067C0))))
            )
        }
        Row(horizontalArrangement = Arrangement.spacedBy(gap), modifier = Modifier.weight(1f)) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxSize()
                    .clip(RoundedCornerShape(tileRadius))
                    .background(Brush.linearGradient(listOf(Color(0xFF33A3F3), Color(0xFF005FB8))))
            )
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxSize()
                    .clip(RoundedCornerShape(tileRadius))
                    .background(Brush.linearGradient(listOf(Color(0xFF7CE8FF), Color(0xFF1990E8))))
            )
        }
    }
}

/**
 * Authentic Chrome logo: renders the real installed Android Chrome icon bitmap if available,
 * otherwise draws the recognizable 4-color Chrome ring vector emblem.
 */
@Composable
fun ChromeAppLogo(
    chromeIconBitmap: Bitmap?,
    size: Dp = 32.dp,
    modifier: Modifier = Modifier,
) {
    if (chromeIconBitmap != null) {
        Image(
            bitmap = chromeIconBitmap.asImageBitmap(),
            contentDescription = "Chrome",
            contentScale = ContentScale.Crop,
            modifier = modifier
                .size(size)
                .clip(CircleShape),
        )
    } else {
        Canvas(modifier = modifier.size(size)) {
            val d = this.size.minDimension
            val radius = d / 2f
            val center = Offset(radius, radius)
            // Outer 3 classic Chrome color arcs (Red top, Yellow right, Green bottom-left)
            drawArc(
                color = Color(0xFFEA4335),
                startAngle = 210f,
                sweepAngle = 120f,
                useCenter = true,
                size = Size(d, d),
            )
            drawArc(
                color = Color(0xFFFBBC05),
                startAngle = 330f,
                sweepAngle = 120f,
                useCenter = true,
                size = Size(d, d),
            )
            drawArc(
                color = Color(0xFF34A853),
                startAngle = 90f,
                sweepAngle = 120f,
                useCenter = true,
                size = Size(d, d),
            )
            // White inner ring
            drawCircle(
                color = Color.White,
                radius = radius * 0.48f,
                center = center,
            )
            // Center Google Chrome blue circle
            drawCircle(
                color = Color(0xFF4285F4),
                radius = radius * 0.37f,
                center = center,
            )
        }
    }
}

/**
 * Authentic Google Play Store logo: renders the real installed Play Store icon bitmap if available,
 * otherwise draws the 4-color Play triangle emblem on a clean rounded white tile.
 */
@Composable
fun PlayStoreAppLogo(
    playStoreIconBitmap: Bitmap?,
    size: Dp = 32.dp,
    modifier: Modifier = Modifier,
) {
    if (playStoreIconBitmap != null) {
        Image(
            bitmap = playStoreIconBitmap.asImageBitmap(),
            contentDescription = "Play Store",
            contentScale = ContentScale.Crop,
            modifier = modifier
                .size(size)
                .clip(RoundedCornerShape(size * 0.24f)),
        )
    } else {
        Box(
            contentAlignment = Alignment.Center,
            modifier = modifier
                .size(size)
                .clip(RoundedCornerShape(size * 0.24f))
                .background(Color.White)
                .border(0.75.dp, Color(0x22000000), RoundedCornerShape(size * 0.24f)),
        ) {
            Canvas(modifier = Modifier.size(size * 0.64f)) {
                val w = this.size.width
                val h = this.size.height
                val midX = w * 0.54f
                val midY = h * 0.50f
                val rightX = w * 0.94f
                val topLeft = Offset(w * 0.08f, h * 0.05f)
                val botLeft = Offset(w * 0.08f, h * 0.95f)
                val rightTip = Offset(rightX, midY)
                val upperTip = Offset(w * 0.68f, h * 0.35f)
                val lowerTip = Offset(w * 0.68f, h * 0.65f)
                val center = Offset(midX, midY)

                // Left blue wedge
                drawPath(
                    Path().apply {
                        moveTo(topLeft.x, topLeft.y)
                        lineTo(center.x, center.y)
                        lineTo(botLeft.x, botLeft.y)
                        close()
                    },
                    color = Color(0xFF4285F4),
                )
                // Top green wedge
                drawPath(
                    Path().apply {
                        moveTo(topLeft.x, topLeft.y)
                        lineTo(upperTip.x, upperTip.y)
                        lineTo(center.x, center.y)
                        close()
                    },
                    color = Color(0xFF34A853),
                )
                // Bottom red wedge
                drawPath(
                    Path().apply {
                        moveTo(botLeft.x, botLeft.y)
                        lineTo(center.x, center.y)
                        lineTo(lowerTip.x, lowerTip.y)
                        close()
                    },
                    color = Color(0xFFEA4335),
                )
                // Right yellow/amber tip
                drawPath(
                    Path().apply {
                        moveTo(center.x, center.y)
                        lineTo(upperTip.x, upperTip.y)
                        lineTo(rightTip.x, rightTip.y)
                        lineTo(lowerTip.x, lowerTip.y)
                        close()
                    },
                    color = Color(0xFFFBBC05),
                )
            }
        }
    }
}

fun osAppVisuals(appId: OsAppId): Pair<ImageVector, Color> = when (appId) {
    OsAppId.FILE_EXPLORER -> Icons.Rounded.Folder to WinFolderGold
    OsAppId.BROWSER -> Icons.Rounded.Language to Color(0xFF4285F4)
    OsAppId.PLAY_STORE -> Icons.Rounded.Shop to Color(0xFF34A853)
    OsAppId.NOTEPAD -> Icons.Rounded.Description to WinSky
    OsAppId.CALCULATOR -> Icons.Rounded.Calculate to Color(0xFF8BE9FD)
    OsAppId.TERMINAL -> Icons.Rounded.Terminal to Color(0xFFB4C5E4)
    OsAppId.SETTINGS -> Icons.Rounded.Settings to Color(0xFFA2B5CD)
    OsAppId.TASK_MANAGER -> Icons.Rounded.MonitorHeart to Color(0xFF6CCB5F)
    OsAppId.RECYCLE_BIN -> Icons.Rounded.DeleteOutline to Color(0xFF9AC8EB)
}

@Composable
fun OsAppBadgeIcon(
    appId: OsAppId,
    size: Dp = 36.dp,
    chromeIconBitmap: Bitmap? = null,
    playStoreIconBitmap: Bitmap? = null,
    modifier: Modifier = Modifier,
) {
    if (appId == OsAppId.BROWSER) {
        ChromeAppLogo(chromeIconBitmap = chromeIconBitmap, size = size, modifier = modifier)
        return
    }
    if (appId == OsAppId.PLAY_STORE) {
        PlayStoreAppLogo(playStoreIconBitmap = playStoreIconBitmap, size = size, modifier = modifier)
        return
    }
    val (icon, tint) = osAppVisuals(appId)
    val bgTint = when (appId) {
        OsAppId.FILE_EXPLORER -> Color(0xFF473712)
        OsAppId.BROWSER -> Color(0xFF15294A)
        OsAppId.PLAY_STORE -> Color(0xFF123622)
        OsAppId.NOTEPAD -> Color(0xFF123752)
        OsAppId.CALCULATOR -> Color(0xFF1C2E3F)
        OsAppId.TERMINAL -> Color(0xFF14181F)
        OsAppId.SETTINGS -> Color(0xFF2D3543)
        OsAppId.TASK_MANAGER -> Color(0xFF163A20)
        OsAppId.RECYCLE_BIN -> Color(0xFF223142)
    }
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .size(size)
            .clip(RoundedCornerShape(size * 0.24f))
            .background(bgTint)
            .border(1.dp, tint.copy(alpha = 0.55f), RoundedCornerShape(size * 0.24f)),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = appId.title,
            tint = tint,
            modifier = Modifier.size(size * 0.64f),
        )
    }
}

@Composable
fun DesktopIconTile(
    label: String,
    appId: OsAppId? = null,
    chromeIconBitmap: Bitmap? = null,
    playStoreIconBitmap: Bitmap? = null,
    isThisPc: Boolean = false,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val interactionSource = remember { MutableInteractionSource() }
    val isHovered by interactionSource.collectIsHoveredAsState()

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .width(96.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(if (isHovered) Color(0x40FFFFFF) else Color(0x18000000))
            .border(
                width = if (isHovered) 1.dp else 0.dp,
                color = if (isHovered) Color(0x66FFFFFF) else Color.Transparent,
                shape = RoundedCornerShape(10.dp),
            )
            .hoverable(interactionSource)
            .pointerHoverIcon(PointerIcon.Hand)
            .clickable(onClick = onOpen)
            .padding(vertical = 10.dp, horizontal = 6.dp)
            .testTag("desktop_icon_${label.lowercase().replace(" ", "_")}"),
    ) {
        if (isThisPc) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(52.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(WinBlue.copy(alpha = 0.45f))
                    .border(1.dp, WinSky.copy(alpha = 0.55f), RoundedCornerShape(12.dp)),
            ) {
                Icon(
                    imageVector = Icons.Rounded.Computer,
                    contentDescription = label,
                    tint = Color.White,
                    modifier = Modifier.size(34.dp),
                )
            }
        } else if (appId != null) {
            OsAppBadgeIcon(
                appId = appId,
                size = 52.dp,
                chromeIconBitmap = chromeIconBitmap,
                playStoreIconBitmap = playStoreIconBitmap,
            )
        }
        Spacer(Modifier.height(6.dp))
        Text(
            text = label,
            color = Color.White,
            fontSize = 12.5.sp,
            lineHeight = 15.sp,
            textAlign = TextAlign.Center,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            style = MaterialTheme.typography.bodySmall.copy(
                fontWeight = FontWeight.SemiBold,
                shadow = Shadow(
                    color = Color(0xCC000000),
                    offset = Offset(0f, 1.5f),
                    blurRadius = 4f,
                ),
            ),
        )
    }
}

@Composable
fun FloatingOsWindow(
    window: OsWindowState,
    isActive: Boolean,
    desktopWidthDp: Float,
    desktopHeightDp: Float,
    chromeIconBitmap: Bitmap? = null,
    playStoreIconBitmap: Bitmap? = null,
    onFocus: () -> Unit,
    onMove: (deltaXDp: Float, deltaYDp: Float) -> Unit,
    onMinimize: () -> Unit,
    onToggleMaximize: () -> Unit,
    onClose: () -> Unit,
    content: @Composable () -> Unit,
) {
    if (window.isMinimized) return

    val palette = LocalWinOsPalette.current
    val density = LocalDensity.current
    val maximized = window.isMaximized

    val shape = if (maximized) RoundedCornerShape(0.dp) else RoundedCornerShape(10.dp)
    val effectiveW = if (maximized) desktopWidthDp else window.widthDp.coerceAtMost(desktopWidthDp - 12f).coerceAtLeast(300f)
    val effectiveH = if (maximized) desktopHeightDp else window.heightDp.coerceAtMost(desktopHeightDp - 12f).coerceAtLeast(280f)
    val offsetX = if (maximized) 0.dp else window.xDp.coerceIn(-effectiveW * 0.4f, (desktopWidthDp - 120f).coerceAtLeast(0f)).dp
    val offsetY = if (maximized) 0.dp else window.yDp.coerceIn(0f, (desktopHeightDp - 70f).coerceAtLeast(0f)).dp

    Surface(
        shape = shape,
        color = palette.windowBg,
        border = BorderStroke(
            width = if (maximized) 0.dp else 1.25.dp,
            color = if (isActive) palette.accent.copy(alpha = 0.65f) else palette.windowStroke,
        ),
        shadowElevation = if (maximized) 0.dp else if (isActive) 18.dp else 8.dp,
        modifier = Modifier
            .offset {
                with(density) {
                    IntOffset(offsetX.toPx().roundToInt(), offsetY.toPx().roundToInt())
                }
            }
            .size(width = effectiveW.dp, height = effectiveH.dp)
            .zIndex(window.zIndex.toFloat())
            .pointerInput(window.id) {
                detectTapGestures(onPress = {
                    onFocus()
                    tryAwaitRelease()
                })
            }
            .testTag("os_window_${window.appId.name.lowercase()}"),
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Larger, crisp Windows 11 Titlebar
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(44.dp)
                    .background(palette.windowTitleBar)
                    .pointerInput(window.id, maximized) {
                        if (!maximized) {
                            detectDragGestures(
                                onDragStart = { onFocus() },
                                onDrag = { change, dragAmount ->
                                    change.consume()
                                    val dx = with(density) { dragAmount.x.toDp().value }
                                    val dy = with(density) { dragAmount.y.toDp().value }
                                    onMove(dx, dy)
                                },
                            )
                        }
                    }
                    .pointerInput(window.id) {
                        detectTapGestures(
                            onDoubleTap = { onToggleMaximize() },
                            onTap = { onFocus() },
                        )
                    }
                    .padding(start = 14.dp),
            ) {
                OsAppBadgeIcon(
                    appId = window.appId,
                    size = 22.dp,
                    chromeIconBitmap = chromeIconBitmap,
                    playStoreIconBitmap = playStoreIconBitmap,
                )
                Spacer(Modifier.width(10.dp))
                Text(
                    text = window.title,
                    color = palette.textPrimary,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f),
                )
                WindowCaptionButton(
                    icon = Icons.Rounded.Remove,
                    contentDescription = "Minimize",
                    hoverColor = palette.hoverBg,
                    onClick = onMinimize,
                )
                WindowCaptionButton(
                    icon = if (maximized) Icons.Rounded.FilterNone else Icons.Rounded.CropSquare,
                    contentDescription = if (maximized) "Restore" else "Maximize",
                    hoverColor = palette.hoverBg,
                    onClick = onToggleMaximize,
                )
                WindowCaptionButton(
                    icon = Icons.Rounded.Close,
                    contentDescription = "Close",
                    hoverColor = Color(0xFFC42B1C),
                    activeTintOnHover = Color.White,
                    onClick = onClose,
                )
            }

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(1.dp)
                    .background(palette.windowStroke),
            )

            Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
                content()
            }
        }
    }
}

@Composable
private fun WindowCaptionButton(
    icon: ImageVector,
    contentDescription: String,
    hoverColor: Color,
    activeTintOnHover: Color? = null,
    onClick: () -> Unit,
) {
    val palette = LocalWinOsPalette.current
    val interaction = remember { MutableInteractionSource() }
    val hovered by interaction.collectIsHoveredAsState()

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .width(46.dp)
            .height(44.dp)
            .background(if (hovered) hoverColor else Color.Transparent)
            .hoverable(interaction)
            .pointerHoverIcon(PointerIcon.Hand)
            .clickable(onClick = onClick),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = if (hovered && activeTintOnHover != null) activeTintOnHover else palette.textPrimary,
            modifier = Modifier.size(18.dp),
        )
    }
}

@Composable
fun DesktopWallpaperBackground(
    wallpaperResId: Int,
    content: @Composable () -> Unit,
) {
    Box(modifier = Modifier.fillMaxSize()) {
        Image(
            painter = painterResource(id = wallpaperResId),
            contentDescription = "Desktop wallpaper",
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize(),
        )
        content()
    }
}

@Composable
fun DownloadedAppDesktopTile(
    app: InstalledAndroidApp,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalWinOsPalette.current
    val interactionSource = remember { MutableInteractionSource() }
    val isHovered by interactionSource.collectIsHoveredAsState()

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .width(96.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(if (isHovered) Color(0x40FFFFFF) else Color(0x22000000))
            .border(
                width = if (isHovered) 1.dp else 0.75.dp,
                color = if (isHovered) Color(0x88FFFFFF) else palette.accent.copy(alpha = 0.5f),
                shape = RoundedCornerShape(10.dp),
            )
            .hoverable(interactionSource)
            .pointerHoverIcon(PointerIcon.Hand)
            .clickable(onClick = onOpen)
            .padding(vertical = 10.dp, horizontal = 6.dp)
            .testTag("desktop_downloaded_${app.packageName}"),
    ) {
        Box(modifier = Modifier.size(52.dp)) {
            if (app.icon != null) {
                Image(
                    bitmap = app.icon.asImageBitmap(),
                    contentDescription = app.label,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(52.dp)
                        .clip(RoundedCornerShape(12.dp)),
                )
            } else {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(52.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(palette.accent.copy(alpha = 0.35f)),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.DownloadDone,
                        contentDescription = app.label,
                        tint = Color.White,
                        modifier = Modifier.size(30.dp),
                    )
                }
            }
            Surface(
                shape = RoundedCornerShape(6.dp),
                color = Color(0xFF107C10),
                modifier = Modifier.align(Alignment.TopEnd),
            ) {
                Text(
                    text = "NEW",
                    color = Color.White,
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 4.dp, vertical = 1.dp),
                )
            }
        }
        Spacer(Modifier.height(6.dp))
        Text(
            text = app.label,
            color = Color.White,
            fontSize = 12.5.sp,
            lineHeight = 15.sp,
            textAlign = TextAlign.Center,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            style = MaterialTheme.typography.bodySmall.copy(
                fontWeight = FontWeight.SemiBold,
                shadow = Shadow(
                    color = Color(0xCC000000),
                    offset = Offset(0f, 1.5f),
                    blurRadius = 4f,
                ),
            ),
        )
    }
}

@Composable
fun Win11DownloadNotificationBanner(
    notice: DownloadNotice,
    onOpen: () -> Unit,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalWinOsPalette.current
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = palette.popupBg,
        border = BorderStroke(1.25.dp, palette.accent.copy(alpha = 0.7f)),
        shadowElevation = 18.dp,
        modifier = modifier
            .width(320.dp)
            .testTag("win11_download_banner"),
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Icon(
                    imageVector = Icons.Rounded.DownloadDone,
                    contentDescription = "Downloaded",
                    tint = Color(0xFF6CCB5F),
                    modifier = Modifier.size(18.dp),
                )
                Spacer(Modifier.width(6.dp))
                Text(
                    text = "You downloaded this",
                    color = palette.accent,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.weight(1f),
                )
                IconButton(
                    onClick = onDismiss,
                    modifier = Modifier.pointerHoverIcon(PointerIcon.Hand).testTag("download_banner_dismiss"),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = "Dismiss download notice",
                        tint = palette.textSecondary,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth(),
            ) {
                if (notice.icon != null) {
                    Image(
                        bitmap = notice.icon.asImageBitmap(),
                        contentDescription = notice.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(10.dp)),
                    )
                } else {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(palette.accent.copy(alpha = 0.22f)),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.DownloadDone,
                            contentDescription = notice.title,
                            tint = palette.accent,
                            modifier = Modifier.size(26.dp),
                        )
                    }
                }
                Spacer(Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = notice.title,
                        color = palette.textPrimary,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Text(
                        text = notice.subtitle,
                        color = palette.textSecondary,
                        fontSize = 12.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
            Spacer(Modifier.height(10.dp))
            Button(
                onClick = onOpen,
                shape = RoundedCornerShape(8.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = palette.accent,
                    contentColor = palette.onAccent,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp)
                    .pointerHoverIcon(PointerIcon.Hand)
                    .testTag("download_banner_open"),
            ) {
                Text(
                    text = if (notice.packageName != null) "Open ${notice.title}" else "Open in WinOS 11",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}
