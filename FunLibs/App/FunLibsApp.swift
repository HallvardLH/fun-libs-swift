import SwiftUI

@main
struct FunLibsApp: App {
	@State private var session = SessionStore()
	@State private var age = AgeStore()
	@State private var languages = LanguageSettings()
	@State private var purchases = PurchaseStore()
	@State private var storyPasses = StoryPassStore()
	@State private var router = AppRouter()
	@State private var editor = EditorStore()

	init() {
		Core.shared.warmUp()
	}

	var body: some Scene {
		WindowGroup {
			RootView()
				.environment(session)
				.environment(age)
				.environment(languages)
				.environment(purchases)
				.environment(storyPasses)
				.environment(router)
				.environment(editor)
				.environment(\.str, languages.strings)
				.environment(\.locale, Locale(identifier: languages.language.rawValue))
				.task { await session.listen() }
				.task { await PurchaseService.configure(store: purchases, session: session) }
				.task { await Ads.start() }
				.onOpenURL { DeepLinks.open($0, router: router) }
				.onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
					if let url = activity.webpageURL { DeepLinks.open(url, router: router) }
				}
		}
	}
}

/// First launch asks for an age; then Kids mode goes straight to the stories, and everyone else
/// signs in, creates an account or continues as a guest. Like the Expo app's `(tabs)/_layout.tsx`.
struct RootView: View {
	@Environment(SessionStore.self) private var session
	@Environment(AgeStore.self) private var age

	var body: some View {
		Group {
			if age.band == nil {
				AgeScreen()
			} else if !session.ready {
				ProgressView()
					.frame(maxWidth: .infinity, maxHeight: .infinity)
					.background(Color.ground)
			} else if session.session == nil && !age.isKid {
				WelcomeScreen()
			} else {
				MainTabs()
			}
		}
		.animation(.smooth, value: age.band)
		.animation(.smooth, value: session.session == nil)
	}
}

/// The tab bar floats on Liquid Glass and shrinks while scrolling. Kids mode only has Play.
struct MainTabs: View {
	@Environment(AppRouter.self) private var router
	@Environment(AgeStore.self) private var age
	@Environment(PurchaseStore.self) private var purchases
	@Environment(\.str) private var str

	var body: some View {
		@Bindable var router = router
		TabView(selection: $router.tab) {
			Tab(str.tabs.play, systemImage: "play.fill", value: MainTab.play) {
				NavigationStack(path: router.path(for: .play)) { PlayTab().withRoutes() }
			}
			if !age.isKid {
				Tab(str.tabs.create, systemImage: "pencil.and.scribble", value: MainTab.create) {
					NavigationStack(path: router.path(for: .create)) { CreateTab().withRoutes() }
				}
				Tab(str.tabs.ai, systemImage: "sparkles", value: MainTab.ai) {
					NavigationStack(path: router.path(for: .ai)) { AITab().withRoutes() }
				}
				Tab(str.tabs.profile, systemImage: "person.crop.circle", value: MainTab.profile) {
					NavigationStack(path: router.path(for: .profile)) { ProfileTab().withRoutes() }
				}
			}
			Tab(str.play.search, systemImage: "magnifyingglass", value: MainTab.search, role: .search) {
				NavigationStack(path: router.path(for: .search)) { SearchScreen().withRoutes() }
			}
		}
		.tabBarMinimizeBehavior(.onScrollDown)
		.modifier(AdAccessory(showsAds: purchases.showsAds))
		.tint(Color.primaryInk)
	}
}

/// The ad banner rides above the tab bar, in its bottom accessory, for people who see ads.
private struct AdAccessory: ViewModifier {
	let showsAds: Bool

	func body(content: Content) -> some View {
		if showsAds {
			content.tabViewBottomAccessory { AdBanner() }
		} else {
			content
		}
	}
}
