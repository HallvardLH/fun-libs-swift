package app.funlibs.services

import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.content.edit
import app.funlibs.core.Language
import app.funlibs.core.Strings
import app.funlibs.core.ai
import app.funlibs.game.LibEngine
import app.funlibs.models.Lib
import io.github.jan.supabase.auth.auth
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.put
import kotlin.random.Random

/** How long an AI story is. Labels and hints are in the strings (`ai.lengths`). */
@Serializable
enum class StoryLength { short, medium, long }

/** What the AI is asked to write. */
@Serializable
data class AIRequest(
    val idea: String,
    val kidFriendly: Boolean,
    val length: StoryLength,
    /** The language to write in. Stories saved before languages existed leave it out, and they're English. */
    val language: String? = null,
) {
    val languageValue: Language? get() = Language.of(language)
}

/** A story the AI wrote, kept on this device. */
@Serializable
data class AIStory(
    val id: String,
    val title: String,
    /** Story text in the editor's "(Adjective)" syntax. */
    val text: String,
    val createdAt: Long,
    val idea: String,
    val kidFriendly: Boolean,
    val length: StoryLength,
    val language: String? = null,
) {
    val request: AIRequest get() = AIRequest(idea, kidFriendly, length, language)
}

/** The signed-in user's plan and how many AI stories they have left this month. */
data class AIStatus(val plus: Boolean, val limit: Int, val left: Int)

data class GeneratedLib(val title: String, val text: String, /** Generations left after this one. */ val left: Int, val plus: Boolean)

/** An error with a message for the user; `left` is set when the server reported the remaining count. */
class GenerateError(override val message: String, val left: Int? = null) : Exception(message)

/** AI story generation through the `generate-lib` edge function, like the iOS `AIService`. */
object AIService {
    const val maxIdeaLength = 300
    /** AI stories a free account and a Plus subscriber get each month. Keep in sync with the edge function. */
    const val freeLimit = 2
    const val plusLimit = 100

    /** Writes a story. The function's errors and refusals come back in the request's language. */
    suspend fun generate(request: AIRequest, appLanguage: Language, strings: Strings): GeneratedLib {
        val body = buildJsonObject {
            put("idea", request.idea)
            put("kidFriendly", request.kidFriendly)
            put("length", request.length.name)
            put("language", (request.languageValue ?: appLanguage).code)
        }
        val result = call("POST", body = body, strings = strings)
        return GeneratedLib(
            title = (result["title"] as? JsonPrimitive)?.contentOrNull ?: "",
            text = (result["text"] as? JsonPrimitive)?.contentOrNull ?: "",
            left = number(result["left"]) ?: 0,
            plus = (result["plus"] as? JsonPrimitive)?.booleanOrNull ?: false,
        )
    }

    /** The signed-in user's plan and how many AI stories they have left. */
    suspend fun status(language: Language, strings: Strings): AIStatus {
        val result = call("GET", query = "?language=${language.code}", strings = strings)
        return AIStatus(
            plus = (result["plus"] as? JsonPrimitive)?.booleanOrNull ?: false,
            limit = number(result["limit"]) ?: 0,
            left = number(result["left"]) ?: 0,
        )
    }

    /** A generated story as a playable lib. It isn't published, so it gets a fresh negative id. */
    fun lib(title: String, text: String, kidFriendly: Boolean, language: Language?): Lib {
        val parsed = LibEngine.parse(text)
        return Lib.make(
            id = -Random.nextInt(1, Int.MAX_VALUE),
            title = title,
            parsedText = parsed.parsedText,
            prompts = parsed.prompts,
            kidFriendly = kidFriendly,
            isAI = true,
            languageCode = (language ?: Language.en).code,
        )
    }

    fun lib(story: AIStory): Lib = lib(story.title, story.text, story.kidFriendly, Language.of(story.language))

    private suspend fun call(method: String, query: String = "", body: kotlinx.serialization.json.JsonObject? = null, strings: Strings): kotlinx.serialization.json.JsonObject {
        if (supabase.auth.currentSessionOrNull() == null) throw GenerateError(strings.ai.signInFirst)
        try {
            return API.function("generate-lib", method, query, body)
        } catch (e: API.FunctionError) {
            throw GenerateError(e.message ?: strings.ai.couldntWriteStatus(e.status), number(e.body["left"]))
        } catch (e: Exception) {
            throw GenerateError(strings.ai.checkConnection)
        }
    }

    private fun number(value: JsonElement?): Int? {
        val p = value as? JsonPrimitive ?: return null
        return p.intOrNull ?: p.doubleOrNull?.toInt()
    }
}

/**
 * AI stories kept on this device and the plan status, like the iOS `AIStore`.
 * Shared by the AI tab and the editor's "Write with AI" sheet.
 */
object AIStore {
    private const val MAX_STORIES = 10
    private const val KEY = "fun-libs-ai"
    private lateinit var prefs: SharedPreferences

    var stories by mutableStateOf(listOf<AIStory>())
        private set

    /** The request behind the story being played, for "Make another about this". */
    var last: AIRequest? by mutableStateOf(null)
        private set

    /** The plan status for the signed-in user. Null until loaded. */
    var status: AIStatus? by mutableStateOf(null)
        private set
    var statusLoading by mutableStateOf(false)
        private set
    private var statusUser: String? = null
    private var statusLoadedAt: Long? = null

    @Serializable
    private data class Saved(val stories: List<AIStory> = emptyList(), val last: AIRequest? = null)

    fun init(prefs: SharedPreferences) {
        this.prefs = prefs
        prefs.getString(KEY, null)?.let { raw ->
            runCatching { json.decodeFromString<Saved>(raw) }.getOrNull()?.let {
                stories = it.stories
                last = it.last
            }
        }
    }

    fun add(request: AIRequest, title: String, text: String): AIStory {
        val story = AIStory(EditorStore.newID(), title, text, System.currentTimeMillis(), request.idea, request.kidFriendly, request.length, request.language)
        stories = (listOf(story) + stories).take(MAX_STORIES)
        last = request
        save()
        return story
    }

    fun updateLast(request: AIRequest) {
        last = request
        save()
    }

    /** Loads the plan status for a signed-in (non-guest) user, at most once a minute unless forced. */
    suspend fun loadStatus(userID: String?, isGuest: Boolean, language: Language, strings: Strings, force: Boolean = false) {
        if (userID == null || isGuest) {
            status = null
            statusUser = null
            return
        }
        val at = statusLoadedAt
        if (!force && statusUser == userID && at != null && System.currentTimeMillis() - at < 60_000 && status != null) return
        if (statusUser != userID) status = null
        statusUser = userID
        statusLoading = status == null
        try {
            runCatching { AIService.status(language, strings) }.getOrNull()?.let {
                status = it
                statusLoadedAt = System.currentTimeMillis()
            }
        } finally {
            statusLoading = false
        }
    }

    /** After a story was written, the function says how many are left. */
    fun updateStatus(after: GeneratedLib) {
        status = AIStatus(after.plus, status?.limit ?: 0, after.left)
        statusLoadedAt = System.currentTimeMillis()
    }

    private fun save() {
        prefs.edit { putString(KEY, json.encodeToString(Saved.serializer(), Saved(stories, last))) }
    }
}
