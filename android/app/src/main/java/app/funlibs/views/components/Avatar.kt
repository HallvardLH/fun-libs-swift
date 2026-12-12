package app.funlibs.views.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bedtime
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Mood
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.avatar
import app.funlibs.core.common
import app.funlibs.models.Lib
import app.funlibs.models.Profile
import app.funlibs.services.AvatarSpec
import app.funlibs.services.Config
import app.funlibs.services.LocalAge
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType

/** The avatar symbols' icons (iOS SF Symbols in `AvatarSpec.symbols`). "initial" has none: it shows the name's first letter. */
fun avatarIcon(symbol: String): ImageVector? = when (symbol) {
    "star" -> Icons.Filled.Star
    "zap" -> Icons.Filled.Bolt
    "moon" -> Icons.Filled.Bedtime
    "smile" -> Icons.Filled.Mood
    "heart" -> Icons.Filled.Favorite
    else -> null
}

/** "#6FD3C1" → a colour; falls back to grey for anything unreadable. */
fun hexColor(hex: String): Color {
    val value = hex.trim('#', ' ').toLongOrNull(16) ?: 0xB8C2D6
    return Color(0xFF000000 or value)
}

/**
 * A round profile picture: a colour with the name's initial or a symbol. The official Fun Libs account
 * gets the highlighter-yellow mark. Like the iOS `AvatarView`.
 */
@Composable
fun AvatarView(name: String?, spec: AvatarSpec, size: Dp = 36.dp, official: Boolean = false, ring: Color? = null) {
    val str = LocalStrings.current
    val label = name?.let { str.avatar.label(it) } ?: str.avatar.avatar
    Box(
        Modifier
            .size(size)
            .background(if (official) FunColors.Marker else hexColor(spec.color), CircleShape)
            .then(if (ring != null) Modifier.border(maxOf(2.dp, size / 18), ring, CircleShape) else Modifier)
            .clearAndSetSemantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) {
        val icon = if (official) Icons.Filled.AutoAwesome else avatarIcon(spec.symbol)
        if (icon != null) {
            Icon(icon, contentDescription = null, tint = FunColors.Navy, modifier = Modifier.size(size * 0.5f))
        } else {
            val initial = name?.trim()?.firstOrNull()?.uppercase() ?: "?"
            Text(initial, color = FunColors.Navy, fontWeight = FontWeight.Black, fontSize = (size.value * 0.44f).sp)
        }
    }
}

@Composable
fun AvatarView(profile: Profile?, size: Dp = 36.dp) =
    AvatarView(profile?.username, AvatarSpec.of(profile), size, official = profile?.id == Config.funLibsAccountID)

/** The author of a story in a feed. */
@Composable
fun AuthorAvatar(lib: Lib, size: Dp = 24.dp) = AvatarView(
    name = lib.authorUsername,
    spec = AvatarSpec.from(lib.authorAvatar, lib.authorAvatarURL, lib.authorUsername),
    size = size,
    official = lib.author == Config.funLibsAccountID || lib.pack != null,
)

/** "by name", with the author's avatar and a Plus badge. Taps open the author's profile. */
@Composable
fun Byline(lib: Lib, size: Dp = 24.dp, linksToProfile: Boolean = true) {
    val router = LocalRouter.current
    val age = LocalAge.current
    val str = LocalStrings.current
    val links = linksToProfile && !age.isKid && lib.pack == null && !lib.isAI && lib.author.isNotEmpty()
    Row(
        Modifier.then(if (links) Modifier.clickable { router.push(Route.User(lib.author)) } else Modifier),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        AuthorAvatar(lib, size)
        Text(
            lib.authorUsername ?: str.common.unknown,
            style = FunType.subheadline,
            fontWeight = FontWeight.SemiBold,
            color = Fun.colors.ink2,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
        if (lib.authorPlus) PlusBadge()
    }
}

/** The small "Plus" pill shown next to Plus members' names. */
@Composable
fun PlusBadge() {
    Text(
        "Plus",
        style = FunType.caption2,
        fontWeight = FontWeight.Black,
        color = FunColors.Navy,
        modifier = Modifier.background(FunColors.Marker, RoundedCornerShape(50)).padding(horizontal = 6.dp, vertical = 2.dp),
    )
}
