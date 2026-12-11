import Foundation
import SwiftUI

/// The Play tab's segments: the official stories, everyone else's, and the story packs.
nonisolated enum PlaySegment: Hashable, Sendable {
	case funlibs, community, packs
}

/// The Play tab, like the Expo app's `(tabs)/play.tsx`: a greeting, the Fun Libs / Community / Packs segments,
/// sort and filter per feed with tag chips, the story feeds with pack promos, a note about stories in other
/// languages, and the menu. Kids mode only has the official stories and the packs.
struct PlayTab: View {
	@Environment(SessionStore.self) private var session
	@Environment(AgeStore.self) private var age
	@Environment(LanguageSettings.self) private var languages
	@Environment(AppRouter.self) private var router
	@Environment(\.horizontalSizeClass) private var sizeClass
	@Environment(\.str) private var str

	@State private var segment: PlaySegment = .funlibs
	/// Filters for each feed, kept while the app runs (the Expo app's filter store).
	@State private var filters: [FeedTab: FeedFilters] = [:]
	/// The pack picked in the Packs segment; nil shows the first one.
	@State private var pack: PackID?
	@State private var loader = FeedLoader<Lib>()
	@State private var usedTags: [String] = []
	@State private var languageCounts: [API.LanguageCount] = []
	@State private var filtersOpen = false
	@State private var menuOpen = false
	@State private var position = ScrollPosition(edge: .top)
	@State private var scrolledDown = false
	@State private var packsReload = 0

	/// How far down the list has to be scrolled before the scroll-to-top button shows.
	private static let scrollTopAfter: CGFloat = 600

	private var shownSegment: PlaySegment { age.isKid && segment == .community ? .funlibs : segment }
	/// The feed the filters belong to; the packs keep the Fun Libs feed's settings meanwhile.
	private var feedTab: FeedTab { shownSegment == .community ? .community : .funlibs }
	private var currentFilters: FeedFilters { filters[feedTab] ?? FeedFilters() }

	/// Only tags some story has, plus any already picked so they can be turned off.
	private var chipTags: [String] {
		Array(allTags.filter { usedTags.contains($0) || currentFilters.tags.contains($0) }.prefix(6))
	}

	private var feedKey: String {
		guard shownSegment != .packs else { return "packs" }
		let f = currentFilters
		return [
			feedTab.rawValue, f.sort.rawValue, f.length.rawValue, f.tags.joined(separator: ","),
			String(f.hidePlayed), String(f.kidFriendly), String(f.followingOnly),
			languages.storyLanguages.map(\.rawValue).joined(separator: ","),
			session.userID ?? "", String(age.isKid),
		].joined(separator: "|")
	}

	private var name: String? { session.isGuest ? nil : session.profile?.username }

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 0) {
				header
				if shownSegment == .packs {
					PackSection(picked: $pack, reloadToken: packsReload)
				} else {
					FeedRows(
						loader: loader,
						packPromos: true,
						emptyIcon: currentFilters.followingOnly ? "person.badge.plus" : "magnifyingglass",
						emptyText: currentFilters.followingOnly ? str.play.noFollowing : str.play.noMatches
					) {
						OtherLanguagesNote(counts: languageCounts, official: feedTab == .funlibs, shown: languages.storyLanguages) {
							filtersOpen = true
						}
					}
				}
			}
			.padding(.bottom, 16)
		}
		.scrollPosition($position)
		.onScrollGeometryChange(for: Bool.self) { geometry in
			geometry.contentOffset.y > Self.scrollTopAfter
		} action: { _, isDown in
			scrolledDown = isDown
		}
		.background(Color.ground)
		.refreshable {
			API.clearBrowseCache()
			await loadLookups()
			if shownSegment == .packs {
				packsReload += 1
			} else {
				await loader.reload()
			}
		}
		.overlay(alignment: .bottomTrailing) {
			if scrolledDown {
				Button {
					withAnimation(.smooth) { position.scrollTo(edge: .top) }
				} label: {
					Image(systemName: "arrow.up")
						.font(.title3.weight(.bold))
						.frame(width: 44, height: 44)
				}
				.buttonStyle(.glass)
				.buttonBorderShape(.circle)
				.padding(.trailing, 20)
				.padding(.bottom, 16)
				.transition(.scale.combined(with: .opacity))
			}
		}
		.animation(.smooth, value: scrolledDown)
		.navigationBarTitleDisplayMode(.inline)
		.toolbar { toolbar }
		.task(id: feedKey) { await loadFeed() }
		.task { await loadLookups() }
		.onChange(of: FeedEvents.shared.stories) {
			Task { await loader.reload() }
		}
		.onChange(of: router.openPack, initial: true) { _, opened in
			guard let opened else { return }
			router.openPack = nil
			segment = .packs
			pack = opened
		}
		.onChange(of: router.openPlays != nil, initial: true) { _, hasPlays in
			guard hasPlays, let target = router.openPlays else { return }
			router.openPlays = nil
			// Kids mode has no plays.
			guard !age.isKid else { return }
			router.paths[.play] = [.plays(libID: target.libID, title: target.title)]
			router.tab = .play
		}
		.sheet(isPresented: $filtersOpen) {
			FilterSheet(
				initial: currentFilters,
				following: feedTab == .community,
				usedTags: usedTags,
				languageCounts: languageCounts
			) { applied in
				filters[feedTab] = applied
			}
		}
		.sheet(isPresented: $menuOpen) {
			MainMenu(showFollowing: showFollowing)
		}
	}

	// MARK: - Header

	private var header: some View {
		VStack(alignment: .leading, spacing: 12) {
			// "Good evening" on top, then the title, like the AI tab's heading.
			VStack(alignment: .leading, spacing: 4) {
				Text(greeting.uppercased())
					.font(.footnote.weight(.bold))
					.foregroundStyle(Color.ink2)
				Text(str.play.title)
					.font(.largeTitle.weight(.heavy))
					.foregroundStyle(Color.ink)
					.accessibilityAddTraits(.isHeader)
			}
			.padding(.horizontal, 20)

			// Search first, with the sort and filter button beside it, like the Expo app.
			HStack(spacing: 8) {
				Button { router.push(.search) } label: {
					HStack(spacing: 10) {
						Image(systemName: "magnifyingglass")
							.font(.body.weight(.semibold))
						Text(str.play.search)
							.lineLimit(1)
						Spacer(minLength: 0)
					}
					.foregroundStyle(Color.ink2)
					.padding(.horizontal, 16)
					.frame(height: 48)
					.background(Color.surface, in: .rect(cornerRadius: 16))
				}
				.buttonStyle(.plain)
				.accessibilityLabel(str.play.search)

				if shownSegment != .packs {
					filterButton
				}
			}
			.padding(.horizontal, 20)

			Picker(str.play.title, selection: Binding(get: { shownSegment }, set: { new in
				segment = new
				pack = nil
			})) {
				Text(str.play.funLibs).tag(PlaySegment.funlibs)
				if !age.isKid {
					Text(str.play.community).tag(PlaySegment.community)
				}
				Text(str.play.packs).tag(PlaySegment.packs)
			}
			.pickerStyle(.segmented)
			.labelsHidden()
			// The large size matches the height of the search field above and the chips below.
			.controlSize(.large)
			.padding(.horizontal, 20)

			if shownSegment != .packs {
				chips
			}
		}
		.padding(.top, 4)
		.padding(.bottom, shownSegment == .packs ? 14 : 0)
		.frame(maxWidth: 560, alignment: .leading)
		.frame(maxWidth: .infinity)
	}

	/// Just "Good evening", without the username.
	private var greeting: String {
		str.play.greeting(Calendar.current.component(.hour, from: .now))
	}

	private var filterButton: some View {
		let count = currentFilters.activeCount
		return Button { filtersOpen = true } label: {
			Image(systemName: "slider.horizontal.3")
				.font(.body.weight(.semibold))
				.frame(width: 28, height: 28)
		}
		.buttonStyle(.glass)
		.overlay(alignment: .topTrailing) {
			if count > 0 {
				Text(String(count))
					.font(.caption2.weight(.bold))
					.foregroundStyle(Color.navy)
					.padding(.horizontal, 5)
					.frame(minWidth: 20, minHeight: 20)
					.background(Color.marker, in: .capsule)
					.offset(x: 6, y: -6)
					.allowsHitTesting(false)
			}
		}
		.accessibilityLabel(str.play.sortAndFilter(count))
	}

	private var chips: some View {
		let f = currentFilters
		let tags = chipTags
		return ScrollView(.horizontal, showsIndicators: false) {
			HStack(spacing: 8) {
				FilterChip(label: str.dynamic("filters.sorts.\(f.sort.rawValue).label"), systemImage: FilterSheet.icon(f.sort), marker: true) {
					filtersOpen = true
				}
				if f.followingOnly {
					FilterChip(label: str.play.followingChip, systemImage: "xmark", selected: true, voiceLabel: str.play.followingChipLabel) {
						var next = f
						next.followingOnly = false
						filters[feedTab] = next
					}
				}
				if !tags.isEmpty {
					FilterChip(label: str.play.allTags, selected: f.tags.isEmpty) {
						var next = f
						next.tags = []
						filters[feedTab] = next
					}
					ForEach(tags, id: \.self) { tag in
						FilterChip(label: str.dynamic("tags.\(tag)"), selected: f.tags.contains(tag)) {
							var next = f
							if next.tags.contains(tag) { next.tags.removeAll { $0 == tag } } else { next.tags.append(tag) }
							filters[feedTab] = next
						}
					}
				}
			}
			.padding(.horizontal, 20)
			.padding(.bottom, 14)
		}
	}

	@ToolbarContentBuilder
	private var toolbar: some ToolbarContent {
		ToolbarItem(placement: .topBarLeading) {
			Button { menuOpen = true } label: {
				Label(str.common.openMenu, systemImage: "line.3.horizontal")
			}
		}
		// On iPad the store is a tab (`MainTabs`), except in Kids mode, which has no tab bar.
		if sizeClass != .regular || age.isKid {
			ToolbarItem(placement: .topBarTrailing) {
				Button { router.push(.store) } label: {
					Label(str.play.store, systemImage: "bag")
				}
			}
		}
		if !age.isKid {
			ToolbarItem(placement: .topBarTrailing) {
				Button { router.tab = .profile } label: {
					AvatarView(
						name: name ?? str.common.guest,
						spec: AvatarSpec(avatar: session.profile?.avatar, avatarURL: session.profile?.avatarURL, username: name ?? str.common.guest),
						size: 32
					)
				}
				.accessibilityLabel(str.play.yourProfile)
			}
		}
	}

	// MARK: - Loading

	private func loadFeed() async {
		guard shownSegment != .packs else { return }
		let tab = feedTab, f = currentFilters, langs = languages.storyLanguages, userID = session.userID, kid = age.isKid
		await loader.load(key: feedKey) { page in
			try await API.feed(tab: tab, page: page, filters: f, languages: langs, userID: userID, kidMode: kid)
		}
	}

	private func loadLookups() async {
		if let tags = try? await API.cachedUsedTags() { usedTags = tags }
		if let counts = try? await API.cachedLanguageCounts() { languageCounts = counts }
	}

	/// From the menu: Community with "Only authors I follow" turned on.
	private func showFollowing() {
		var f = filters[.community] ?? FeedFilters()
		f.followingOnly = true
		filters[.community] = f
		segment = .community
		pack = nil
		router.popToRoot(.play)
	}
}

/// Under a feed: how many stories there are in languages the user isn't shown, and a way to the filters.
private struct OtherLanguagesNote: View {
	let counts: [API.LanguageCount]
	let official: Bool
	let shown: [Language]
	let onShow: () -> Void

	@Environment(\.str) private var str

	private var others: Int {
		let codes = shown.map(\.rawValue)
		return counts.filter { $0.official == official && !codes.contains($0.languageCode) }.reduce(0) { $0 + $1.stories }
	}

	var body: some View {
		if others > 0 {
			VStack(alignment: .leading, spacing: 10) {
				HStack(alignment: .top, spacing: 10) {
					Image(systemName: "bubble.left.and.bubble.right")
					Text(str.languages.otherLanguagesNote(others))
						.font(.subheadline)
						.frame(maxWidth: .infinity, alignment: .leading)
				}
				.foregroundStyle(PlayPalette.tintInk)
				Button(str.languages.showOtherLanguages, action: onShow)
					.font(.subheadline.weight(.bold))
					.buttonStyle(.glass)
			}
			.padding(14)
			.padding(.horizontal, 2)
			.background(PlayPalette.sky, in: .rect(cornerRadius: 20))
			.padding(.top, 4)
		}
	}
}
