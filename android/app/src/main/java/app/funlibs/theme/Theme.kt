package app.funlibs.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/**
 * The "ink and highlighter" colours, the same values as the iOS `Theme.swift` and `AuthShared.swift`
 * (both from the Expo app's `src/theme/tokens.ts`).
 */
data class FunColors(
    val ground: Color,
    val surface: Color,
    val ink: Color,
    val ink2: Color,
    val ink3: Color,
    val track: Color,
    val line: Color,
    val primaryInk: Color,
    val danger: Color,
    val dangerButton: Color,
    val dangerBackground: Color,
    val tealTint: Color,
    val welcomeBackground: Color,
    val isDark: Boolean,
) {
    val navy: Color get() = Navy
    val marker: Color get() = Marker
    val onHero2: Color get() = OnHero2

    companion object {
        val Navy = Color(0xFF12213F)
        val Marker = Color(0xFFFFE066)
        /** Muted text on the navy welcome page. */
        val OnHero2 = Color(0xFFC9D2E6)

        val Light = FunColors(
            ground = Color(0xFFF2F4F9),
            surface = Color(0xFFFFFFFF),
            ink = Color(0xFF12213F),
            ink2 = Color(0xFF4A5670),
            ink3 = Color(0xFF6B7590),
            track = Color(0xFFE1E5EE),
            line = Color(0xFFE1E5EE),
            primaryInk = Color(0xFF12213F),
            danger = Color(0xFFB42318),
            dangerButton = Color(0xFFC0362C),
            dangerBackground = Color(0xFFFDECEA),
            tealTint = Color(0xFFCDEFEA),
            welcomeBackground = Color(0xFF12213F),
            isDark = false,
        )
        val Dark = FunColors(
            ground = Color(0xFF0B1220),
            surface = Color(0xFF151E33),
            ink = Color(0xFFEEF2FA),
            ink2 = Color(0xFFA9B4CC),
            ink3 = Color(0xFF8C98B3),
            track = Color(0xFF27324D),
            line = Color(0xFF27324D),
            primaryInk = Color(0xFFEEF2FA),
            danger = Color(0xFFFF8A80),
            dangerButton = Color(0xFFD93036),
            dangerBackground = Color(0xFF3A1A1F),
            tealTint = Color(0xFF143936),
            welcomeBackground = Color(0xFF0B1220),
            isDark = true,
        )
    }
}

val LocalFunColors = staticCompositionLocalOf { FunColors.Light }

/** The app's colours: `Fun.colors.ink`. */
object Fun {
    val colors: FunColors
        @Composable @ReadOnlyComposable get() = LocalFunColors.current
}

private fun scheme(c: FunColors): ColorScheme {
    val base = if (c.isDark) darkColorScheme() else lightColorScheme()
    return base.copy(
        primary = c.marker,
        onPrimary = c.navy,
        primaryContainer = c.marker,
        onPrimaryContainer = c.navy,
        secondary = c.ink,
        onSecondary = c.surface,
        secondaryContainer = c.marker,
        onSecondaryContainer = c.navy,
        tertiary = c.ink2,
        background = c.ground,
        onBackground = c.ink,
        surface = c.ground,
        onSurface = c.ink,
        surfaceVariant = c.track,
        onSurfaceVariant = c.ink2,
        surfaceContainerLowest = c.surface,
        surfaceContainerLow = c.surface,
        surfaceContainer = c.surface,
        surfaceContainerHigh = c.surface,
        surfaceContainerHighest = c.track,
        surfaceBright = c.surface,
        outline = c.line,
        outlineVariant = c.line,
        error = c.danger,
        errorContainer = c.dangerBackground,
        inverseSurface = c.ink,
        inverseOnSurface = c.surface,
    )
}

/** Rounded, heavy headings like the iOS `.rounded` design; Android's default sans otherwise. */
private val typography = Typography().let { t ->
    t.copy(
        displaySmall = t.displaySmall.copy(fontWeight = FontWeight.Black),
        headlineLarge = t.headlineLarge.copy(fontWeight = FontWeight.Black),
        headlineMedium = t.headlineMedium.copy(fontWeight = FontWeight.ExtraBold),
        headlineSmall = t.headlineSmall.copy(fontWeight = FontWeight.ExtraBold),
        titleLarge = t.titleLarge.copy(fontWeight = FontWeight.Bold),
        titleMedium = t.titleMedium.copy(fontWeight = FontWeight.Bold),
    )
}

/** Text styles named like SwiftUI's, so screens port line for line. */
object FunType {
    val largeTitle = TextStyle(fontSize = 32.sp, lineHeight = 40.sp, fontWeight = FontWeight.Black)
    val title = TextStyle(fontSize = 26.sp, lineHeight = 32.sp, fontWeight = FontWeight.ExtraBold)
    val title2 = TextStyle(fontSize = 22.sp, lineHeight = 28.sp, fontWeight = FontWeight.Bold)
    val title3 = TextStyle(fontSize = 20.sp, lineHeight = 25.sp, fontWeight = FontWeight.SemiBold)
    val headline = TextStyle(fontSize = 17.sp, lineHeight = 22.sp, fontWeight = FontWeight.SemiBold)
    val body = TextStyle(fontSize = 17.sp, lineHeight = 24.sp)
    val callout = TextStyle(fontSize = 16.sp, lineHeight = 22.sp)
    val subheadline = TextStyle(fontSize = 15.sp, lineHeight = 20.sp)
    val footnote = TextStyle(fontSize = 13.sp, lineHeight = 18.sp)
    val caption = TextStyle(fontSize = 12.sp, lineHeight = 16.sp)
    val caption2 = TextStyle(fontSize = 11.sp, lineHeight = 13.sp)
}

@Composable
fun FunLibsTheme(darkTheme: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    val colors = if (darkTheme) FunColors.Dark else FunColors.Light
    CompositionLocalProvider(LocalFunColors provides colors) {
        MaterialExpressiveTheme(colorScheme = scheme(colors), typography = typography, content = content)
    }
}

/** For screens that always draw on navy (the welcome page): the dark colours whatever the system uses. */
@Composable
fun DarkFunTheme(content: @Composable () -> Unit) {
    CompositionLocalProvider(LocalFunColors provides FunColors.Dark) {
        MaterialTheme(colorScheme = scheme(FunColors.Dark), typography = typography, content = content)
    }
}
