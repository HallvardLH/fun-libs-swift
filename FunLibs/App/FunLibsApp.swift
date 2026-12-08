import SwiftUI

@main
struct FunLibsApp: App {
	var body: some Scene {
		WindowGroup {
			RootView()
		}
	}
}

/// The tab bar floats on Liquid Glass, shrinks while scrolling down, and keeps search in its own round tab.
struct RootView: View {
	var body: some View {
		TabView {
			Tab("Fun Libs", systemImage: "book.pages") {
				FeedScreen(title: "Fun Libs", feed: .official)
			}
			Tab("Community", systemImage: "person.3") {
				FeedScreen(title: "Community", feed: .community)
			}
			Tab("Search", systemImage: "magnifyingglass", role: .search) {
				SearchScreen()
			}
		}
		.tabBarMinimizeBehavior(.onScrollDown)
		.tint(Color.primaryInk)
	}
}

#Preview {
	RootView()
}
