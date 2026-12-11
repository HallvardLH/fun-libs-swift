import Foundation

/// One word the player fills in, and the places in `parsedText` where the answer goes.
/// A prompt ending in a number, like "Name 1", is reused everywhere it appears.
nonisolated struct Prompt: Hashable, Sendable {
	let label: String
	let positions: [Int]
}

/// Story packs, in the order the store lists them. Titles and descriptions are in the strings (`packs.list`).
nonisolated enum PackID: String, CaseIterable, Codable, Hashable, Sendable, Identifiable {
	case christmas, halloween, thanksgiving, newyear, easter, romance, summer, historic, birthday, weddings, fairytales, scifi, animals, sports

	var id: String { rawValue }
}

/// A story, as shown in feeds: from the `libs_feed` view, or `libs_packs` for pack stories.
/// `parsedText` alternates text, blank, text, blank…: odd indices are the blanks.
nonisolated struct Lib: Identifiable, Hashable, Sendable, Codable {
	let id: Int
	var author: String
	var title: String
	var parsedText: [String]
	var prompts: [Prompt]
	var createdAt: String?
	var plays: Int
	var tags: [String]
	var kidFriendly: Bool
	var likeCount: Int
	var authorUsername: String?
	var authorAvatar: String?
	var authorAvatarURL: String?
	/// The author has Fun Libs Plus.
	var authorPlus: Bool
	/// "low_quality" or "moderator" when the story is hidden from everyone but its author.
	var hiddenReason: String?
	/// True when the author keeps the story to themself ("Only me"). Nil when it wasn't asked for, or the
	/// server doesn't have the column yet (see `docs/private-stories.md`): treat nil as public.
	var isPrivate: Bool?
	/// Set for stories from a story pack.
	var pack: PackID?
	/// Set for an unsaved story the AI just wrote.
	var isAI: Bool = false
	/// The language the story is written in.
	var languageCode: String?

	var wordCount: Int { prompts.count }
	var language: String { languageCode ?? "en" }

	enum CodingKeys: String, CodingKey {
		case id, author, title, plays, tags, pack
		case parsedText = "parsed_text"
		case parsedPrompts = "parsed_prompts"
		case createdAt = "created_at"
		case kidFriendly = "kid_friendly"
		case likeCount = "like_count"
		case authorUsername = "author_username"
		case authorAvatar = "author_avatar"
		case authorAvatarURL = "author_avatar_url"
		case authorPlus = "author_plus"
		case hiddenReason = "hidden_reason"
		case isPrivate = "is_private"
		case languageCode = "language_code"
	}

	init(from decoder: any Decoder) throws {
		let c = try decoder.container(keyedBy: CodingKeys.self)
		id = try c.decode(Int.self, forKey: .id)
		author = try c.decodeIfPresent(String.self, forKey: .author) ?? ""
		title = try c.decodeIfPresent(String.self, forKey: .title) ?? ""
		parsedText = try c.decodeIfPresent([String].self, forKey: .parsedText) ?? []
		// Stored as [{"Adjective": [1]}, {"Name 1": [3, 7]}…], one single-key object per prompt, in play order.
		let raw = try c.decodeIfPresent([[String: [Int]]].self, forKey: .parsedPrompts) ?? []
		prompts = raw.compactMap { entry in entry.first.map { Prompt(label: $0.key, positions: $0.value) } }
		createdAt = try c.decodeIfPresent(String.self, forKey: .createdAt)
		plays = try c.decodeIfPresent(Int.self, forKey: .plays) ?? 0
		tags = try c.decodeIfPresent([String].self, forKey: .tags) ?? []
		kidFriendly = try c.decodeIfPresent(Bool.self, forKey: .kidFriendly) ?? false
		likeCount = try c.decodeIfPresent(Int.self, forKey: .likeCount) ?? 0
		authorUsername = try c.decodeIfPresent(String.self, forKey: .authorUsername)
		authorAvatar = try c.decodeIfPresent(String.self, forKey: .authorAvatar)
		authorAvatarURL = try c.decodeIfPresent(String.self, forKey: .authorAvatarURL)
		authorPlus = try c.decodeIfPresent(Bool.self, forKey: .authorPlus) ?? false
		hiddenReason = try c.decodeIfPresent(String.self, forKey: .hiddenReason)
		isPrivate = try c.decodeIfPresent(Bool.self, forKey: .isPrivate)
		pack = try c.decodeIfPresent(String.self, forKey: .pack).flatMap(PackID.init(rawValue:))
		languageCode = try c.decodeIfPresent(String.self, forKey: .languageCode)
		// Pack stories come without author details; they're all by Fun Libs.
		if pack != nil, authorUsername == nil { authorUsername = "Fun Libs" }
	}

	func encode(to encoder: any Encoder) throws {
		var c = encoder.container(keyedBy: CodingKeys.self)
		try c.encode(id, forKey: .id)
		try c.encode(author, forKey: .author)
		try c.encode(title, forKey: .title)
		try c.encode(parsedText, forKey: .parsedText)
		try c.encode(prompts.map { [$0.label: $0.positions] }, forKey: .parsedPrompts)
		try c.encodeIfPresent(createdAt, forKey: .createdAt)
		try c.encode(plays, forKey: .plays)
		try c.encode(tags, forKey: .tags)
		try c.encode(kidFriendly, forKey: .kidFriendly)
		try c.encode(likeCount, forKey: .likeCount)
		try c.encodeIfPresent(authorUsername, forKey: .authorUsername)
		try c.encodeIfPresent(authorAvatar, forKey: .authorAvatar)
		try c.encodeIfPresent(authorAvatarURL, forKey: .authorAvatarURL)
		try c.encode(authorPlus, forKey: .authorPlus)
		try c.encodeIfPresent(hiddenReason, forKey: .hiddenReason)
		try c.encodeIfPresent(isPrivate, forKey: .isPrivate)
		try c.encodeIfPresent(pack?.rawValue, forKey: .pack)
		try c.encodeIfPresent(languageCode, forKey: .languageCode)
	}

	init(id: Int, author: String = "", title: String, parsedText: [String], prompts: [Prompt], plays: Int = 0, tags: [String] = [], kidFriendly: Bool = false, likeCount: Int = 0, authorUsername: String? = nil, pack: PackID? = nil, isAI: Bool = false, languageCode: String? = "en") {
		self.id = id
		self.author = author
		self.title = title
		self.parsedText = parsedText
		self.prompts = prompts
		self.plays = plays
		self.tags = tags
		self.kidFriendly = kidFriendly
		self.likeCount = likeCount
		self.authorUsername = authorUsername
		self.authorPlus = false
		self.pack = pack
		self.isAI = isAI
		self.languageCode = languageCode
	}
}

extension Lib {
	/// A short story for SwiftUI previews.
	static let sample = Lib(
		id: 0,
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

/// A user's public profile.
nonisolated struct Profile: Identifiable, Hashable, Sendable, Codable {
	let id: String
	var username: String?
	var avatarURL: String?
	/// "color:symbol". Nil for accounts that haven't picked one yet.
	var avatar: String?
	var isPlus: Bool?

	enum CodingKeys: String, CodingKey {
		case id, username, avatar
		case avatarURL = "avatar_url"
		case isPlus = "is_plus"
	}
}

nonisolated struct ProfileStats: Hashable, Sendable {
	var libs = 0
	var plays = 0
	var likes = 0
	var followers = 0
	var following = 0
}

/// A finished story someone published, from the `plays_feed` view.
nonisolated struct PlayItem: Identifiable, Hashable, Sendable, Decodable {
	let id: Int
	let libID: Int
	let userID: String
	let inputs: [String]
	let createdAt: String?
	let title: String
	let libAuthor: String?
	let playerUsername: String?
	let playerAvatar: String?
	let playerAvatarURL: String?
	var likeCount: Int
	let parsedText: [String]
	let prompts: [Prompt]
	let languageCode: String?

	/// The story it was played from, for rendering with the story's language rules.
	var lib: Lib {
		Lib(id: libID, author: libAuthor ?? "", title: title, parsedText: parsedText, prompts: prompts, languageCode: languageCode)
	}

	enum CodingKeys: String, CodingKey {
		case id, inputs, title
		case libID = "lib_id"
		case userID = "user_id"
		case createdAt = "created_at"
		case libAuthor = "lib_author"
		case playerUsername = "player_username"
		case playerAvatar = "player_avatar"
		case playerAvatarURL = "player_avatar_url"
		case likeCount = "like_count"
		case parsedText = "parsed_text"
		case parsedPrompts = "parsed_prompts"
		case languageCode = "language_code"
	}

	init(from decoder: any Decoder) throws {
		let c = try decoder.container(keyedBy: CodingKeys.self)
		id = try c.decode(Int.self, forKey: .id)
		libID = try c.decode(Int.self, forKey: .libID)
		userID = try c.decode(String.self, forKey: .userID)
		inputs = try c.decodeIfPresent([String].self, forKey: .inputs) ?? []
		createdAt = try c.decodeIfPresent(String.self, forKey: .createdAt)
		title = try c.decodeIfPresent(String.self, forKey: .title) ?? ""
		libAuthor = try c.decodeIfPresent(String.self, forKey: .libAuthor)
		playerUsername = try c.decodeIfPresent(String.self, forKey: .playerUsername)
		playerAvatar = try c.decodeIfPresent(String.self, forKey: .playerAvatar)
		playerAvatarURL = try c.decodeIfPresent(String.self, forKey: .playerAvatarURL)
		likeCount = try c.decodeIfPresent(Int.self, forKey: .likeCount) ?? 0
		parsedText = try c.decodeIfPresent([String].self, forKey: .parsedText) ?? []
		let raw = try c.decodeIfPresent([[String: [Int]]].self, forKey: .parsedPrompts) ?? []
		prompts = raw.compactMap { entry in entry.first.map { Prompt(label: $0.key, positions: $0.value) } }
		languageCode = try c.decodeIfPresent(String.self, forKey: .languageCode)
	}
}
