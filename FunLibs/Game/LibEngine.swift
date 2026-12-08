import Foundation
import JavaScriptCore

/// A piece of a story: plain text, or a word the player filled in.
nonisolated enum StorySegment: Hashable, Sendable {
	case text(String)
	/// A filled-in word and the index of its prompt (-1 when the blank has no prompt).
	case word(String, promptIndex: Int)

	var text: String {
		switch self {
		case .text(let t), .word(let t, _): t
		}
	}
}

/// The game rules: the Expo app's `src/game/lib.ts`, run through `Core`. Hints, wand words and the
/// agreement in finished stories follow the story's language, not the app's.
enum LibEngine {
	/// "Name 1" → "Name": the trailing number only marks a repeated answer.
	nonisolated static func displayPrompt(_ label: String) -> String {
		label.replacing(/\s*\d+$/, with: "")
	}

	/// The story split into text and filled-in words, with each language's agreement applied
	/// ("a (Adjective)" → "an awful"). Unfilled blanks show the prompt label.
	static func segments(_ lib: Lib, answers: [String] = []) -> [StorySegment] {
		guard let array = Core.shared.call("game.storySegments", [jsLib(lib), answers])?.toArray() else { return [] }
		return array.compactMap { item in
			guard let dict = item as? [String: Any], let text = dict["text"] as? String else { return nil }
			if dict["kind"] as? String == "word" {
				return .word(text, promptIndex: (dict["promptIndex"] as? NSNumber)?.intValue ?? -1)
			}
			return .text(text)
		}
	}

	/// The finished story as plain text, for sharing.
	static func storyText(_ lib: Lib, answers: [String]) -> String {
		segments(lib, answers: answers).map(\.text).joined()
	}

	/// The opening of a story with the blanks marked (nil), for card previews.
	static func preview(_ lib: Lib, maxSegments: Int = 9) -> [String?] {
		guard let array = Core.shared.call("game.previewSegments", [jsLib(lib), maxSegments])?.toArray() else { return [] }
		return array.map { $0 as? String }
	}

	/// Help text for a prompt in the story's language, or "".
	static func describe(_ prompt: String, language: String?) -> String {
		Core.shared.call("game.getPromptDescription", [prompt, language ?? "en"])?.toString() ?? ""
	}

	/// A random wand suggestion in the story's language, or "".
	static func fill(_ prompt: String, language: String?) -> String {
		Core.shared.call("game.getPromptFill", [prompt, language ?? "en"])?.toString() ?? ""
	}

	static func hasFill(_ prompt: String, language: String?) -> Bool {
		Core.shared.call("game.hasAvailableFill", [prompt, language ?? "en"])?.toBool() ?? false
	}

	/// "In an (Adjective) forest…" → the stored text and prompts.
	static func parse(_ text: String) -> (parsedText: [String], prompts: [Prompt]) {
		guard let value = Core.shared.call("game.parseTextToLib", [text]),
		      let parsedText = value.forProperty("parsed_text")?.toArray() as? [String],
		      let rawPrompts = value.forProperty("parsed_prompts")?.toArray() else { return ([text], []) }
		return (parsedText, prompts(from: rawPrompts))
	}

	/// The editable "(Prompt)" text of a stored story.
	static func reconstruct(_ lib: Lib) -> String {
		Core.shared.call("game.reconstructLibText", [jsLib(lib)])?.toString() ?? ""
	}

	/// How many more letters of its own a story needs before it isn't hidden as low quality (0 when fine).
	static func lettersNeeded(_ lib: Lib) -> Int {
		Int(Core.shared.call("game.lettersNeeded", [jsLib(lib)])?.toInt32() ?? 0)
	}

	/// Which party player writes word `index`.
	static func playerForWord(_ index: Int, players: Int, wordsPerTurn: Int) -> Int {
		Int(Core.shared.call("game.playerForWord", [index, players, wordsPerTurn])?.toInt32() ?? 0)
	}

	// MARK: - Bridging

	/// The stored shape the game rules expect.
	static func jsLib(_ lib: Lib) -> [String: Any] {
		[
			"parsed_text": lib.parsedText,
			"parsed_prompts": lib.prompts.map { [$0.label: $0.positions] },
			"language_code": lib.languageCode ?? "en",
		]
	}

	/// `[{"Adjective": [1]}, …]` → prompts.
	nonisolated static func prompts(from raw: [Any]) -> [Prompt] {
		raw.compactMap { entry in
			guard let dict = entry as? [String: Any], let first = dict.first else { return nil }
			let label = first.key
			let ints = (first.value as? [Any])?.compactMap { ($0 as? NSNumber)?.intValue } ?? []
			return Prompt(label: label, positions: ints)
		}
	}
}
