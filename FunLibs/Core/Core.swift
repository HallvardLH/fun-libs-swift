import Foundation
import JavaScriptCore

/// Runs `FunLibsCore.js`: the Expo app's game rules (`src/game`) and UI strings (`src/i18n`), bundled by
/// `tools/core/build.mjs`. One source of truth for the word rules and translations of all 24 languages.
final class Core {
	static let shared = Core()

	private let context: JSContext
	private let api: JSValue
	/// Strings without arguments never change, so each is looked up once per language.
	private var stringCache: [String: String] = [:]

	private init() {
		context = JSContext()!
		context.name = "FunLibsCore"
		context.exceptionHandler = { _, exception in
			print("FunLibsCore error:", exception?.toString() ?? "unknown")
		}
		if let url = Bundle.main.url(forResource: "FunLibsCore", withExtension: "js"),
		   let script = try? String(contentsOf: url, encoding: .utf8) {
			context.evaluateScript(script, withSourceURL: url)
		} else {
			assertionFailure("FunLibsCore.js is missing from the app bundle")
		}
		api = context.objectForKeyedSubscript("FunLibsCore")
	}

	/// Calls `FunLibsCore.<name>(…)`, or `FunLibsCore.game.<name>(…)` for a path like "game.storySegments".
	@discardableResult
	func call(_ path: String, _ args: [Any] = []) -> JSValue? {
		var target: JSValue = api
		let parts = path.split(separator: ".").map(String.init)
		for part in parts.dropLast() {
			target = target.objectForKeyedSubscript(part)
		}
		guard let name = parts.last else { return nil }
		return target.invokeMethod(name, withArguments: args)
	}

	func string(_ language: String, _ path: String, _ args: [Any]) -> String {
		if args.isEmpty, let cached = stringCache["\(language)|\(path)"] { return cached }
		let value = call("t", [language, path, args])?.toString() ?? path
		if args.isEmpty { stringCache["\(language)|\(path)"] = value }
		return value
	}

	func value(_ language: String, _ path: String) -> Any? {
		guard let v = call("value", [language, path]), !v.isNull, !v.isUndefined else { return nil }
		return v.toObject()
	}

	func keys(_ language: String, _ path: String) -> [String] {
		call("keys", [language, path])?.toArray() as? [String] ?? []
	}

	/// Loads the script ahead of the first screen that needs it.
	func warmUp() {
		_ = string("en", "common.back", [])
	}
}

/// The UI strings in one language, like the Expo app's `useStrings()`. The typed accessors
/// (`str.common.back`, `str.game.wordOf(1, 5)`) are generated into `Strings.generated.swift`.
nonisolated struct Strings: Sendable, Equatable {
	let language: String

	/// The generated groups (`str.common`, `str.game`…) are built from this.
	var core: Strings { self }

	@MainActor func t(_ path: String, _ args: [Any] = []) -> String {
		Core.shared.string(language, path, args)
	}

	/// A list returned by a string function, like `plus.cardBullets(limit)`.
	@MainActor func tlist(_ path: String, _ args: [Any] = []) -> [String] {
		Core.shared.call("tl", [language, path, args])?.toArray() as? [String] ?? []
	}

	/// A list of objects returned by a string function, like `plus.benefits(limit, free)`.
	@MainActor func tdicts(_ path: String, _ args: [Any] = []) -> [[String: String]] {
		Core.shared.call("td", [language, path, args])?.toArray() as? [[String: String]] ?? []
	}

	@MainActor func list(_ path: String) -> [String] {
		Core.shared.value(language, path) as? [String] ?? []
	}

	/// A string found by a path built at run time, like "packs.list.christmas.title" or "tags.Funny".
	@MainActor func dynamic(_ path: String, _ args: [Any] = []) -> String {
		t(path, args)
	}

	@MainActor func keys(_ path: String) -> [String] {
		Core.shared.keys(language, path)
	}
}
