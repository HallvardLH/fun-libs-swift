import Foundation
import Observation
import Supabase

/// How long an AI story is. Labels and hints are in the strings (`ai.lengths`).
nonisolated enum StoryLength: String, Codable, CaseIterable, Hashable, Sendable {
	case short, medium, long
}

/// What the AI is asked to write.
nonisolated struct AIRequest: Codable, Hashable, Sendable {
	var idea: String
	var kidFriendly: Bool
	var length: StoryLength
	/// The language to write in. Stories saved before languages existed leave it out, and they're English.
	var language: Language?
}

/// A story the AI wrote, kept on this device.
nonisolated struct AIStory: Codable, Identifiable, Hashable, Sendable {
	let id: String
	var title: String
	/// Story text in the editor's "(Adjective)" syntax.
	var text: String
	var createdAt: Date
	var idea: String
	var kidFriendly: Bool
	var length: StoryLength
	var language: Language?

	var request: AIRequest { AIRequest(idea: idea, kidFriendly: kidFriendly, length: length, language: language) }
}

/// The signed-in user's plan and how many AI stories they have left this month.
nonisolated struct AIStatus: Hashable, Sendable {
	var plus: Bool
	var limit: Int
	var left: Int
}

nonisolated struct GeneratedLib: Sendable {
	var title: String
	var text: String
	/// Generations left after this one.
	var left: Int
	var plus: Bool
}

/// An error with a message for the user; `left` is set when the server reported the remaining count.
nonisolated struct GenerateError: LocalizedError, Sendable {
	let message: String
	var left: Int?
	var errorDescription: String? { message }
}

/// AI story generation through the `generate-lib` edge function, like the Expo app's `src/lib/ai.ts`.
enum AIService {
	static let maxIdeaLength = 300
	/// AI stories a free account and a Plus subscriber get each month. Keep in sync with the edge function.
	static let freeLimit = 2
	static let plusLimit = 100

	/// Writes a story. The function's errors and refusals come back in the request's language.
	static func generate(_ request: AIRequest, appLanguage: Language, strings: Strings) async throws -> GeneratedLib {
		let body: [String: AnyJSON] = [
			"idea": .string(request.idea),
			"kidFriendly": .bool(request.kidFriendly),
			"length": .string(request.length.rawValue),
			"language": .string((request.language ?? appLanguage).rawValue),
		]
		let result = try await call(method: "POST", body: body, strings: strings)
		return GeneratedLib(
			title: result["title"]?.stringValue ?? "",
			text: result["text"]?.stringValue ?? "",
			left: number(result["left"]) ?? 0,
			plus: result["plus"]?.boolValue ?? false
		)
	}

	/// The signed-in user's plan and how many AI stories they have left.
	static func status(language: Language, strings: Strings) async throws -> AIStatus {
		let result = try await call(method: "GET", query: "?language=\(language.rawValue)", strings: strings)
		return AIStatus(
			plus: result["plus"]?.boolValue ?? false,
			limit: number(result["limit"]) ?? 0,
			left: number(result["left"]) ?? 0
		)
	}

	/// A generated story as a playable lib. It isn't published, so it gets a fresh negative id.
	static func lib(title: String, text: String, kidFriendly: Bool, language: Language?) -> Lib {
		let parsed = LibEngine.parse(text)
		return Lib(
			id: -Int.random(in: 1...Int(Int32.max)),
			title: title,
			parsedText: parsed.parsedText,
			prompts: parsed.prompts,
			kidFriendly: kidFriendly,
			isAI: true,
			languageCode: (language ?? .en).rawValue
		)
	}

	static func lib(_ story: AIStory) -> Lib {
		lib(title: story.title, text: story.text, kidFriendly: story.kidFriendly, language: story.language)
	}

	private static func call(method: String, query: String = "", body: [String: AnyJSON]? = nil, strings: Strings) async throws -> [String: AnyJSON] {
		guard (try? await supabase.auth.session) != nil else { throw GenerateError(message: strings.ai.signInFirst) }
		do {
			return try await API.function("generate-lib", method: method, query: query, body: body)
		} catch let error as API.FunctionError {
			throw GenerateError(message: error.message ?? strings.ai.couldntWriteStatus(error.status), left: number(error.body["left"]))
		} catch {
			throw GenerateError(message: strings.ai.checkConnection)
		}
	}

	private static func number(_ value: AnyJSON?) -> Int? {
		guard let value else { return nil }
		if let int = value.intValue { return int }
		if let double = value.doubleValue { return Int(double) }
		return nil
	}
}

/// AI stories kept on this device and the plan status, like the AI part of the Expo app's `src/lib/stores.ts`.
/// Shared by the AI tab and the editor's "Write with AI" sheet.
@Observable
final class AIStore {
	static let shared = AIStore()

	private static let maxStories = 10
	private static let key = "fun-libs-ai"

	private(set) var stories: [AIStory] = []
	/// The request behind the story being played, for "Make another about this".
	private(set) var last: AIRequest?

	/// The plan status for the signed-in user. Nil until loaded.
	private(set) var status: AIStatus?
	private(set) var statusLoading = false
	private var statusUser: String?
	private var statusLoadedAt: Date?

	nonisolated private struct Saved: Codable {
		var stories: [AIStory]
		var last: AIRequest?
	}

	init() {
		if let data = UserDefaults.standard.data(forKey: Self.key),
		   let saved = try? JSONDecoder().decode(Saved.self, from: data) {
			stories = saved.stories
			last = saved.last
		}
	}

	@discardableResult
	func add(_ request: AIRequest, title: String, text: String) -> AIStory {
		let story = AIStory(id: EditorStore.newID(), title: title, text: text, createdAt: .now, idea: request.idea, kidFriendly: request.kidFriendly, length: request.length, language: request.language)
		stories = Array(([story] + stories).prefix(Self.maxStories))
		last = request
		save()
		return story
	}

	func setLast(_ request: AIRequest) {
		last = request
		save()
	}

	// MARK: - Status

	/// Loads the plan status for a signed-in (non-guest) user, at most once a minute unless forced.
	func loadStatus(userID: String?, isGuest: Bool, language: Language, strings: Strings, force: Bool = false) async {
		guard let userID, !isGuest else {
			status = nil
			statusUser = nil
			return
		}
		if !force, statusUser == userID, let at = statusLoadedAt, Date.now.timeIntervalSince(at) < 60, status != nil { return }
		if statusUser != userID { status = nil }
		statusUser = userID
		statusLoading = status == nil
		defer { statusLoading = false }
		if let loaded = try? await AIService.status(language: language, strings: strings) {
			status = loaded
			statusLoadedAt = .now
		}
	}

	/// After a story was written, the function says how many are left.
	func updateStatus(after lib: GeneratedLib) {
		status = AIStatus(plus: lib.plus, limit: status?.limit ?? 0, left: lib.left)
		statusLoadedAt = .now
	}

	private func save() {
		if let data = try? JSONEncoder().encode(Saved(stories: stories, last: last)) {
			UserDefaults.standard.set(data, forKey: Self.key)
		}
	}
}
