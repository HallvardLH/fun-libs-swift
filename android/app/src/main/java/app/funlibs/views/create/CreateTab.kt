package app.funlibs.views.create

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Article
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.KeyboardHide
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material.icons.outlined.Lightbulb
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.GameMode
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.services.LocalLanguages
import app.funlibs.core.LocalStrings
import app.funlibs.core.Strings
import app.funlibs.core.common
import app.funlibs.core.counts
import app.funlibs.core.create
import app.funlibs.core.generate
import app.funlibs.game.LibEngine
import app.funlibs.models.Lib
import app.funlibs.services.API
import app.funlibs.services.LocalEditor
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.FunScreen
import app.funlibs.views.components.GuestPrompt
import app.funlibs.views.components.GuestPromptContent
import app.funlibs.views.play.PlayPalette
import kotlinx.coroutines.delay

private const val maxTitle = 80

/**
 * The Create tab: write a story with "(Blank)" words, test it and publish it. Guests are asked to make an account
 * first. Like the iOS `CreateTab`.
 */
@Composable
fun CreateTab() {
    val session = LocalSession.current
    val str = LocalStrings.current
    if (session.isGuest) GuestPrompt(GuestPromptContent.create(str)) else StoryEditor()
}

/** A toast with a title and an optional line, like the iOS `EditorToast`. */
data class EditorToast(val title: String, val message: String? = null, val id: Long = System.nanoTime())

@Composable
private fun StoryEditor() {
    val editor = LocalEditor.current
    val session = LocalSession.current
    val languages = LocalLanguages.current
    val router = LocalRouter.current
    val str = LocalStrings.current
    val focusManager = LocalFocusManager.current

    var titleFocused by remember { mutableStateOf(false) }
    var bodyFocused by remember { mutableStateOf(false) }
    val titleFocus = remember { FocusRequester() }
    val bodyFocus = remember { FocusRequester() }
    var body by remember { mutableStateOf(TextFieldValue(editor.body)) }
    var publishOpen by remember { mutableStateOf(false) }
    var generateOpen by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<AlertMessage?>(null) }
    var toast by remember { mutableStateOf<EditorToast?>(null) }

    // The store changes the story too (a draft opened, a new story): follow it.
    if (body.text != editor.body) body = TextFieldValue(editor.body, TextRange(editor.body.length))

    val focused = titleFocused || bodyFocused
    // Blanks go into the story, so the quick ones are in the language it's written in.
    val storyLanguage = editor.language ?: languages.language
    val editing = editor.editingID != null
    val parsed = remember(editor.body) { LibEngine.parse(editor.body) }
    val blanks = parsed.prompts.map { LibEngine.displayPrompt(it.label) }
    val missing = if (blanks.isEmpty()) 0 else remember(parsed, editor.title, storyLanguage) {
        LibEngine.lettersNeeded(Lib.make(id = 0, title = editor.title, parsedText = parsed.parsedText, prompts = parsed.prompts, languageCode = storyLanguage.code))
    }

    fun input() = API.StoryInput(editor.title, editor.body, editor.tags, editor.kidFriendly, storyLanguage)

    fun check(): Boolean = try {
        API.validated(input(), str)
        true
    } catch (e: Exception) {
        error = AlertMessage(str.common.error, e.message ?: "")
        false
    }

    fun testPlay() {
        if (!check()) return
        val p = LibEngine.parse(editor.body)
        val lib = Lib.make(id = 0, author = session.userID ?: "", title = editor.title.trim(), parsedText = p.parsedText, prompts = p.prompts, languageCode = storyLanguage.code)
        router.push(Route.Play(lib, GameMode.test, null))
    }

    /** Puts "(Type)" at the cursor with spaces around it, like the iOS editor. */
    fun insertBlank(type: String) {
        val text = body.text
        val lower = minOf(body.selection.min, text.length)
        val upper = minOf(maxOf(body.selection.max, lower), text.length)
        val before = text.substring(0, lower)
        val after = text.substring(upper)
        val token = "($type)"
        val pad = before.lastOrNull()?.let { if (it.isWhitespace()) "" else " " } ?: ""
        val trailing = after.firstOrNull()?.let { if (it.isWhitespace() || it in ".,!?;:") "" else " " } ?: ""
        val next = before + pad + token + trailing + after
        val caret = minOf(before.length + pad.length + token.length + 1, next.length)
        body = TextFieldValue(next, TextRange(caret))
        editor.updateBody(next)
        runCatching { bodyFocus.requestFocus() }
    }

    LaunchedEffect(router.openShareSheet) {
        if (!router.openShareSheet) return@LaunchedEffect
        router.openShareSheet = false
        if (check()) publishOpen = true
    }
    LaunchedEffect(toast?.id) {
        val id = toast?.id ?: return@LaunchedEffect
        delay(3000)
        if (toast?.id == id) toast = null
    }

    Box(Modifier.fillMaxSize()) {
        FunScreen(
            "",
            onBack = if (editing) ({ editor.newStory() }) else null,
            actions = {
                IconButton(onClick = ::testPlay) { Icon(Icons.Filled.PlayArrow, contentDescription = str.create.testPlay, tint = Fun.colors.ink) }
                Button(
                    onClick = { if (check()) publishOpen = true },
                    colors = ButtonDefaults.buttonColors(containerColor = FunColors.Marker, contentColor = FunColors.Navy),
                    modifier = Modifier.padding(end = 4.dp),
                ) { Text(str.common.save, fontWeight = FontWeight.Bold) }
            },
            bottomBar = {
                // Only while typing: with the keyboard closed the bar would just take room from the story.
                if (focused) AddBlankBar(Strings(storyLanguage.code).create.blankTypes, ::insertBlank) { focusManager.clearFocus() }
            },
        ) { padding ->
            Box(Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()), contentAlignment = Alignment.TopCenter) {
                Column(Modifier.widthIn(max = 560.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    if (!focused) {
                        Column(Modifier.padding(top = 4.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text((if (editing) str.create.eyebrowEditing else str.create.eyebrowNew).uppercase(), style = FunType.caption, fontWeight = FontWeight.Black, color = Fun.colors.ink2)
                            Text(if (editing) str.create.titleEditing else str.create.titleNew, style = FunType.largeTitle, fontWeight = FontWeight.Black, color = Fun.colors.ink, modifier = Modifier.semantics { heading() })
                        }
                        if (!editing) {
                            Column(Modifier.padding(bottom = 4.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                androidx.compose.foundation.layout.FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    OutlinedButton(onClick = { router.push(Route.Drafts) }) {
                                        Icon(Icons.AutoMirrored.Outlined.Article, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(18.dp))
                                        Text(str.create.drafts(editor.drafts.size), style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink, maxLines = 1, modifier = Modifier.padding(start = 6.dp))
                                    }
                                    Button(onClick = { generateOpen = true }, colors = ButtonDefaults.buttonColors(containerColor = FunColors.Marker, contentColor = FunColors.Navy)) {
                                        Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(18.dp))
                                        Text(str.create.writeWithAI, style = FunType.subheadline, fontWeight = FontWeight.Bold, maxLines = 1, modifier = Modifier.padding(start = 6.dp))
                                    }
                                }
                                Row(Modifier.padding(start = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Icon(Icons.Filled.Check, contentDescription = null, tint = Fun.colors.ink2, modifier = Modifier.size(15.dp))
                                    Text(if (editor.title.isEmpty() && editor.body.isEmpty()) str.create.savesAsYouType else str.create.draftSaved, style = FunType.footnote, fontWeight = FontWeight.SemiBold, color = Fun.colors.ink2)
                                }
                            }
                        }
                    }
                    // The editor card.
                    val shape = RoundedCornerShape(28.dp)
                    Column(
                        Modifier
                            .fillMaxWidth()
                            .heightIn(min = 300.dp)
                            .shadow(8.dp, shape, ambientColor = FunColors.Navy.copy(alpha = 0.3f), spotColor = FunColors.Navy.copy(alpha = 0.3f))
                            .background(Fun.colors.surface, shape)
                            .padding(vertical = 18.dp, horizontal = 20.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Text(str.create.title.uppercase(), style = FunType.caption, fontWeight = FontWeight.Black, color = Fun.colors.ink3)
                        val titleStyle = FunType.title2.copy(fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 28.sp, lineHeight = 34.sp)
                        Box {
                            if (editor.title.isEmpty()) Text(str.common.untitledStory, style = titleStyle, color = Fun.colors.ink3)
                            BasicTextField(
                                value = editor.title,
                                onValueChange = { editor.updateTitle(it.take(maxTitle)) },
                                textStyle = titleStyle.copy(color = Fun.colors.ink),
                                cursorBrush = SolidColor(Fun.colors.ink),
                                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                                keyboardActions = KeyboardActions(onNext = { runCatching { bodyFocus.requestFocus() } }),
                                modifier = Modifier.fillMaxWidth().focusRequester(titleFocus).onFocusChanged { titleFocused = it.isFocused }.semantics { contentDescription = str.create.title },
                            )
                        }
                        HorizontalDivider(color = Fun.colors.line)
                        Text(str.create.story.uppercase(), style = FunType.caption, fontWeight = FontWeight.Black, color = Fun.colors.ink3)
                        val bodyStyle = FunType.body.copy(fontFamily = FontFamily.Serif, fontSize = 18.sp, lineHeight = 30.sp)
                        Box(Modifier.heightIn(min = 220.dp)) {
                            if (editor.body.isEmpty()) Text(str.create.placeholder, style = bodyStyle, color = Fun.colors.ink3)
                            BasicTextField(
                                value = body,
                                onValueChange = {
                                    body = it
                                    if (it.text != editor.body) editor.updateBody(it.text)
                                },
                                textStyle = bodyStyle.copy(color = Fun.colors.ink),
                                cursorBrush = SolidColor(Fun.colors.ink),
                                modifier = Modifier.fillMaxWidth().heightIn(min = 220.dp).focusRequester(bodyFocus).onFocusChanged { bodyFocused = it.isFocused }.semantics { contentDescription = str.create.storyText },
                            )
                        }
                    }
                    if (missing > 0) {
                        Row(
                            Modifier.fillMaxWidth().background(EditorColors.dangerBackground, RoundedCornerShape(16.dp)).padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(Icons.Filled.VisibilityOff, contentDescription = null, tint = EditorColors.danger)
                            Text(str.create.lettersNeeded(missing), style = FunType.footnote, fontWeight = FontWeight.SemiBold, color = EditorColors.danger)
                        }
                    }
                    if (blanks.isNotEmpty()) {
                        EditorChipFlow {
                            Box(Modifier.height(28.dp), contentAlignment = Alignment.Center) {
                                Text(str.counts.blanks(blanks.size), style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                            }
                            blanks.forEach { blank ->
                                Box(Modifier.height(28.dp).background(FunColors.Marker, CircleShape).padding(horizontal = 10.dp), contentAlignment = Alignment.Center) {
                                    Text(blank, style = FunType.footnote, fontWeight = FontWeight.SemiBold, color = FunColors.Navy)
                                }
                            }
                        }
                    } else {
                        BlanksTip(editor.hintCollapsed) { editor.updateHintCollapsed(it) }
                    }
                }
            }
        }
        AnimatedVisibility(
            visible = toast != null,
            enter = slideInVertically { -it } + fadeIn(),
            exit = slideOutVertically { -it } + fadeOut(),
            modifier = Modifier.align(Alignment.TopCenter).padding(top = 8.dp),
        ) {
            toast?.let { EditorToastView(it) }
        }
    }

    if (publishOpen) PublishSheet(onTestPlay = ::testPlay) { publishOpen = false }
    if (generateOpen) GenerateSheet(onDismiss = { generateOpen = false }) { toast = EditorToast(str.generate.ready, str.generate.readySub) }
    FunAlert(error) { error = null }
}

@Composable
private fun BlanksTip(collapsed: Boolean, onCollapse: (Boolean) -> Unit) {
    val str = LocalStrings.current
    if (collapsed) {
        Row(
            Modifier
                .height(36.dp)
                .background(PlayPalette.lemon, CircleShape)
                .clickable(onClickLabel = str.create.showHowBlanksWork) { onCollapse(false) }
                .padding(horizontal = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Icon(Icons.Outlined.Lightbulb, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(18.dp))
            Text(str.create.howBlanksWork, style = FunType.footnote, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
            Icon(Icons.Filled.KeyboardArrowDown, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(16.dp))
        }
    } else {
        Row(
            Modifier
                .fillMaxWidth()
                .background(PlayPalette.lemon, RoundedCornerShape(20.dp))
                .clickable(onClickLabel = str.create.foldsTip) { onCollapse(true) }
                .padding(vertical = 14.dp, horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Icon(Icons.Outlined.Lightbulb, contentDescription = null, tint = Fun.colors.ink)
            Text(
                buildAnnotatedString {
                    withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(str.create.howBlanksWorkLead) }
                    append(" " + str.create.howBlanksWorkBody)
                },
                style = FunType.subheadline,
                color = Fun.colors.ink,
                modifier = Modifier.weight(1f),
            )
            Icon(Icons.Filled.KeyboardArrowUp, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(16.dp).padding(top = 3.dp))
        }
    }
}

/** Quick blanks above the keyboard; adding one types at the cursor. */
@Composable
private fun AddBlankBar(types: List<String>, onAdd: (String) -> Unit, onClose: () -> Unit) {
    val str = LocalStrings.current
    Column(Modifier.fillMaxWidth().background(Fun.colors.surface).imePadding()) {
        HorizontalDivider(color = Fun.colors.line)
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(str.create.addBlank, style = FunType.footnote, fontWeight = FontWeight.Bold, color = Fun.colors.ink2, modifier = Modifier.padding(start = 16.dp))
            Row(Modifier.weight(1f).horizontalScroll(rememberScrollState()).padding(8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                types.forEach { type -> EditorChip(type, Icons.Filled.Add) { onAdd(type) } }
            }
            IconButton(onClick = onClose, modifier = Modifier.padding(end = 8.dp)) {
                Icon(Icons.Filled.KeyboardHide, contentDescription = str.common.close, tint = Fun.colors.ink)
            }
        }
    }
}

@Composable
fun EditorToastView(toast: EditorToast) {
    Row(
        Modifier.shadow(10.dp, CircleShape).background(Fun.colors.surface, CircleShape).padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = Color(0xFF34C759))
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(toast.title, style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
            toast.message?.let { Text(it, style = FunType.footnote, color = Fun.colors.ink2) }
        }
    }
}
