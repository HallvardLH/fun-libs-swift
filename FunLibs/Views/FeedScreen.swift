import SwiftUI

/// A page-by-page list of stories from one feed.
@Observable
final class FeedModel {
	let feed: SupabaseAPI.Feed
	private(set) var libs: [Lib] = []
	private(set) var isLoading = false
	private(set) var reachedEnd = false
	private(set) var error: String?
	private var page = 0

	init(feed: SupabaseAPI.Feed) {
		self.feed = feed
	}

	func reload() async {
		page = 0
		reachedEnd = false
		await load(replacing: true)
	}

	func loadMoreIfNeeded(after lib: Lib) async {
		guard lib.id == libs.last?.id, !isLoading, !reachedEnd else { return }
		await load(replacing: false)
	}

	private func load(replacing: Bool) async {
		isLoading = true
		defer { isLoading = false }
		do {
			let next = try await SupabaseAPI.feed(feed, page: page)
			libs = replacing ? next : libs + next.filter { new in !libs.contains { $0.id == new.id } }
			reachedEnd = next.count < SupabaseAPI.pageSize
			page += 1
			error = nil
		} catch is CancellationError {
			// The view went away or the user pulled to refresh again.
		} catch {
			self.error = error.localizedDescription
		}
	}
}

struct FeedScreen: View {
	let title: String
	@State private var model: FeedModel

	init(title: String, feed: SupabaseAPI.Feed) {
		self.title = title
		_model = State(initialValue: FeedModel(feed: feed))
	}

	var body: some View {
		NavigationStack {
			FeedList(model: model)
				.navigationTitle(title)
				.navigationDestination(for: Lib.self) { GameScreen(lib: $0) }
		}
	}
}

/// The scrolling list of story cards, shared by the feeds and search.
struct FeedList: View {
	let model: FeedModel

	var body: some View {
		ScrollView {
			LazyVStack(spacing: 14) {
				ForEach(model.libs) { lib in
					NavigationLink(value: lib) {
						LibCard(lib: lib)
					}
					.buttonStyle(.plain)
					.task { await model.loadMoreIfNeeded(after: lib) }
				}
				if model.isLoading {
					ProgressView().padding(24)
				} else if let error = model.error, model.libs.isEmpty {
					ContentUnavailableView {
						Label("Couldn't load stories", systemImage: "wifi.exclamationmark")
					} description: {
						Text(error)
					} actions: {
						Button("Try again") { Task { await model.reload() } }
							.buttonStyle(.glass)
					}
				} else if model.libs.isEmpty {
					ContentUnavailableView("No stories", systemImage: "book.closed")
				}
			}
			.padding(.horizontal, 20)
			.padding(.vertical, 8)
			.frame(maxWidth: 600)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.refreshable { await model.reload() }
		.task {
			if model.libs.isEmpty { await model.reload() }
		}
	}
}

#Preview {
	FeedScreen(title: "Fun Libs", feed: .official)
}
