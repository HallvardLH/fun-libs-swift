import Foundation
import Observation
import SwiftUI

/// Languages the app is translated into, and the only ones stories can be written in.
/// Matches the Expo app's `Language` type and the database's `language_code` values.
nonisolated enum Language: String, CaseIterable, Codable, Identifiable, Sendable {
	case en, nb, es, de, pt, fr, sv, da, it, nl, hi, zh, ja, id, ko, vi, tr, bn, ru, pl, uk, th, ta, ms

	var id: String { rawValue }

	/// The language's own name for itself.
	var name: String {
		switch self {
		case .en: "English"
		case .nb: "Norsk"
		case .es: "Español"
		case .de: "Deutsch"
		case .pt: "Português"
		case .fr: "Français"
		case .sv: "Svenska"
		case .da: "Dansk"
		case .it: "Italiano"
		case .nl: "Nederlands"
		case .hi: "हिंदी"
		case .zh: "中文"
		case .ja: "日本語"
		case .id: "Bahasa Indonesia"
		case .ko: "한국어"
		case .vi: "Tiếng Việt"
		case .tr: "Türkçe"
		case .bn: "বাংলা"
		case .ru: "Русский"
		case .pl: "Polski"
		case .uk: "Українська"
		case .th: "ไทย"
		case .ta: "தமிழ்"
		case .ms: "Bahasa Melayu"
		}
	}

	/// The device's preferred app language: the first of its languages the app has, else English.
	/// Nynorsk and plain "no" get Bokmål, and the old "in" code gets Indonesian, like the Expo app.
	static var device: Language {
		for identifier in Locale.preferredLanguages {
			let code = Locale(identifier: identifier).language.languageCode?.identifier.lowercased() ?? ""
			switch code {
			case "nb", "nn", "no": return .nb
			case "in": return .id
			default: if let language = Language(rawValue: code) { return language }
			}
		}
		return .en
	}
}

/// The app language and the story languages shown in feeds, saved between launches.
@Observable
final class LanguageSettings {
	private static let overrideKey = "language.override"
	private static let storyKey = "language.stories"

	/// Language picked in the app. Nil follows the device.
	var appLanguagePick: Language? {
		didSet {
			UserDefaults.standard.set(appLanguagePick?.rawValue, forKey: Self.overrideKey)
			// A new app language resets the story languages to just that language.
			if appLanguagePick != oldValue { storyLanguagesPick = nil }
		}
	}

	/// Story languages picked in the filters. Nil shows stories in the app language.
	var storyLanguagesPick: [Language]? {
		didSet {
			UserDefaults.standard.set(storyLanguagesPick?.map(\.rawValue), forKey: Self.storyKey)
		}
	}

	init() {
		appLanguagePick = UserDefaults.standard.string(forKey: Self.overrideKey).flatMap(Language.init(rawValue:))
		storyLanguagesPick = (UserDefaults.standard.stringArray(forKey: Self.storyKey))?.compactMap(Language.init(rawValue:))
	}

	/// The language the app is shown in.
	var language: Language { appLanguagePick ?? .device }

	/// Story languages shown in feeds.
	var storyLanguages: [Language] {
		if let pick = storyLanguagesPick, !pick.isEmpty { return pick }
		return [language]
	}

	var strings: Strings { Strings(language: language.rawValue) }
}

extension EnvironmentValues {
	/// The UI strings in the app language: `@Environment(\.str) private var str`.
	@Entry var str = Strings(language: "en")
}
