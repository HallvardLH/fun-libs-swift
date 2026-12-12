package app.funlibs.views.ai

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.GameMode
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.Strings
import app.funlibs.core.ai
import app.funlibs.core.common
import app.funlibs.core.generate
import app.funlibs.game.LibEngine
import app.funlibs.services.AIRequest
import app.funlibs.services.AIService
import app.funlibs.services.AIStatus
import app.funlibs.services.AIStore
import app.funlibs.services.AIStory
import app.funlibs.services.GenerateError
import app.funlibs.services.LocalLanguages
import app.funlibs.services.LocalPurchases
import app.funlibs.services.LocalSession
import app.funlibs.services.StoryLength
import app.funlibs.services.appScope
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.components.FunScreen
import app.funlibs.views.components.GuestPrompt
import app.funlibs.views.components.GuestPromptContent
import app.funlibs.views.components.ProminentButton
import app.funlibs.views.create.AIPlusCard
import app.funlibs.views.create.AIPlusNudge
import app.funlibs.views.create.EditorChip
import app.funlibs.views.create.EditorChipFlow
import app.funlibs.views.create.EditorColors
import app.funlibs.views.create.EditorErrorNote
import app.funlibs.views.create.EditorToggleRow
import app.funlibs.views.create.editorStoryInitial
import app.funlibs.views.create.editorTimeAgo
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

/**
 * The AI story maker: describe a story, it gets written, and you go straight to filling in the words. Like the
 * iOS `AITab`.
 */
@Composable
fun AITab() {
    val session = LocalSession.current
    val languages = LocalLanguages.current
    val purchases = LocalPurchases.current
    val router = LocalRouter.current
    val str = LocalStrings.current
    var idea by rememberSaveable { mutableStateOf("") }
    var length by rememberSaveable { mutableStateOf(StoryLength.medium) }
    var kidFriendly by rememberSaveable { mutableStateOf(false) }
    var writing by remember { mutableStateOf<AIRequest?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    // Each write gets a number; cancelling moves it on, so a cancelled write's result is ignored.
    var generation by remember { mutableIntStateOf(0) }

    suspend fun loadStatus(force: Boolean = false) = AIStore.loadStatus(session.userID, session.isGuest, languages.language, str, force)

    fun play(story: AIStory) = router.push(Route.Play(AIService.lib(story), GameMode.ai, null))

    fun generate(request: AIRequest) {
        if (request.idea.trim().length < 3) {
            error = str.generate.describe
            return
        }
        error = null
        writing = request
        generation++
        val id = generation
        // The app scope: the write carries on if this screen leaves, like the iOS task.
        appScope.launch {
            try {
                val lib = AIService.generate(request, languages.language, str)
                AIStore.updateStatus(lib)
                if (generation != id) return@launch
                val story = AIStore.add(request, lib.title, lib.text)
                writing = null
                play(story)
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                if (e is GenerateError && e.left != null) launch { loadStatus(force = true) }
                if (generation != id) return@launch
                error = (e as? GenerateError)?.message ?: str.generate.couldntWrite
                writing = null
            }
        }
    }

    LaunchedEffect(session.userID) { loadStatus() }
    var lastPlus by remember { mutableStateOf(purchases.plus) }
    LaunchedEffect(purchases.plus) {
        if (purchases.plus != lastPlus) {
            lastPlus = purchases.plus
            loadStatus(force = true)
        }
    }

    val current = writing
    when {
        current != null -> {
            BackHandler {
                generation++
                writing = null
            }
            AIWritingView(current.idea) {
                generation++
                writing = null
            }
        }
        session.isGuest -> GuestPrompt(GuestPromptContent.ai(str))
        else -> {
            val status = AIStore.status
            val outOfStories = status?.left == 0
            FunScreen("") { padding ->
                Box(Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()), contentAlignment = Alignment.TopCenter) {
                    Column(Modifier.widthIn(max = 560.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 6.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                                Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = Fun.colors.ink2, modifier = Modifier.size(13.dp))
                                Text(str.ai.eyebrow.uppercase(), style = FunType.caption, fontWeight = FontWeight.Black, color = Fun.colors.ink2)
                            }
                            Text(str.ai.heading, style = FunType.largeTitle, fontWeight = FontWeight.Black, color = Fun.colors.ink, modifier = Modifier.semantics { heading() })
                        }
                        if (outOfStories) {
                            // A declined idea still uses up a story, so say why when it was the last one.
                            error?.let { EditorErrorNote(it) }
                            AIPlusCard(
                                eyebrow = if (status?.plus == true) "Fun Libs Plus" else str.ai.freeUsed,
                                title = if (status?.plus == true) str.ai.usedPlus else str.ai.usedFree,
                            )
                        } else {
                            MakerForm(
                                status = status,
                                idea = idea,
                                onIdea = { idea = it.take(AIService.maxIdeaLength) },
                                length = length,
                                onLength = { length = it },
                                kidFriendly = kidFriendly,
                                onKidFriendly = { kidFriendly = it },
                                error = error,
                                onMake = { generate(AIRequest(idea.trim(), kidFriendly, length, languages.language.code)) },
                                onPlus = { router.push(Route.Plus) },
                            )
                        }
                        if (AIStore.stories.isNotEmpty()) {
                            Column(Modifier.padding(top = 6.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                Text(if (outOfStories) str.ai.playAgain else str.ai.yourStories, style = FunType.title3, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                                AIStore.stories.forEach { story -> AIStoryRow(story) { play(story) } }
                            }
                        }
                    }
                }
            }
        }
    }
}

private fun lengthLabel(str: Strings, length: StoryLength) = when (length) {
    StoryLength.short -> str.ai.lengths.short.label
    StoryLength.medium -> str.ai.lengths.medium.label
    StoryLength.long -> str.ai.lengths.long.label
}

private fun lengthHint(str: Strings, length: StoryLength) = when (length) {
    StoryLength.short -> str.ai.lengths.short.hint
    StoryLength.medium -> str.ai.lengths.medium.hint
    StoryLength.long -> str.ai.lengths.long.hint
}

@Composable
private fun MakerForm(
    status: AIStatus?,
    idea: String,
    onIdea: (String) -> Unit,
    length: StoryLength,
    onLength: (StoryLength) -> Unit,
    kidFriendly: Boolean,
    onKidFriendly: (Boolean) -> Unit,
    error: String?,
    onMake: () -> Unit,
    onPlus: () -> Unit,
) {
    val str = LocalStrings.current
    val shape = RoundedCornerShape(24.dp)
    Column(
        Modifier.fillMaxWidth().shadow(8.dp, shape, ambientColor = FunColors.Navy.copy(alpha = 0.3f), spotColor = FunColors.Navy.copy(alpha = 0.3f)).background(Fun.colors.surface, shape).padding(vertical = 16.dp, horizontal = 18.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Text(str.common.yourIdea.uppercase(), style = FunType.caption, fontWeight = FontWeight.Black, color = Fun.colors.ink3)
        Box(Modifier.fillMaxWidth().heightIn(min = 76.dp)) {
            if (idea.isEmpty()) Text(str.ai.ideaPlaceholder, fontSize = 17.sp, color = Fun.colors.ink3)
            BasicTextField(
                value = idea,
                onValueChange = onIdea,
                textStyle = FunType.body.copy(fontSize = 17.sp, color = Fun.colors.ink),
                cursorBrush = SolidColor(Fun.colors.ink),
                minLines = 3,
                maxLines = 8,
                modifier = Modifier.fillMaxWidth().semantics { contentDescription = str.common.yourIdea },
            )
        }
        Text("${idea.length}/${AIService.maxIdeaLength}", style = FunType.caption, color = Fun.colors.ink3, textAlign = TextAlign.End, modifier = Modifier.fillMaxWidth())
    }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(str.ai.needIdea, style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
        EditorChipFlow { str.generate.ideaExamples.forEach { example -> EditorChip(example) { onIdea(example) } } }
    }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(str.ai.length, style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink, modifier = Modifier.weight(1f))
            Text(lengthHint(str, length), style = FunType.footnote, color = Fun.colors.ink2)
        }
        SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth()) {
            StoryLength.entries.forEachIndexed { i, option ->
                SegmentedButton(selected = length == option, onClick = { onLength(option) }, shape = SegmentedButtonDefaults.itemShape(i, StoryLength.entries.size)) {
                    Text(lengthLabel(str, option))
                }
            }
        }
    }
    EditorToggleRow(str.common.kidFriendly, str.ai.kidFriendlySub, kidFriendly, onKidFriendly)
    error?.let { EditorErrorNote(it) }
    ProminentButton(str.ai.make, onClick = onMake, enabled = !AIStore.statusLoading, icon = { Icon(Icons.Filled.AutoAwesome, null) })
    if (status != null) {
        if (status.plus) Text(str.ai.leftThisMonth(status.left, status.limit), style = FunType.footnote, color = Fun.colors.ink2, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
        else AIPlusNudge(status.left, onPlus)
    }
    Text(str.common.ideaSentToOpenAI, style = FunType.caption, color = Fun.colors.ink3, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
}

@Composable
private fun AIStoryRow(story: AIStory, onClick: () -> Unit) {
    val str = LocalStrings.current
    val words = remember(story.text) { LibEngine.parse(story.text).prompts.size }
    val shape = RoundedCornerShape(22.dp)
    Row(
        Modifier
            .fillMaxWidth()
            .shadow(8.dp, shape, ambientColor = FunColors.Navy.copy(alpha = 0.3f), spotColor = FunColors.Navy.copy(alpha = 0.3f))
            .background(Fun.colors.surface, shape)
            .clickable(onClick = onClick)
            .clearAndSetSemantics { contentDescription = str.common.playTitle(story.title) }
            .padding(14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Box(Modifier.size(48.dp).background(EditorColors.tint(story.id), RoundedCornerShape(15.dp)), contentAlignment = Alignment.Center) {
            Text(editorStoryInitial(story.title), fontFamily = FontFamily.Serif, fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(story.title, style = FunType.headline, color = Fun.colors.ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(str.ai.storyRow(words, editorTimeAgo(story.createdAt, str.language)), style = FunType.footnote, color = Fun.colors.ink2)
        }
        Icon(Icons.Filled.PlayArrow, contentDescription = null, tint = Fun.colors.ink)
    }
}
