package app.funlibs.views.store

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.Strings
import app.funlibs.core.common
import app.funlibs.core.plus
import app.funlibs.models.PackID
import app.funlibs.services.PurchaseService
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.components.ProminentButton
import app.funlibs.views.play.PlayPalette

/** Colours only the store screens use, like the iOS `StorePalette`. */
object StorePalette {
    val hero: Color @Composable get() = if (Fun.colors.isDark) Color(0xFF1E2A47) else Color(0xFF12213F)

    /** Each pack's tint, from the Expo app's `PACKS`. */
    @Composable
    fun tint(pack: PackID): Color = when (pack) {
        PackID.christmas -> PlayPalette.red
        PackID.halloween -> PlayPalette.peach
        PackID.thanksgiving, PackID.sports -> PlayPalette.lemon
        PackID.newyear, PackID.fairytales -> PlayPalette.lilac
        PackID.easter, PackID.animals -> PlayPalette.mint
        PackID.romance, PackID.birthday, PackID.weddings -> PlayPalette.rose
        PackID.summer -> PlayPalette.teal
        PackID.historic, PackID.scifi -> PlayPalette.sky
    }
}

/** The marker-yellow pill at the top of the hero cards. */
@Composable
fun StoreEyebrow(text: String, icon: ImageVector) {
    Row(
        Modifier.background(FunColors.Marker, CircleShape).padding(horizontal = 10.dp, vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        Icon(icon, contentDescription = null, tint = FunColors.Navy, modifier = Modifier.size(13.dp))
        Text(text.uppercase(), style = FunType.caption, fontWeight = FontWeight.Black, color = FunColors.Navy)
    }
}

/** A bullet with a marker-yellow tick, for the dark hero cards. */
@Composable
fun StoreCheck(label: String) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Box(Modifier.size(22.dp).background(FunColors.Marker, CircleShape), contentAlignment = Alignment.Center) {
            Icon(Icons.Filled.Check, contentDescription = null, tint = FunColors.Navy, modifier = Modifier.size(13.dp))
        }
        Text(label, style = FunType.subheadline, fontWeight = FontWeight.SemiBold, color = Color.White)
    }
}

/** A highlighter stroke on a hero: x, y, width and opacity. */
data class HeroMark(val x: Int, val y: Int, val width: Int, val opacity: Float)

/** The dark hero background with a few faint highlighter strokes. Use in a Box, before the content. */
@Composable
fun BoxScope.HeroBackground(marks: List<HeroMark>, markHeight: Dp = 20.dp) {
    Box(Modifier.matchParentSize().background(StorePalette.hero)) {
        marks.forEach { m ->
            Box(Modifier.offset(m.x.dp, m.y.dp).size(m.width.dp, markHeight).background(FunColors.Marker.copy(alpha = m.opacity), RoundedCornerShape(8.dp)))
        }
    }
}

/** The Plus benefits, as (title, body) pairs. */
fun plusBenefits(str: Strings): List<Pair<String, String>> =
    str.plus.benefits(PurchaseService.plusAILimit, PurchaseService.freeAILimit).mapNotNull { item ->
        val title = item["title"] ?: return@mapNotNull null
        val body = item["body"] ?: return@mapNotNull null
        title to body
    }

/** The big Fun Libs Plus card: what it includes and a way to the subscription screen. Like the iOS `PlusCard`. */
@Composable
fun PlusCard(title: String? = null, eyebrow: String = "Fun Libs Plus") {
    val str = LocalStrings.current
    val router = LocalRouter.current
    Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(28.dp))) {
        HeroBackground(listOf(HeroMark(230, 22, 140, 0.12f), HeroMark(270, 52, 90, 0.08f)), markHeight = 16.dp)
        Column(Modifier.fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            StoreEyebrow(eyebrow, Icons.Filled.AutoAwesome)
            Text(title ?: str.plus.neverRunOut, fontSize = 26.sp, lineHeight = 30.sp, fontWeight = FontWeight.Black, color = Color.White)
            Column(Modifier.padding(vertical = 2.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                str.plus.cardBullets(PurchaseService.plusAILimit).forEach { StoreCheck(it) }
            }
            ProminentButton(str.common.seePlus, onClick = { router.push(Route.Plus) }, icon = { Icon(Icons.Filled.AutoAwesome, null) })
        }
    }
}
