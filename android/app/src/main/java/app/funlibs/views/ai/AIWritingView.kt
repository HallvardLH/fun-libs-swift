package app.funlibs.views.ai

import app.funlibs.views.components.HighlightedText
import app.funlibs.views.components.highlighted
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.core.LocalStrings
import app.funlibs.core.ai
import app.funlibs.core.common
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import kotlinx.coroutines.delay

/** Highlighter marks behind the text: x, y, width, opacity. */
private val marks = listOf(
    listOf(40f, 120f, 180f, 0.08f),
    listOf(220f, 170f, 110f, 0.06f),
    listOf(70f, 220f, 90f, 0.4f),
    listOf(180f, 270f, 150f, 0.06f),
)

/**
 * Full-screen "writing your story" while the AI writes it (about 15 seconds), with steps that move on every few
 * seconds. Like the iOS `AIWritingView`.
 */
@Composable
fun AIWritingView(idea: String, onCancel: () -> Unit) {
    val str = LocalStrings.current
    val steps = str.ai.steps
    var step by remember { mutableIntStateOf(0) }
    val muted = FunColors.OnHero2

    LaunchedEffect(Unit) {
        while (step < steps.size - 1) {
            delay(3500)
            step = minOf(step + 1, steps.size - 1)
        }
    }

    Box(Modifier.fillMaxSize().background(Fun.colors.welcomeBackground)) {
        marks.forEach { (x, y, w, a) ->
            Box(Modifier.offset(x.dp, y.dp).size(w.dp, 16.dp).background(FunColors.Marker.copy(alpha = a), CircleShape))
        }
        Column(
            Modifier.align(Alignment.Center).widthIn(max = 560.dp).fillMaxSize().safeDrawingPadding().padding(start = 28.dp, end = 28.dp, bottom = 48.dp),
            verticalArrangement = Arrangement.spacedBy(18.dp),
        ) {
            Row(Modifier.fillMaxWidth().padding(top = 8.dp)) {
                Spacer(Modifier.weight(1f))
                OutlinedButton(onClick = onCancel) { Text(str.common.cancel, color = Color.White) }
            }
            Spacer(Modifier.weight(1f))
            Text(str.ai.aboutSeconds.uppercase(), style = FunType.caption, fontWeight = FontWeight.Black, color = muted)
            // "Writing your" with "story" in highlighter.
            HighlightedText(
                buildAnnotatedString {
                    withStyle(SpanStyle(color = Color.White)) { append(str.ai.writingYour + " ") }
                    highlighted(FunColors.Marker) { withStyle(SpanStyle(color = FunColors.Navy)) { append(" " + str.ai.story + " ") } }
                },
                fontFamily = FontFamily.Serif,
                fontSize = 42.sp,
                lineHeight = 48.sp,
                fontWeight = FontWeight.Black,
                modifier = Modifier.semantics { heading() },
            )
            AnimatedContent(step, transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "step") { s ->
                Text(steps.getOrNull(s) ?: "", fontSize = 17.sp, color = muted)
            }
            Column(
                Modifier.fillMaxWidth().background(Color.White.copy(alpha = 0.08f), RoundedCornerShape(20.dp)).padding(vertical = 16.dp, horizontal = 18.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Text(str.common.yourIdea.uppercase(), style = FunType.caption, fontWeight = FontWeight.Black, color = muted)
                Text(idea, fontFamily = FontFamily.Serif, fontSize = 16.sp, lineHeight = 22.sp, color = Color.White)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                steps.indices.forEach { i ->
                    val color by animateColorAsState(if (i <= step) FunColors.Marker else Color.White.copy(alpha = 0.15f), label = "dot")
                    Box(Modifier.weight(1f).height(6.dp).background(color, CircleShape))
                }
            }
        }
    }
}
