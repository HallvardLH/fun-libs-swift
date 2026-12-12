package app.funlibs.services

import app.funlibs.core.Language
import app.funlibs.models.Lib
import app.funlibs.models.PackID
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.intOrNull

// Like the iOS API+Browse.swift and API+Game.swift.

/**
 * Cached lookups for the Play tab: data that changes slowly and is asked for by many views at once
 * (pack promos, chips, the language note), kept for as long as the Expo app's queries stay fresh.
 */
object BrowseCache {
    private val cache = HashMap<String, Pair<Long, Any>>()

    @Suppress("UNCHECKED_CAST")
    private suspend fun <T : Any> cached(key: String, ttlSeconds: Long, load: suspend () -> T): T {
        cache[key]?.let { (at, value) -> if (System.currentTimeMillis() - at < ttlSeconds * 1000) return value as T }
        val value = load()
        cache[key] = System.currentTimeMillis() to value
        return value
    }

    private fun languageKey(languages: List<Language>) = languages.map { it.code }.sorted().joinToString(",")

    /** Stories per pack in the given languages, kept for an hour. */
    suspend fun packCounts(languages: List<Language>): Map<PackID, Int> =
        cached("packCounts|${languageKey(languages)}", 3600) { API.packCounts(languages) }

    /** The first page of a pack's stories, kept for ten minutes (for the pack promos in feeds). */
    suspend fun packFirstPage(pack: PackID, languages: List<Language>): List<Lib> =
        cached("packLibs|${pack.name}|${languageKey(languages)}", 600) { API.packLibs(pack, 0, languages) }

    /** Tags some visible story has, kept for ten minutes. */
    suspend fun usedTags(): List<String> = cached("usedTags", 600) { API.usedTags() }

    /** Visible stories per language, kept for ten minutes. */
    suspend fun languageCounts(): List<API.LanguageCount> = cached("languageCounts", 600) { API.languageCounts() }

    /** Forgets the cached lookups, for pull to refresh. */
    fun clear() = cache.clear()
}

/** The signed-in user's plan and how many AI stories they have left (the Expo app's `AiStatus`). */
data class GameAIStatus(val plus: Boolean, val limit: Int, val left: Int)

/** AI stories a free account gets each month (`FREE_AI_LIMIT`). */
const val gameFreeAILimit = 2

/** `fetchAiStatus` from the Expo app's `src/lib/ai.ts`: a GET to the `generate-lib` edge function. */
suspend fun API.gameAIStatus(language: Language): GameAIStatus {
    val body = function("generate-lib", method = "GET", query = "?language=${language.code}")
    fun int(key: String): Int? = (body[key] as? JsonPrimitive)?.let { it.intOrNull ?: it.doubleOrNull?.toInt() ?: it.content.toIntOrNull() }
    return GameAIStatus(
        plus = (body["plus"] as? JsonPrimitive)?.booleanOrNull ?: false,
        limit = int("limit") ?: gameFreeAILimit,
        left = int("left") ?: 0,
    )
}
