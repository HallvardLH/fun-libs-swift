package app.funlibs.models

import kotlinx.serialization.KSerializer
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.descriptors.SerialDescriptor
import kotlinx.serialization.encoding.Decoder
import kotlinx.serialization.encoding.Encoder
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonDecoder
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonEncoder
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.doubleOrNull

/**
 * One word the player fills in, and the places in `parsedText` where the answer goes.
 * A prompt ending in a number, like "Name 1", is reused everywhere it appears.
 */
@Serializable
data class Prompt(val label: String, val positions: List<Int>)

/** Story packs, in the order the store lists them. Titles and descriptions are in the strings (`packs.list`). */
enum class PackID {
    christmas, halloween, thanksgiving, newyear, easter, romance, summer, historic, birthday, weddings, fairytales, scifi, animals, sports;

    companion object {
        fun of(raw: String?): PackID? = entries.firstOrNull { it.name == raw }
    }
}

/** Stored as `[{"Adjective": [1]}, {"Name 1": [3, 7]}…]`, one single-key object per prompt, in play order. */
object PromptsSerializer : KSerializer<List<Prompt>> {
    override val descriptor: SerialDescriptor = JsonElement.serializer().descriptor

    override fun deserialize(decoder: Decoder): List<Prompt> {
        val element = (decoder as JsonDecoder).decodeJsonElement()
        return promptsFromJson(element)
    }

    override fun serialize(encoder: Encoder, value: List<Prompt>) {
        (encoder as JsonEncoder).encodeJsonElement(promptsToJson(value))
    }
}

fun promptsFromJson(element: JsonElement?): List<Prompt> =
    (element as? JsonArray)?.mapNotNull { entry ->
        val obj = entry as? JsonObject ?: return@mapNotNull null
        val (label, value) = obj.entries.firstOrNull() ?: return@mapNotNull null
        val positions = (value as? JsonArray)?.mapNotNull { (it as? JsonPrimitive)?.intOrNull ?: (it as? JsonPrimitive)?.doubleOrNull?.toInt() } ?: emptyList()
        Prompt(label, positions)
    } ?: emptyList()

fun promptsToJson(prompts: List<Prompt>): JsonArray =
    JsonArray(prompts.map { JsonObject(mapOf(it.label to JsonArray(it.positions.map(::JsonPrimitive)))) })

/**
 * A story, as shown in feeds: from the `libs_feed` view, or `libs_packs` for pack stories.
 * `parsedText` alternates text, blank, text, blank…: odd indices are the blanks.
 */
@Serializable
data class Lib(
    val id: Int,
    val author: String = "",
    val title: String = "",
    @SerialName("parsed_text") val parsedText: List<String> = emptyList(),
    @SerialName("parsed_prompts") @Serializable(with = PromptsSerializer::class) val prompts: List<Prompt> = emptyList(),
    @SerialName("created_at") val createdAt: String? = null,
    val plays: Int = 0,
    val tags: List<String>? = null,
    @SerialName("kid_friendly") val kidFriendlyRaw: Boolean? = null,
    @SerialName("like_count") val likeCount: Int = 0,
    @SerialName("author_username") val authorUsernameRaw: String? = null,
    @SerialName("author_avatar") val authorAvatar: String? = null,
    @SerialName("author_avatar_url") val authorAvatarURL: String? = null,
    /** The author has Fun Libs Plus. */
    @SerialName("author_plus") val authorPlusRaw: Boolean? = null,
    /** "low_quality" or "moderator" when the story is hidden from everyone but its author. */
    @SerialName("hidden_reason") val hiddenReason: String? = null,
    /**
     * True when the author keeps the story to themself ("Only me"). Null when it wasn't asked for, or the
     * server doesn't have the column yet (see `docs/private-stories.md`): treat null as public.
     */
    @SerialName("is_private") val isPrivate: Boolean? = null,
    @SerialName("pack") val packRaw: String? = null,
    /** Set for an unsaved story the AI just wrote. */
    val isAI: Boolean = false,
    /** The language the story is written in. */
    @SerialName("language_code") val languageCode: String? = null,
) {
    val kidFriendly: Boolean get() = kidFriendlyRaw ?: false
    val authorPlus: Boolean get() = authorPlusRaw ?: false
    val tagList: List<String> get() = tags ?: emptyList()

    /** Set for stories from a story pack. */
    val pack: PackID? get() = PackID.of(packRaw)

    /** Pack stories come without author details; they're all by Fun Libs. */
    val authorUsername: String? get() = authorUsernameRaw ?: if (pack != null) "Fun Libs" else null

    val wordCount: Int get() = prompts.size
    val language: String get() = languageCode ?: "en"

    companion object {
        fun make(
            id: Int,
            author: String = "",
            title: String,
            parsedText: List<String>,
            prompts: List<Prompt>,
            plays: Int = 0,
            tags: List<String> = emptyList(),
            kidFriendly: Boolean = false,
            likeCount: Int = 0,
            authorUsername: String? = null,
            pack: PackID? = null,
            isAI: Boolean = false,
            languageCode: String? = "en",
        ) = Lib(
            id = id, author = author, title = title, parsedText = parsedText, prompts = prompts, plays = plays, tags = tags,
            kidFriendlyRaw = kidFriendly, likeCount = likeCount, authorUsernameRaw = authorUsername, packRaw = pack?.name,
            isAI = isAI, languageCode = languageCode,
        )

        /** A short story for previews. */
        val sample = make(
            id = 0,
            title = "A Day at the Zoo",
            parsedText = listOf("Today ", "", " and I went to the zoo. We saw a ", "", " ", "", " eating ", "", ". Then ", "", " fell into the pond!"),
            prompts = listOf(Prompt("Name 1", listOf(1, 9)), Prompt("Adjective", listOf(3)), Prompt("Animal", listOf(5)), Prompt("Plural noun", listOf(7))),
            plays = 1234,
            likeCount = 56,
            authorUsername = "Fun Libs",
        )
    }
}

/** A user's public profile. */
@Serializable
data class Profile(
    val id: String,
    val username: String? = null,
    @SerialName("avatar_url") val avatarURL: String? = null,
    /** "color:symbol". Null for accounts that haven't picked one yet. */
    val avatar: String? = null,
    @SerialName("is_plus") val isPlus: Boolean? = null,
)

data class ProfileStats(val libs: Int = 0, val plays: Int = 0, val likes: Int = 0, val followers: Int = 0, val following: Int = 0)

/** A finished story someone published, from the `plays_feed` view. */
@Serializable
data class PlayItem(
    val id: Int,
    @SerialName("lib_id") val libID: Int,
    @SerialName("user_id") val userID: String,
    val inputs: List<String>? = null,
    @SerialName("created_at") val createdAt: String? = null,
    val title: String? = null,
    @SerialName("lib_author") val libAuthor: String? = null,
    @SerialName("player_username") val playerUsername: String? = null,
    @SerialName("player_avatar") val playerAvatar: String? = null,
    @SerialName("player_avatar_url") val playerAvatarURL: String? = null,
    @SerialName("like_count") val likeCount: Int = 0,
    @SerialName("parsed_text") val parsedText: List<String>? = null,
    @SerialName("parsed_prompts") @Serializable(with = PromptsSerializer::class) val prompts: List<Prompt> = emptyList(),
    @SerialName("language_code") val languageCode: String? = null,
) {
    val words: List<String> get() = inputs ?: emptyList()

    /** The story it was played from, for rendering with the story's language rules. */
    val lib: Lib
        get() = Lib.make(id = libID, author = libAuthor ?: "", title = title ?: "", parsedText = parsedText ?: emptyList(), prompts = prompts, languageCode = languageCode)
}

/** A number the database may send as a number or as a string (bigint counts). */
fun JsonElement?.flexibleInt(): Int {
    val p = this as? JsonPrimitive ?: return 0
    return p.intOrNull ?: p.doubleOrNull?.toInt() ?: p.contentOrNull?.toIntOrNull() ?: 0
}
