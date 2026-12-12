import Foundation
import Supabase

/// The signed-in user's plan and how many AI stories they have left (the Expo app's `AiStatus`).
nonisolated struct GameAIStatus: Hashable, Sendable {
	var plus: Bool
	var limit: Int
	var left: Int
}

extension API {
	/// AI stories a free account gets each month (`FREE_AI_LIMIT`).
	static let gameFreeAILimit = 2

	/// `fetchAiStatus` from the Expo app's `src/lib/ai.ts`: a GET to the `generate-lib` edge function.
	static func gameAIStatus(language: Language) async throws -> GameAIStatus {
		let body = try await function("generate-lib", method: "GET", query: "?language=\(language.rawValue)")
		return GameAIStatus(
			plus: body["plus"].map(jsonBool) ?? false,
			limit: body["limit"].map(jsonInt) ?? gameFreeAILimit,
			left: body["left"].map(jsonInt) ?? 0
		)
	}

	private static func jsonInt(_ json: AnyJSON) -> Int {
		switch json {
		case .integer(let i): i
		case .double(let d): Int(d)
		case .string(let s): Int(s) ?? 0
		default: 0
		}
	}

	private static func jsonBool(_ json: AnyJSON) -> Bool {
		if case .bool(let b) = json { return b }
		return false
	}
}
