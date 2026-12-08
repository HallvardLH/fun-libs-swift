import Foundation

/// A piece of a story: plain text, or a word the player filled in.
nonisolated enum StorySegment: Hashable, Sendable {
	case text(String)
	case word(String, promptIndex: Int)

	var text: String {
		switch self {
		case .text(let t), .word(let t, _): t
		}
	}
}

/// The game rules, ported from the Expo app's `src/game/lib.ts`.
/// Only the English word rules for now; other languages have their own agreement rules there.
nonisolated enum LibEngine {
	/// "Name 1" → "Name": the trailing number only marks a repeated answer.
	static func displayPrompt(_ label: String) -> String {
		label.replacing(/\s*\d+$/, with: "")
	}

	/// The story split into text and filled-in words. Unfilled blanks show the prompt label.
	static func segments(_ lib: Lib, answers: [String] = []) -> [StorySegment] {
		var segments: [StorySegment] = lib.parsedText.enumerated().map { index, text in
			guard index % 2 == 1 else { return .text(text) }
			guard let promptIndex = lib.prompts.firstIndex(where: { $0.positions.contains(index) }) else {
				return .word(text, promptIndex: -1)
			}
			let answer = promptIndex < answers.count ? answers[promptIndex].trimmingCharacters(in: .whitespaces) : ""
			return .word(answer.isEmpty ? displayPrompt(lib.prompts[promptIndex].label) : answer, promptIndex: promptIndex)
		}
		guard (lib.languageCode ?? "en") == "en" else { return segments }

		// "a (Adjective)" becomes "an awful": the article before a blank follows the word that fills it.
		for i in segments.indices.dropFirst() {
			guard case .word(let word, _) = segments[i], case .text(let before) = segments[i - 1] else { continue }
			segments[i - 1] = .text(fixArticle(before: before, word: word))
		}
		return segments
	}

	/// The finished story as plain text, for sharing.
	static func storyText(_ lib: Lib, answers: [String]) -> String {
		segments(lib, answers: answers).map(\.text).joined()
	}

	/// The opening of a story with the blanks marked, for card previews.
	static func preview(_ lib: Lib, maxSegments: Int = 9) -> [String?] {
		lib.parsedText.prefix(maxSegments).enumerated().map { $0.offset % 2 == 1 ? nil : $0.element }
	}

	// MARK: - a / an

	private static func fixArticle(before: String, word: String) -> String {
		guard let match = before.firstMatch(of: /(^|[^\p{L}])([Aa]n?)(\s+)$/) else { return before }
		let article = String(match.output.2)
		var fixed = articleFor(word)
		if article.first == "A" { fixed = fixed.prefix(1).uppercased() + fixed.dropFirst() }
		return String(before[..<match.output.2.startIndex]) + fixed + match.output.3
	}

	/// "a" or "an" before a word, from how it sounds rather than how it's spelled ("an hour", "a unicorn").
	/// A simpler stand-in for the AvsAn table the Expo app uses.
	static func articleFor(_ word: String) -> String {
		let w = word.trimmingCharacters(in: .whitespaces).lowercased()
		guard let first = w.first else { return "a" }
		let anExceptions = ["hour", "honest", "honor", "honour", "heir", "herb"]
		let aExceptions = ["uni", "use", "usu", "uti", "ure", "eu", "ewe", "one", "once", "ubi", "uk", "ufo"]
		if anExceptions.contains(where: { w.hasPrefix($0) }) { return "an" }
		if aExceptions.contains(where: { w.hasPrefix($0) }) { return "a" }
		// Letters said with a vowel sound: "an FBI agent", "an X-ray".
		if w.count == 1 || (word.first?.isUppercase == true && word.dropFirst().first?.isUppercase == true) {
			return "aefhilmnorsx".contains(first) ? "an" : "a"
		}
		if first.isNumber { return ["8", "11", "18"].contains(where: { w.hasPrefix($0) }) ? "an" : "a" }
		return "aeiou".contains(first) ? "an" : "a"
	}
}
