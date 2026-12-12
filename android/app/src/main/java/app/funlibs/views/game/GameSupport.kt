package app.funlibs.views.game

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Block
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.core.LocalStrings
import app.funlibs.core.ai
import app.funlibs.core.plus
import app.funlibs.core.store
import app.funlibs.core.story
import app.funlibs.game.LibEngine
import app.funlibs.game.StorySegment
import app.funlibs.models.Lib
import app.funlibs.services.gameFreeAILimit
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.components.HighlightedText
import app.funlibs.views.components.highlighted
import app.funlibs.views.play.PlayPalette
import kotlinx.coroutines.delay

/**
 * The finished story with the filled-in words highlighted: in the highlighter yellow, or in each party player's
 * colour. Like the iOS `StoryTextView`.
 */
@Composable
fun StoryTextView(lib: Lib, inputs: List<String>, modifier: Modifier = Modifier, wordColors: List<Color?>? = null, size: Float = 19f, maxLines: Int = Int.MAX_VALUE) {
    val marker = FunColors.Marker
    val navy = FunColors.Navy
    val story = buildAnnotatedString {
        LibEngine.segments(lib, inputs).forEach { segment ->
            when (segment) {
                is StorySegment.Text -> append(segment.text)
                is StorySegment.Word -> {
                    val color = wordColors?.getOrNull(segment.promptIndex)
                    // A narrow no-break space either side keeps the highlight from touching the letters.
                    highlighted(color ?: marker) { withStyle(SpanStyle(color = navy, fontWeight = FontWeight.SemiBold)) {
                        append(" ${segment.text} ")
                    } }
                }
            }
        }
    }
    SelectionContainer(modifier.fillMaxWidth()) {
        HighlightedText(story, fontFamily = FontFamily.Serif, fontSize = size.sp, lineHeight = (size * 1.6f).sp, color = Fun.colors.ink, maxLines = maxLines)
    }
}

/** A short message that drops in at the top and fades after a moment, like the iOS `gameToast`. Put it last in a Box. */
@Composable
fun BoxScope.GameToast(message: String?, onDone: () -> Unit) {
    var shown by remember { mutableStateOf(message) }
    if (message != null) shown = message
    AnimatedVisibility(
        visible = message != null,
        enter = slideInVertically { -it } + fadeIn(),
        exit = slideOutVertically { -it } + fadeOut(),
        modifier = Modifier.align(Alignment.TopCenter).padding(horizontal = 20.dp, vertical = 8.dp),
    ) {
        Text(
            shown ?: "",
            style = FunType.subheadline,
            fontWeight = FontWeight.SemiBold,
            color = Fun.colors.ink,
            textAlign = TextAlign.Center,
            modifier = Modifier
                .shadow(10.dp, CircleShape)
                .background(Fun.colors.surface, CircleShape)
                .clickable(onClick = onDone)
                .semantics { liveRegion = LiveRegionMode.Polite }
                .padding(horizontal = 18.dp, vertical = 12.dp),
        )
    }
    LaunchedEffect(message) {
        if (message == null) return@LaunchedEffect
        delay(2600)
        onDone()
    }
}

/** Copies text to the clipboard. */
fun copyToClipboard(context: Context, text: String) {
    val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    clipboard.setPrimaryClip(ClipData.newPlainText("Fun Libs", text))
}

/** "Remove ads", shown now and then on the finished story right after a full-screen ad. */
@Composable
fun RemoveAdsNudge(onClick: () -> Unit) {
    val str = LocalStrings.current
    NudgeRow(PlayPalette.peach, "${str.story.removeAdsNudge} ${str.store.removeAds}", onClick) {
        Text(str.story.removeAdsNudge, style = FunType.footnote, color = Fun.colors.ink, modifier = Modifier.weight(1f))
        Pill {
            Icon(Icons.Filled.Block, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
            Text(str.store.removeAds, style = FunType.footnote, fontWeight = FontWeight.Bold, color = Color.White)
        }
    }
}

/** The free AI story count with a way to Fun Libs Plus. Like the iOS `GamePlusNudge`. */
@Composable
fun GamePlusNudge(left: Int, onClick: () -> Unit) {
    val str = LocalStrings.current
    NudgeRow(PlayPalette.lemon, str.plus.nudgeLabel(left, gameFreeAILimit), onClick) {
        val message = if (left <= 0) buildAnnotatedString { append(str.ai.usedFree) } else buildAnnotatedString {
            withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(str.plus.nudgeLeft(left, gameFreeAILimit)) }
            append(" " + str.plus.nudgeLeftRest)
        }
        Text(message, style = FunType.footnote, color = Fun.colors.ink, modifier = Modifier.weight(1f))
        Pill {
            Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = FunColors.Marker, modifier = Modifier.size(14.dp))
            Text(str.plus.getPlus, style = FunType.footnote, fontWeight = FontWeight.Bold, color = Color.White)
        }
    }
}

@Composable
private fun NudgeRow(background: Color, label: String, onClick: () -> Unit, content: @Composable androidx.compose.foundation.layout.RowScope.() -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .background(background, RoundedCornerShape(16.dp))
            .clickable(onClick = onClick)
            .clearAndSetSemantics { contentDescription = label }
            .padding(start = 14.dp, end = 8.dp, top = 6.dp, bottom = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        content = content,
    )
}

@Composable
private fun Pill(content: @Composable androidx.compose.foundation.layout.RowScope.() -> Unit) {
    Row(
        Modifier.height(34.dp).background(FunColors.Navy, CircleShape).padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        content = content,
    )
}
