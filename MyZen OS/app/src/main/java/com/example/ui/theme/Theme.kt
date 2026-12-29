package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

data class WinOsPalette(
    val isDark: Boolean,
    val accent: Color,
    val windowBg: Color,
    val windowTitleBar: Color,
    val windowSidebar: Color,
    val windowCard: Color,
    val windowStroke: Color,
    val taskbarBg: Color,
    val popupBg: Color,
    val hoverBg: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val onAccent: Color,
)

val LocalWinOsPalette = staticCompositionLocalOf {
    WinOsPalette(
        isDark = true,
        accent = WinSky,
        windowBg = MicaDarkBg,
        windowTitleBar = Color(0xFF181A20),
        windowSidebar = Color(0xFF16181D),
        windowCard = AcrylicDarkElevated,
        windowStroke = DarkSurfaceStroke,
        taskbarBg = Color(0xCC161B26),
        popupBg = AcrylicDarkPanel,
        hoverBg = Color(0x1FFFFFFF),
        textPrimary = DarkTextPrimary,
        textSecondary = DarkTextSecondary,
        onAccent = Color(0xFF061626),
    )
}

private val WinOsShapes = Shapes(
    small = RoundedCornerShape(6.dp),
    medium = RoundedCornerShape(8.dp),
    large = RoundedCornerShape(12.dp),
    extraLarge = RoundedCornerShape(16.dp),
)

@Composable
fun WinOS11Theme(
    darkTheme: Boolean = true,
    accentColor: Color = WinSky,
    content: @Composable () -> Unit,
) {
    val palette = if (darkTheme) {
        WinOsPalette(
            isDark = true,
            accent = accentColor,
            windowBg = Color(0xF51C1F26),
            windowTitleBar = Color(0xFA171A21),
            windowSidebar = Color(0xEE14171D),
            windowCard = Color(0xFF272B34),
            windowStroke = Color(0x2EFFFFFF),
            taskbarBg = Color(0xD8141923),
            popupBg = Color(0xE81C212B),
            hoverBg = Color(0x22FFFFFF),
            textPrimary = DarkTextPrimary,
            textSecondary = DarkTextSecondary,
            onAccent = Color(0xFF051322),
        )
    } else {
        WinOsPalette(
            isDark = false,
            accent = if (accentColor == WinSky) WinBlue else accentColor,
            windowBg = Color(0xF7F4F6FA),
            windowTitleBar = Color(0xFAEAEEF5),
            windowSidebar = Color(0xF2E6EBF3),
            windowCard = Color(0xFFFFFFFF),
            windowStroke = Color(0x1E000000),
            taskbarBg = Color(0xDCEAF0F8),
            popupBg = Color(0xECF1F5FC),
            hoverBg = Color(0x14000000),
            textPrimary = LightTextPrimary,
            textSecondary = LightTextSecondary,
            onAccent = Color(0xFFFFFFFF),
        )
    }

    val colorScheme = if (darkTheme) {
        darkColorScheme(
            primary = palette.accent,
            onPrimary = palette.onAccent,
            secondary = WinBlue,
            onSecondary = Color.White,
            background = MicaDarkBg,
            onBackground = DarkTextPrimary,
            surface = palette.windowBg,
            onSurface = DarkTextPrimary,
            surfaceVariant = palette.windowCard,
            onSurfaceVariant = DarkTextSecondary,
            outline = palette.windowStroke,
            error = WinStatusRed,
        )
    } else {
        lightColorScheme(
            primary = palette.accent,
            onPrimary = palette.onAccent,
            secondary = WinBlue,
            onSecondary = Color.White,
            background = MicaLightBg,
            onBackground = LightTextPrimary,
            surface = palette.windowBg,
            onSurface = LightTextPrimary,
            surfaceVariant = palette.windowCard,
            onSurfaceVariant = LightTextSecondary,
            outline = palette.windowStroke,
            error = Color(0xFFC42B1C),
        )
    }

    CompositionLocalProvider(LocalWinOsPalette provides palette) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = AppTypography,
            shapes = WinOsShapes,
            content = content,
        )
    }
}
