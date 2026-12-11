package com.termux.ultimate.ui.theme

import android.app.Activity
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat

val PureBlack = Color(0xFF000000)
val BloodRed = Color(0xFFFF0000)
val CrimsonSurface = Color(0xFF0D0000)
val DeepRedBorder = Color(0xFF8B0000)
val MutedRed = Color(0xFFAA2222)

private val HackerColorScheme = darkColorScheme(
    primary = BloodRed,
    onPrimary = PureBlack,
    primaryContainer = Color(0xFF330000),
    onPrimaryContainer = BloodRed,
    secondary = DeepRedBorder,
    onSecondary = PureBlack,
    background = PureBlack,
    onBackground = BloodRed,
    surface = PureBlack,
    onSurface = BloodRed,
    surfaceVariant = CrimsonSurface,
    onSurfaceVariant = Color(0xFFE55555),
    outline = DeepRedBorder,
    error = Color(0xFFFF3B30),
    onError = PureBlack
)

private val HackerTypography = Typography(
    titleLarge = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.Bold,
        fontSize = 20.sp,
        letterSpacing = 0.5.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 19.sp
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.sp
    )
)

@Composable
fun TermuxUltimateTheme(content: @Composable () -> Unit) {
    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as Activity).window
            window.statusBarColor = PureBlack.toArgb()
            window.navigationBarColor = PureBlack.toArgb()
            WindowCompat.getInsetsController(window, view).apply {
                isAppearanceLightStatusBars = false
                isAppearanceLightNavigationBars = false
            }
        }
    }

    MaterialTheme(
        colorScheme = HackerColorScheme,
        typography = HackerTypography,
        content = content
    )
}
