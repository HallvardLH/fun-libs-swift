import Foundation

/// Read-only calls to the same Supabase backend the Expo app uses, straight over PostgREST.
/// Sign-in and writes will move to the supabase-swift package when auth is added.
enum SupabaseAPI {
	// Public configuration, the same as the Expo app's `src/lib/config.ts`. The anon key is meant to ship in apps;
	// row-level security in Supabase decides what it can do.
	static let baseURL = URL(string: "https://eslrohuhvzvuxvueuziv.supabase.co")!
	static let anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVzbHJvaHVodnp2dXh2dWV1eml2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTc0MDE1OTksImV4cCI6MjAzMjk3NzU5OX0.rD-nyc4tAUlQV6BS9RNaeJkCds1IM1kY7qNoLty3dvA"
	/// The official "Fun Libs" account; its stories make up the Fun Libs tab.
	static let funLibsAccountID = "d27f2d6b-f5ab-454d-9382-e606556dd67d"
	static let pageSize = 20

	enum Feed: Hashable {
		case official
		case community
		case search(String)
	}

	private static let feedColumns = "id,author,title,parsed_text,parsed_prompts,plays,like_count,author_username,language_code"

	static func feed(_ feed: Feed, page: Int, language: String = "en") async throws -> [Lib] {
		var query: [URLQueryItem] = [
			URLQueryItem(name: "select", value: feedColumns),
			URLQueryItem(name: "language_code", value: "in.(\(language))"),
			URLQueryItem(name: "order", value: "trending_score.desc,id.desc"),
			URLQueryItem(name: "limit", value: String(pageSize)),
			URLQueryItem(name: "offset", value: String(page * pageSize)),
		]
		switch feed {
		case .official:
			query.append(URLQueryItem(name: "author", value: "eq.\(funLibsAccountID)"))
		case .community:
			query.append(URLQueryItem(name: "author", value: "neq.\(funLibsAccountID)"))
		case .search(let text):
			// Same as the Expo app: title or author name contains the text. PostgREST takes * as the wildcard in URLs.
			let s = text.trimmingCharacters(in: .whitespaces).replacing(/[%_,()*.:"\\]/, with: " ")
			if !s.isEmpty {
				query.append(URLQueryItem(name: "or", value: "(title.ilike.*\(s)*,author_username.ilike.*\(s)*)"))
			}
		}
		return try await get("rest/v1/libs_feed", query: query)
	}

	/// Counts a play, like the Expo app does when a story is opened. Failures are ignored.
	static func recordPlay(_ id: Int) async {
		var post = request(for: baseURL.appending(path: "rest/v1/rpc/record_play"))
		post.httpMethod = "POST"
		post.setValue("application/json", forHTTPHeaderField: "Content-Type")
		post.httpBody = try? JSONEncoder().encode(["p_id": id])
		_ = try? await URLSession.shared.data(for: post)
	}

	// MARK: - Plumbing

	private static func request(for url: URL) -> URLRequest {
		var request = URLRequest(url: url)
		request.setValue(anonKey, forHTTPHeaderField: "apikey")
		request.setValue("Bearer \(anonKey)", forHTTPHeaderField: "Authorization")
		// Lets the database show this app stories in every language, as it does for the Expo app (v5).
		request.setValue("5", forHTTPHeaderField: "x-fun-libs-client")
		return request
	}

	private static func get<T: Decodable>(_ path: String, query: [URLQueryItem]) async throws -> T {
		var components = URLComponents(url: baseURL.appending(path: path), resolvingAgainstBaseURL: false)!
		components.queryItems = query
		let (data, response) = try await URLSession.shared.data(for: request(for: components.url!))
		guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
			throw APIError.badStatus((response as? HTTPURLResponse)?.statusCode ?? 0, String(decoding: data, as: UTF8.self))
		}
		return try JSONDecoder().decode(T.self, from: data)
	}

	enum APIError: LocalizedError {
		case badStatus(Int, String)
		var errorDescription: String? {
			switch self {
			case .badStatus(let code, let body): "Server error \(code): \(body.prefix(200))"
			}
		}
	}
}
