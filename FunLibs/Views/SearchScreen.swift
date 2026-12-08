import SwiftUI

/// Stories whose title or author matches what's typed, in the search tab's glass search field.
struct SearchScreen: View {
	@State private var text = ""
	@State private var model: FeedModel?

	var body: some View {
		NavigationStack {
			Group {
				if let model {
					FeedList(model: model)
						.id(model.feed)
				} else {
					ContentUnavailableView("Search stories", systemImage: "magnifyingglass", description: Text("Find a story by its title or author."))
						.frame(maxWidth: .infinity, maxHeight: .infinity)
						.background(Color.ground)
				}
			}
			.navigationTitle("Search")
			.navigationDestination(for: Lib.self) { GameScreen(lib: $0) }
		}
		.searchable(text: $text, prompt: "Titles and authors")
		.task(id: text) {
			let query = text.trimmingCharacters(in: .whitespaces)
			guard !query.isEmpty else {
				model = nil
				return
			}
			// Wait for a pause in typing before searching.
			try? await Task.sleep(for: .milliseconds(350))
			guard !Task.isCancelled else { return }
			model = FeedModel(feed: .search(query))
		}
	}
}
