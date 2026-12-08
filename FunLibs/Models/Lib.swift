import Foundation

/// One word the player fills in, and the places in `parsedText` where the answer goes.
/// A prompt ending in a number, like "Name 1", is reused everywhere it appears.
nonisolated struct Prompt: Hashable, Sendable {
	let label: String
	let positions: [Int]
}

/// A story, as stored in Supabase (`libs_feed`).
/// `parsedText` alternates text, blank, text, blank…: odd indices are the blanks.
nonisolated struct Lib: Identifiable, Hashable, Sendable, Decodable {
	let id: Int
	let author: String
	let title: String
	let parsedText: [String]
	let prompts: [Prompt]
	let plays: Int
	let likeCount: Int
	let authorUsername: String?
	let languageCode: String?

	var wordCount: Int { prompts.count }

	private enum CodingKeys: String, CodingKey {
		case id, author, title, plays
		case parsedText = "parsed_text"
		case parsedPrompts = "parsed_prompts"
		case likeCount = "like_count"
		case authorUsername = "author_username"
		case languageCode = "language_code"
	}

	init(from decoder: any Decoder) throws {
		let c = try decoder.container(keyedBy: CodingKeys.self)
		id = try c.decode(Int.self, forKey: .id)
		author = try c.decode(String.self, forKey: .author)
		title = try c.decode(String.self, forKey: .title)
		parsedText = try c.decode([String].self, forKey: .parsedText)
		// Stored as [{"Adjective": [1]}, {"Name 1": [3, 7]}…], one single-key object per prompt, in play order.
		let raw = try c.decode([[String: [Int]]].self, forKey: .parsedPrompts)
		prompts = raw.compactMap { entry in entry.first.map { Prompt(label: $0.key, positions: $0.value) } }
		plays = try c.decodeIfPresent(Int.self, forKey: .plays) ?? 0
		likeCount = try c.decodeIfPresent(Int.self, forKey: .likeCount) ?? 0
		authorUsername = try c.decodeIfPresent(String.self, forKey: .authorUsername)
		languageCode = try c.decodeIfPresent(String.self, forKey: .languageCode)
	}

	init(id: Int, author: String, title: String, parsedText: [String], prompts: [Prompt], plays: Int = 0, likeCount: Int = 0, authorUsername: String? = nil, languageCode: String? = "en") {
		self.id = id
		self.author = author
		self.title = title
		self.parsedText = parsedText
		self.prompts = prompts
		self.plays = plays
		self.likeCount = likeCount
		self.authorUsername = authorUsername
		self.languageCode = languageCode
	}
}

extension Lib {
	/// A short story for SwiftUI previews.
	static let sample = Lib(
		id: 0,
		author: "",
		title: "A Day at the Zoo",
		parsedText: ["Today ", "", " and I went to the zoo. We saw a ", "", " ", "", " eating ", "", ". Then ", "", " fell into the pond!"],
		prompts: [
			Prompt(label: "Name 1", positions: [1, 9]),
			Prompt(label: "Adjective", positions: [3]),
			Prompt(label: "Animal", positions: [5]),
			Prompt(label: "Plural noun", positions: [7]),
		],
		plays: 1234,
		likeCount: 56,
		authorUsername: "Fun Libs"
	)
}
