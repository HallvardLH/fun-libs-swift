package app.funlibs.views.create

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material3.Icon
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.common
import app.funlibs.core.generate
import app.funlibs.services.AIRequest
import app.funlibs.services.AIService
import app.funlibs.services.AIStore
import app.funlibs.services.GenerateError
import app.funlibs.services.LocalEditor
import app.funlibs.services.LocalLanguages
import app.funlibs.services.LocalSession
import app.funlibs.services.StoryLength
import app.funlibs.theme.Fun
import app.funlibs.theme.FunType
import app.funlibs.views.components.ProminentButton
import app.funlibs.views.components.SheetTitleBar
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

/**
 * "Write with AI" in the editor: writes a new story from an idea and opens it in the editor as a draft.
 * Like the iOS `GenerateSheet`.
 */
@Composable
fun GenerateSheet(onDismiss: () -> Unit, onReady: () -> Unit) {
    val editor = LocalEditor.current
    val session = LocalSession.current
    val languages = LocalLanguages.current
    val router = LocalRouter.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    var idea by remember { mutableStateOf("") }
    var kidFriendly by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val status = AIStore.status
    val none = status?.left == 0
    // Can't be swiped away while writing.
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true, confirmValueChange = { !busy })

    LaunchedEffect(Unit) { AIStore.loadStatus(session.userID, session.isGuest, languages.language, str) }

    fun openPlus() {
        onDismiss()
        router.push(Route.Plus)
    }

    fun generate() {
        val trimmed = idea.trim()
        if (trimmed.length < 3) {
            error = str.generate.describe
            return
        }
        error = null
        busy = true
        val language = languages.language
        scope.launch {
            try {
                val lib = AIService.generate(AIRequest(trimmed, kidFriendly, StoryLength.medium, language.code), language, str)
                AIStore.updateStatus(lib)
                editor.openGenerated(lib.title, lib.text, kidFriendly, language)
                idea = ""
                busy = false
                onDismiss()
                onReady()
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                if (e is GenerateError && e.left != null) AIStore.loadStatus(session.userID, session.isGuest, languages.language, str, force = true)
                error = (e as? GenerateError)?.message ?: str.generate.couldntWrite
                busy = false
            }
        }
    }

    ModalBottomSheet(onDismissRequest = { if (!busy) onDismiss() }, sheetState = sheetState, containerColor = Fun.colors.ground, contentColor = Fun.colors.ink) {
        SheetTitleBar(str.generate.title, str.common.close, onClose = { if (!busy) onDismiss() })
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text(str.generate.intro, style = FunType.subheadline, color = Fun.colors.ink2)
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(str.generate.storyIdea, style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                Box(Modifier.fillMaxWidth().heightIn(min = 96.dp).background(Fun.colors.surface, RoundedCornerShape(16.dp)).padding(14.dp)) {
                    if (idea.isEmpty()) Text(str.generate.placeholder, style = FunType.body, color = Fun.colors.ink3)
                    BasicTextField(
                        value = idea,
                        onValueChange = { idea = it.take(AIService.maxIdeaLength) },
                        textStyle = FunType.body.copy(color = Fun.colors.ink),
                        cursorBrush = SolidColor(Fun.colors.ink),
                        minLines = 4,
                        maxLines = 8,
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }
            EditorChipFlow { str.generate.ideaExamples.forEach { example -> EditorChip(example) { idea = example } } }
            EditorToggleRow(str.common.kidFriendly, str.generate.kidFriendlySub, kidFriendly) { kidFriendly = it }
            error?.let { EditorErrorNote(it) }
            if (none && status?.plus != true) {
                ProminentButton(str.common.seePlus, onClick = ::openPlus, icon = { Icon(Icons.Filled.AutoAwesome, null) })
            } else {
                ProminentButton(if (none) str.generate.noneLeft else str.generate.write, onClick = ::generate, enabled = !none, busy = busy, icon = { Icon(Icons.Filled.AutoAwesome, null) })
            }
            if (status != null && !status.plus) AIPlusNudge(status.left, ::openPlus)
            if (busy) Text(str.generate.takesAbout, style = FunType.footnote, color = Fun.colors.ink2, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
            Text(str.common.ideaSentToOpenAI, style = FunType.caption, color = Fun.colors.ink3, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
        }
    }
}
