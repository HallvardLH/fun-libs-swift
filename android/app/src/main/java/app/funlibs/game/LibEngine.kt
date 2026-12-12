package app.funlibs.game

import app.funlibs.core.Core
import app.funlibs.models.Lib
import app.funlibs.models.Prompt
import app.funlibs.models.promptsFromJson
import app.funlibs.models.promptsToJson
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.intOrNull

/** A piece of a story: plain text, or a word the player filled in. */
sealed interface StorySegment {
    val text: String

    data class Text(override val text: String) : StorySegment

    /** A filled-in word and the index of its prompt (-1 when the blank has no prompt). */
    data class Word(override val text: String, val promptIndex: Int) : StorySegment
}

/**
 * The game rules: `core/src/game/lib.ts`, run through `Core`, like the Swift `LibEngine`. Hints, wand words
 * and the agreement in finished stories follow the story's language, not the app's.
 */
object LibEngine {
    private val trailingNumber = Regex("\\s*\\d+$")

    /** "Name 1" → "Name": the trailing number only marks a repeated answer. */
    fun displayPrompt(label: String): String = label.replace(trailingNumber, "")

    /**
     * The story split into text and filled-in words, with each language's agreement applied
     * ("a (Adjective)" → "an awful"). Unfilled blanks show the prompt label.
     */
    fun segments(lib: Lib, answers: List<String> = emptyList()): List<StorySegment> {
        val array = Core.call("game.storySegments", listOf(jsLib(lib), answers)) as? JsonArray ?: return emptyList()
        return array.mapNotNull { item ->
            val obj = item as? JsonObject ?: return@mapNotNull null
            val text = (obj["text"] as? JsonPrimitive)?.contentOrNull ?: return@mapNotNull null
            if ((obj["kind"] as? JsonPrimitive)?.contentOrNull == "word") {
                StorySegment.Word(text, (obj["promptIndex"] as? JsonPrimitive)?.intOrNull ?: -1)
            } else {
                StorySegment.Text(text)
            }
        }
    }

    /** The finished story as plain text, for sharing. */
    fun storyText(lib: Lib, answers: List<String>): String = segments(lib, answers).joinToString("") { it.text }

    /** The opening of a story with the blanks marked (null), for card previews. */
    fun preview(lib: Lib, maxSegments: Int = 9): List<String?> {
        val array = Core.call("game.previewSegments", listOf(jsLib(lib), maxSegments)) as? JsonArray ?: return emptyList()
        return array.map { if (it is JsonNull) null else (it as? JsonPrimitive)?.contentOrNull }
    }

    /** Help text for a prompt in the story's language, or "". */
    fun describe(prompt: String, language: String?): String =
        (Core.call("game.getPromptDescription", listOf(prompt, language ?: "en")) as? JsonPrimitive)?.contentOrNull ?: ""

    /** A random wand suggestion in the story's language, or "". */
    fun fill(prompt: String, language: String?): String =
        (Core.call("game.getPromptFill", listOf(prompt, language ?: "en")) as? JsonPrimitive)?.contentOrNull ?: ""

    fun hasFill(prompt: String, language: String?): Boolean =
        (Core.call("game.hasAvailableFill", listOf(prompt, language ?: "en")) as? JsonPrimitive)?.booleanOrNull ?: false

    data class Parsed(val parsedText: List<String>, val prompts: List<Prompt>)

    /** "In an (Adjective) forest…" → the stored text and prompts. */
    fun parse(text: String): Parsed {
        val value = Core.call("game.parseTextToLib", listOf(text)) as? JsonObject ?: return Parsed(listOf(text), emptyList())
        val parsedText = (value["parsed_text"] as? JsonArray)?.mapNotNull { (it as? JsonPrimitive)?.contentOrNull }
            ?: return Parsed(listOf(text), emptyList())
        return Parsed(parsedText, promptsFromJson(value["parsed_prompts"]))
    }

    /** The editable "(Prompt)" text of a stored story. */
    fun reconstruct(lib: Lib): String =
        (Core.call("game.reconstructLibText", listOf(jsLib(lib))) as? JsonPrimitive)?.contentOrNull ?: ""

    /** How many more letters of its own a story needs before it isn't hidden as low quality (0 when fine). */
    fun lettersNeeded(lib: Lib): Int = (Core.call("game.lettersNeeded", listOf(jsLib(lib))) as? JsonPrimitive)?.intOrNull ?: 0

    /** Which party player writes word `index`. */
    fun playerForWord(index: Int, players: Int, wordsPerTurn: Int): Int =
        (Core.call("game.playerForWord", listOf(index, players, wordsPerTurn)) as? JsonPrimitive)?.intOrNull ?: 0

    /** The stored shape the game rules expect. */
    fun jsLib(lib: Lib): JsonObject = JsonObject(
        mapOf(
            "parsed_text" to JsonArray(lib.parsedText.map(::JsonPrimitive)),
            "parsed_prompts" to promptsToJson(lib.prompts),
            "language_code" to JsonPrimitive(lib.languageCode ?: "en"),
        ),
    )
}
