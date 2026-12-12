import Foundation

/// Cached lookups for the Play tab: data that changes slowly and is asked for by many views at once
/// (pack promos, chips, the language note), kept for as long as the Expo app's queries stay fresh.
extension API {
	private static var browseCache: [String: (at: Date, value: Any)] = [:]

	private static func cached<T>(_ key: String, ttl: TimeInterval, _ load: () async throws -> T) async throws -> T {
		if let hit = browseCache[key], Date.now.timeIntervalSince(hit.at) < ttl, let value = hit.value as? T {
			return value
		}
		let value = try await load()
		browseCache[key] = (at: .now, value: value)
		return value
	}

	private static func languageKey(_ languages: [Language]) -> String {
		languages.map(\.rawValue).sorted().joined(separator: ",")
	}

	/// Stories per pack in the given languages, kept for an hour.
	static func cachedPackCounts(languages: [Language]) async throws -> [PackID: Int] {
		try await cached("packCounts|\(languageKey(languages))", ttl: 3600) {
			try await packCounts(languages: languages)
		}
	}

	/// The first page of a pack's stories, kept for ten minutes (for the pack promos in feeds).
	static func cachedPackFirstPage(_ pack: PackID, languages: [Language]) async throws -> [Lib] {
		try await cached("packLibs|\(pack.rawValue)|\(languageKey(languages))", ttl: 600) {
			try await packLibs(pack, page: 0, languages: languages)
		}
	}

	/// Tags some visible story has, kept for ten minutes.
	static func cachedUsedTags() async throws -> [String] {
		try await cached("usedTags", ttl: 600) { try await usedTags() }
	}

	/// Visible stories per language, kept for ten minutes.
	static func cachedLanguageCounts() async throws -> [LanguageCount] {
		try await cached("languageCounts", ttl: 600) { try await languageCounts() }
	}

	/// Forgets the cached lookups, for pull to refresh.
	static func clearBrowseCache() {
		browseCache = [:]
	}
}
