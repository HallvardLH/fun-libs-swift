package app.funlibs.views.create

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Error
import androidx.compose.material3.Icon
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.ai
import app.funlibs.core.common
import app.funlibs.core.plus
import app.funlibs.services.AIService
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.components.ProminentButton
import app.funlibs.views.play.PlayPalette

/** Extra colours for the editor and the AI tab, like the iOS `EditorColors`. */
object EditorColors {
    val danger: Color @Composable get() = Fun.colors.danger
    val dangerBackground: Color @Composable get() = Fun.colors.dangerBackground
    val hero: Color @Composable get() = if (Fun.colors.isDark) Color(0xFF1E2A47) else Color(0xFF12213F)

    /** The tile tint for a story, like the Expo app's `tintFor`. */
    @Composable
    fun tint(id: String): Color {
        val n = id.sumOf { it.code }
        return PlayPalette.tint(n)
    }
}

/** The first letter of a title, skipping a leading "The ", for story tiles. */
fun editorStoryInitial(title: String): String =
    title.replace(Regex("^the ", RegexOption.IGNORE_CASE), "").firstOrNull()?.uppercase() ?: "?"

/** Chips that wrap onto as many lines as they need. */
@Composable
fun EditorChipFlow(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    FlowRow(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) { content() }
}

/** A pill that can be tapped: idea examples, tags and blank types. */
@Composable
fun EditorChip(label: String, icon: ImageVector? = null, selected: Boolean = false, onClick: () -> Unit) {
    Row(
        Modifier
            .heightIn(min = 34.dp)
            .background(if (selected) FunColors.Marker else Fun.colors.track.copy(alpha = 0.6f), CircleShape)
            .clickable(role = Role.Button, onClick = onClick)
            .semantics { this.selected = selected }
            .padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        val color = if (selected) FunColors.Navy else Fun.colors.ink
        if (icon != null) Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(14.dp))
        Text(label, style = FunType.subheadline, fontWeight = FontWeight.SemiBold, color = color, maxLines = 1)
    }
}

/** A red note with a warning icon, for errors shown in place. */
@Composable
fun EditorErrorNote(message: String) {
    Row(
        Modifier.fillMaxWidth().background(EditorColors.dangerBackground, RoundedCornerShape(16.dp)).padding(12.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Icon(Icons.Filled.Error, contentDescription = null, tint = EditorColors.danger)
        Text(message, style = FunType.subheadline, fontWeight = FontWeight.SemiBold, color = EditorColors.danger, modifier = Modifier.weight(1f))
    }
}

/** A switch with a label and a line under it, like the iOS `EditorToggleRow`. */
@Composable
fun EditorToggleRow(label: String, sub: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .background(Fun.colors.surface, RoundedCornerShape(20.dp))
            .clickable(role = Role.Switch) { onChange(!checked) }
            .padding(vertical = 12.dp, horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(label, style = FunType.body, fontWeight = FontWeight.SemiBold, color = Fun.colors.ink)
            Text(sub, style = FunType.footnote, color = Fun.colors.ink2)
        }
        Switch(checked = checked, onCheckedChange = null, colors = SwitchDefaults.colors(checkedTrackColor = FunColors.Navy))
    }
}

/** The free AI story count with a way to Fun Libs Plus. Shown to everyone without Plus. */
@Composable
fun AIPlusNudge(left: Int, onClick: () -> Unit) {
    val str = LocalStrings.current
    Row(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .background(PlayPalette.lemon, RoundedCornerShape(16.dp))
            .clickable(onClick = onClick)
            .clearAndSetSemantics { contentDescription = str.plus.nudgeLabel(left, AIService.freeLimit) }
            .padding(start = 14.dp, end = 8.dp, top = 6.dp, bottom = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        val text = if (left > 0) buildAnnotatedString {
            withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(str.plus.nudgeLeft(left, AIService.freeLimit)) }
            append(" " + str.plus.nudgeLeftRest)
        } else buildAnnotatedString { append(str.ai.usedFree) }
        Text(text, style = FunType.footnote, color = Fun.colors.ink, modifier = Modifier.weight(1f))
        Row(
            Modifier.height(34.dp).background(FunColors.Navy, CircleShape).padding(horizontal = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
            Text(str.plus.getPlus, style = FunType.footnote, fontWeight = FontWeight.Bold, color = Color.White)
        }
    }
}

/** The big Fun Libs Plus card: what it includes and a way to the subscription screen. */
@Composable
fun AIPlusCard(eyebrow: String = "Fun Libs Plus", title: String? = null) {
    val str = LocalStrings.current
    val router = LocalRouter.current
    Column(
        Modifier.fillMaxWidth().background(EditorColors.hero, RoundedCornerShape(28.dp)).padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(
            Modifier.background(FunColors.Marker, CircleShape).padding(horizontal = 10.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = FunColors.Navy, modifier = Modifier.size(13.dp))
            Text(eyebrow.uppercase(), style = FunType.caption, fontWeight = FontWeight.Black, color = FunColors.Navy)
        }
        Text(title ?: str.plus.neverRunOut, style = FunType.title2, fontWeight = FontWeight.Black, color = Color.White)
        Column(Modifier.padding(vertical = 2.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            str.plus.cardBullets(AIService.plusLimit).forEach { bullet ->
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                    Text(bullet, style = FunType.subheadline, fontWeight = FontWeight.SemiBold, color = Color.White)
                }
            }
        }
        ProminentButton(str.common.seePlus, onClick = { router.push(Route.Plus) }, icon = { Icon(Icons.Filled.AutoAwesome, null) })
    }
}
