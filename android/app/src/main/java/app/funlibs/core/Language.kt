package app.funlibs.core

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.core.app.LocaleManagerCompat
import androidx.core.content.edit

/**
 * Languages the app is translated into, and the only ones stories can be written in.
 * Matches the Swift `Language`, `core/src/i18n/index.ts` and the database's `language_code` values.
 */
enum class Language(val code: String, val nativeName: String) {
    en("en", "English"),
    nb("nb", "Norsk"),
    es("es", "Español"),
    de("de", "Deutsch"),
    pt("pt", "Português"),
    fr("fr", "Français"),
    sv("sv", "Svenska"),
    da("da", "Dansk"),
    it("it", "Italiano"),
    nl("nl", "Nederlands"),
    hi("hi", "हिंदी"),
    zh("zh", "中文"),
    ja("ja", "日本語"),
    id("id", "Bahasa Indonesia"),
    ko("ko", "한국어"),
    vi("vi", "Tiếng Việt"),
    tr("tr", "Türkçe"),
    bn("bn", "বাংলা"),
    ru("ru", "Русский"),
    pl("pl", "Polski"),
    uk("uk", "Українська"),
    th("th", "ไทย"),
    ta("ta", "தமிழ்"),
    ms("ms", "Bahasa Melayu");

    companion object {
        fun of(code: String?): Language? = entries.firstOrNull { it.code == code }

        /**
         * The device's preferred app language: the first of its languages the app has, else English.
         * Nynorsk and plain "no" get Bokmål, and the old "in" code gets Indonesian, like the iOS app.
         * Android's per-app language (system settings) comes first.
         */
        fun device(context: Context): Language {
            val app = LocaleManagerCompat.getApplicationLocales(context)
            val system = LocaleManagerCompat.getSystemLocales(context)
            for (list in listOf(app, system)) {
                for (i in 0 until list.size()) {
                    val code = list[i]?.language?.lowercase() ?: continue
                    when (code) {
                        "nb", "nn", "no" -> return nb
                        "in" -> return id
                        else -> of(code)?.let { return it }
                    }
                }
            }
            return en
        }
    }
}

/** The app language and the story languages shown in feeds, saved between launches. */
class LanguageSettings(private val context: Context) {
    private val prefs: SharedPreferences = context.getSharedPreferences("funlibs", Context.MODE_PRIVATE)

    /** Language picked in the app. Null follows the device. */
    var appLanguagePick: Language? by mutableStateOf(Language.of(prefs.getString(OVERRIDE_KEY, null)))
        private set

    /** Story languages picked in the filters. Null shows stories in the app language. */
    var storyLanguagesPick: List<Language>? by mutableStateOf(
        prefs.getString(STORY_KEY, null)?.split(",")?.mapNotNull { Language.of(it) },
    )
        private set

    /** Bumped when the device language may have changed (the activity's configuration changed). */
    private var deviceLanguage by mutableStateOf(Language.device(context))

    fun setAppLanguage(language: Language?) {
        val old = appLanguagePick
        appLanguagePick = language
        prefs.edit { putString(OVERRIDE_KEY, language?.code) }
        // A new app language resets the story languages to just that language.
        if (language != old) setStoryLanguages(null)
    }

    fun setStoryLanguages(languages: List<Language>?) {
        storyLanguagesPick = languages
        prefs.edit { putString(STORY_KEY, languages?.joinToString(",") { it.code }) }
    }

    fun refreshDevice() {
        deviceLanguage = Language.device(context)
    }

    /** The language the app is shown in. */
    val language: Language get() = appLanguagePick ?: deviceLanguage

    /** Story languages shown in feeds. */
    val storyLanguages: List<Language>
        get() = storyLanguagesPick?.takeIf { it.isNotEmpty() } ?: listOf(language)

    val strings: Strings get() = Strings(language.code)

    companion object {
        private const val OVERRIDE_KEY = "language.override"
        private const val STORY_KEY = "language.stories"
    }
}

/** The UI strings in the app language: `val str = LocalStrings.current`. */
val LocalStrings = staticCompositionLocalOf { Strings("en") }
