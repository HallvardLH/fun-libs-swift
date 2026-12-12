package app.funlibs.views.create

import android.icu.text.RelativeDateTimeFormatter
import android.icu.util.ULocale
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.outlined.Article
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.rememberPop
import app.funlibs.core.LocalStrings
import app.funlibs.core.common
import app.funlibs.core.drafts
import app.funlibs.game.LibEngine
import app.funlibs.services.LocalEditor
import app.funlibs.services.StoryDraft
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.components.EmptyState
import app.funlibs.views.components.FunScreen
import app.funlibs.views.components.SecondaryButton

/** "5 minutes ago" in the app language, like the iOS `editorTimeAgo`. */
fun editorTimeAgo(millis: Long, language: String): String {
    val seconds = maxOf(0L, (System.currentTimeMillis() - millis) / 1000)
    val formatter = RelativeDateTimeFormatter.getInstance(ULocale(language))
    val (value, unit) = when {
        seconds < 60 -> return formatter.format(RelativeDateTimeFormatter.Direction.PLAIN, RelativeDateTimeFormatter.AbsoluteUnit.NOW)
        seconds < 3600 -> seconds / 60 to RelativeDateTimeFormatter.RelativeUnit.MINUTES
        seconds < 86_400 -> seconds / 3600 to RelativeDateTimeFormatter.RelativeUnit.HOURS
        seconds < 604_800 -> seconds / 86_400 to RelativeDateTimeFormatter.RelativeUnit.DAYS
        seconds < 2_592_000 -> seconds / 604_800 to RelativeDateTimeFormatter.RelativeUnit.WEEKS
        seconds < 31_536_000 -> seconds / 2_592_000 to RelativeDateTimeFormatter.RelativeUnit.MONTHS
        else -> seconds / 31_536_000 to RelativeDateTimeFormatter.RelativeUnit.YEARS
    }
    return formatter.format(value.toDouble(), RelativeDateTimeFormatter.Direction.LAST, unit)
}

/** Stories being written, kept on this device. Opening one goes back to the editor with it. Like the iOS `DraftsScreen`. */
@Composable
fun DraftsScreen() {
    val editor = LocalEditor.current
    val str = LocalStrings.current
    val pop = rememberPop()
    FunScreen(str.drafts.title) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            horizontalAlignment = Alignment.CenterHorizontally,
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 10.dp, bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            item { Text(str.drafts.intro, style = FunType.subheadline, color = Fun.colors.ink2, modifier = Modifier.widthIn(max = 560.dp).fillMaxWidth()) }
            if (editor.drafts.isEmpty()) item { EmptyState(str.drafts.empty, Icons.AutoMirrored.Outlined.Article) }
            items(editor.drafts, key = { it.id }) { draft ->
                Box(Modifier.widthIn(max = 560.dp).fillMaxWidth().animateItem()) {
                    DraftCard(draft, onOpen = {
                        editor.openDraft(draft.id)
                        pop()
                    }, onDelete = { editor.deleteDraft(draft.id) })
                }
            }
            item {
                SecondaryButton(str.drafts.startNew, onClick = {
                    editor.newStory()
                    pop()
                }, modifier = Modifier.widthIn(max = 560.dp).padding(top = 4.dp), icon = { Icon(Icons.Filled.Add, null) })
            }
        }
    }
}

@Composable
private fun DraftCard(draft: StoryDraft, onOpen: () -> Unit, onDelete: () -> Unit) {
    val str = LocalStrings.current
    val blanks = LibEngine.parse(draft.body).prompts.size
    val shape = RoundedCornerShape(24.dp)
    Box(Modifier.fillMaxWidth().shadow(8.dp, shape, ambientColor = FunColors.Navy.copy(alpha = 0.3f), spotColor = FunColors.Navy.copy(alpha = 0.3f)).background(Fun.colors.surface, shape)) {
        Column(
            Modifier
                .fillMaxWidth()
                .clickable(onClick = onOpen)
                .clearAndSetSemantics { contentDescription = str.drafts.continueLabel(draft.title.ifEmpty { str.drafts.untitled }) }
                .padding(start = 18.dp, end = 14.dp, top = 16.dp, bottom = 6.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text(draft.title.ifEmpty { str.common.untitledStory }, style = FunType.title3, fontWeight = FontWeight.Bold, color = Fun.colors.ink, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(end = 44.dp, top = 4.dp))
            Text(draft.body.ifEmpty { str.drafts.noText }, fontFamily = FontFamily.Serif, fontSize = 16.sp, lineHeight = 22.sp, color = Fun.colors.ink2, maxLines = 2, overflow = TextOverflow.Ellipsis)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(str.drafts.edited(blanks, editorTimeAgo(draft.updatedAt, str.language)), style = FunType.footnote, fontWeight = FontWeight.SemiBold, color = Fun.colors.ink2, modifier = Modifier.weight(1f))
                Row(Modifier.height(44.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(str.drafts.`continue`, style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                    Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = null, tint = Fun.colors.ink)
                }
            }
        }
        IconButton(onClick = onDelete, modifier = Modifier.align(Alignment.TopEnd).padding(top = 8.dp, end = 8.dp).size(44.dp)) {
            Icon(Icons.Outlined.Delete, contentDescription = str.drafts.deleteDraft, tint = Fun.colors.ink2)
        }
    }
}
