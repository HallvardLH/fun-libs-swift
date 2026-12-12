package app.funlibs.services

import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.core.content.edit
import app.funlibs.core.Language
import app.funlibs.core.LanguageSettings
import kotlinx.serialization.Serializable

/** A story being written, kept on this device until it's published. */
@Serializable
data class StoryDraft(val id: String, val title: String, val body: String, val updatedAt: Long)

/**
 * The story editor and its drafts, like the iOS `EditorStore`. Everything is saved to this device as it
 * changes, so a story survives the app being closed. Setting the title or body saves the text into its draft
 * (made on the first keystroke).
 */
class EditorStore(private val prefs: SharedPreferences) {
    /** Set when editing a published story instead of writing a new one. */
    var editingID: Int? by mutableStateOf(null)
        private set
    var draftID: String? by mutableStateOf(null)
        private set
    var title by mutableStateOf("")
        private set
    var body by mutableStateOf("")
        private set
    var tags by mutableStateOf(listOf<String>())
        private set
    var kidFriendly by mutableStateOf(false)
        private set

    /** The language the story is written in. Null until picked, which means the app language. */
    var language: Language? by mutableStateOf(null)
        private set

    /** "Only me" in the share sheet: saved to the account but not shown to anyone else. */
    var isPrivate by mutableStateOf(false)
        private set
    var drafts by mutableStateOf(listOf<StoryDraft>())
        private set

    /** The "How blanks work" tip under the story field, folded to one line so the field gets more room. */
    var hintCollapsed by mutableStateOf(false)
        private set

    /** True while several fields change at once, so a half-made change isn't saved. */
    private var batching = false

    @Serializable
    private data class Saved(
        val drafts: List<StoryDraft> = emptyList(),
        val draftID: String? = null,
        val title: String = "",
        val body: String = "",
        val editingID: Int? = null,
        val tags: List<String> = emptyList(),
        val kidFriendly: Boolean = false,
        val language: String? = null,
        val hintCollapsed: Boolean = false,
        val isPrivate: Boolean = false,
    )

    init {
        prefs.getString(KEY, null)?.let { raw ->
            runCatching { json.decodeFromString<Saved>(raw) }.getOrNull()?.let { saved ->
                batch {
                    drafts = saved.drafts
                    draftID = saved.draftID
                    title = saved.title
                    body = saved.body
                    editingID = saved.editingID
                    tags = saved.tags
                    kidFriendly = saved.kidFriendly
                    language = Language.of(saved.language)
                    hintCollapsed = saved.hintCollapsed
                    isPrivate = saved.isPrivate
                }
            }
        }
    }

    val isEditingPublished: Boolean get() = editingID != null

    // MARK: - Changes

    fun updateHintCollapsed(value: Boolean) { hintCollapsed = value; save() }
    fun updateTitle(value: String) { title = value; changedText() }
    fun updateBody(value: String) { body = value; changedText() }
    fun updateTags(value: List<String>) { tags = value; save() }
    fun updateKidFriendly(value: Boolean) { kidFriendly = value; save() }
    fun updateLanguage(value: Language?) { language = value; save() }
    fun updatePrivate(value: Boolean) { isPrivate = value; save() }

    fun newStory() = batch {
        editingID = null
        draftID = null
        title = ""
        body = ""
        tags = emptyList()
        kidFriendly = false
        language = null
        isPrivate = false
    }

    fun openDraft(id: String) {
        val draft = drafts.firstOrNull { it.id == id } ?: return
        batch {
            editingID = null
            draftID = draft.id
            title = draft.title
            body = draft.body
            tags = emptyList()
            kidFriendly = false
            language = null
            isPrivate = false
        }
    }

    fun deleteDraft(id: String) = batch {
        drafts = drafts.filter { it.id != id }
        if (draftID == id) {
            draftID = null
            title = ""
            body = ""
        }
    }

    /** Opens a published story for editing. Editing a published story doesn't make a draft. */
    fun editPublished(id: Int, title: String, body: String, tags: List<String>, kidFriendly: Boolean, language: Language, isPrivate: Boolean) = batch {
        editingID = id
        draftID = null
        this.title = title
        this.body = body
        this.tags = tags
        this.kidFriendly = kidFriendly
        this.language = language
        this.isPrivate = isPrivate
    }

    /** Opens a story the AI wrote as a new draft, to change it and publish it to Community. */
    fun openGenerated(title: String, body: String, kidFriendly: Boolean, language: Language?) {
        newStory()
        updateTitle(title)
        updateBody(body)
        updateKidFriendly(kidFriendly)
        updateLanguage(language)
    }

    /** Removes the current draft after publishing and starts over. */
    fun clearAfterPublish() = batch {
        val current = draftID
        drafts = drafts.filter { it.id != current }
        editingID = null
        draftID = null
        title = ""
        body = ""
        tags = emptyList()
        kidFriendly = false
        language = null
        isPrivate = false
    }

    /** The language the story is written in, or the app language when none was picked. */
    fun languageOr(settings: LanguageSettings): Language = language ?: settings.language

    // MARK: - Saving

    private fun batch(change: () -> Unit) {
        batching = true
        change()
        batching = false
        save()
    }

    private fun changedText() {
        if (batching) return
        saveIntoDraft()
        save()
    }

    /** Saves the current text into its draft, creating one on the first keystroke. */
    private fun saveIntoDraft() {
        if (editingID != null) return
        if (title.isBlank() && body.isBlank()) return
        val id = draftID ?: newID()
        val draft = StoryDraft(id, title, body, System.currentTimeMillis())
        drafts = listOf(draft) + drafts.filter { it.id != id }
        draftID = id
    }

    private fun save() {
        if (batching) return
        val saved = Saved(drafts, draftID, title, body, editingID, tags, kidFriendly, language?.code, hintCollapsed, isPrivate)
        prefs.edit { putString(KEY, json.encodeToString(Saved.serializer(), saved)) }
    }

    companion object {
        private const val KEY = "fun-libs-editor"

        /** A short unique id: the time in base 36 and four random characters, like the iOS app. */
        fun newID(): String {
            val time = System.currentTimeMillis().toString(36)
            val alphabet = "abcdefghijklmnopqrstuvwxyz0123456789"
            return time + (0 until 4).map { alphabet.random() }.joinToString("")
        }
    }
}

val LocalEditor = staticCompositionLocalOf<EditorStore> { error("No EditorStore") }
val LocalLanguages = staticCompositionLocalOf<LanguageSettings> { error("No LanguageSettings") }
