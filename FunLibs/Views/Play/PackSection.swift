import Foundation
import SwiftUI

/// The Packs segment, like the Expo app's `components/PackSection.tsx`: stories unlocked for a day by an ad,
/// a chip per pack (the nearest seasonal pack first, owned packs before the rest), then the picked pack's
/// stories. A locked pack shows what it is and lets each story be previewed, played for a day after an ad,
/// or the pack bought in the store.
struct PackSection: View {
	@Binding var picked: PackID?
	/// Bumped by pull to refresh.
	var reloadToken = 0

	@Environment(PurchaseStore.self) private var purchases
	@Environment(StoryPassStore.self) private var passes
	@Environment(LanguageSettings.self) private var languages
	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str

	@State private var counts: [PackID: Int]?
	@State private var loader = FeedLoader<Lib>()
	@State private var unlockedLibs: [Lib] = []
	@State private var preview: Lib?
	/// The story whose rewarded ad is loading or showing.
	@State private var watching: Int?
	/// A story to watch an ad for once the preview sheet is gone (an ad can't open over a sheet).
	@State private var adAfterPreview: Lib?
	@State private var notice: BrowseNotice?
	@State private var now = Date.now
	/// The picked pack's price, once the store has said.
	@State private var price: String?
	@State private var buying = false
	/// Buy once the preview sheet is gone (the grown-up check and the store can't open over it).
	@State private var buyAfterPreview = false

	init(picked: Binding<PackID?>, reloadToken: Int = 0) {
		_picked = picked
		self.reloadToken = reloadToken
	}

	/// Packs with stories in the story languages: owned ones first, each group nearest season first.
	private var released: [PackID] {
		let order = Self.packOrder(now: now)
		let withStories = order.filter { (counts?[$0] ?? 0) > 0 }
		return withStories.filter { purchases.owns($0) } + withStories.filter { !purchases.owns($0) }
	}

	private var pack: PackID? { picked ?? released.first }
	private var isOwned: Bool { pack.map { purchases.owns($0) } ?? false }

	/// Passes still running, by story id.
	private var activePasses: [Int: Date] { passes.expires.filter { $0.value > now } }

	/// Stories unlocked by an ad, from any pack, unless their pack was bought (it shows them all anyway).
	private var unlocked: [Lib] {
		unlockedLibs.filter { activePasses[$0.id] != nil && !($0.pack.map { purchases.owns($0) } ?? false) }
	}

	private var languageKey: String { languages.storyLanguages.map(\.rawValue).joined(separator: ",") }

	var body: some View {
		VStack(alignment: .leading, spacing: 0) {
			if !unlocked.isEmpty {
				unlockedList
			}
			chips
			if let pack {
				if isOwned {
					ownedList
				} else {
					lockedPack(pack)
				}
			} else if counts == nil {
				ProgressView()
					.frame(maxWidth: .infinity)
					.padding(.top, 40)
			}
		}
		.frame(maxWidth: .infinity, alignment: .leading)
		.task(id: "\(languageKey)|\(reloadToken)") {
			if reloadToken > 0 { API.clearBrowseCache() }
			counts = (try? await API.cachedPackCounts(languages: languages.storyLanguages)) ?? [:]
		}
		.task(id: "\(pack?.rawValue ?? "")|\(languageKey)|\(reloadToken)") {
			guard let pack else { return }
			let langs = languages.storyLanguages
			await loader.load(key: "\(pack.rawValue)|\(languageKey)|\(reloadToken)") { page in
				try await API.packLibs(pack, page: page, languages: langs)
			}
		}
		.task(id: pack) {
			price = nil
			guard let pack, !purchases.owns(pack) else { return }
			price = await PackActions.price(pack)
		}
		.task(id: activePasses.keys.sorted()) {
			let ids = activePasses.keys.sorted()
			unlockedLibs = ids.isEmpty ? [] : ((try? await API.packLibs(ids: ids)) ?? unlockedLibs)
		}
		.task {
			// Keeps the hours left fresh and drops passes as they run out.
			while !Task.isCancelled {
				try? await Task.sleep(for: .seconds(60))
				now = .now
			}
		}
		.sheet(item: $preview, onDismiss: {
			if let lib = adAfterPreview {
				adAfterPreview = nil
				Task { await watchAd(lib) }
			} else if buyAfterPreview {
				buyAfterPreview = false
				Task { await buy() }
			}
		}) { lib in
			PackPreviewSheet(
				lib: lib,
				pack: pack ?? lib.pack ?? .christmas,
				count: pack.flatMap { counts?[$0] } ?? 0,
				price: price,
				adReady: Ads.status.rewardedReady,
				watchAd: {
					adAfterPreview = lib
					preview = nil
				},
				unlock: {
					buyAfterPreview = true
					preview = nil
				}
			)
		}
		.browseNotice($notice)
	}

	// MARK: - Parts

	private var unlockedList: some View {
		VStack(alignment: .leading, spacing: 12) {
			Text(str.packs.unlockedForYou)
				.font(.title3.weight(.bold))
				.foregroundStyle(Color.ink)
			ForEach(unlocked) { lib in
				VStack(alignment: .leading, spacing: 8) {
					Label(unlockedLine(lib), systemImage: "gift")
						.font(.footnote.weight(.semibold))
						.foregroundStyle(Color.ink2)
						.padding(.horizontal, 4)
					LibCard(lib: lib, hideByline: true)
				}
			}
		}
		.padding(.horizontal, 20)
		.padding(.bottom, 16)
		.frame(maxWidth: 560)
		.frame(maxWidth: .infinity)
	}

	private func unlockedLine(_ lib: Lib) -> String {
		let left = (activePasses[lib.id] ?? now).timeIntervalSince(now)
		let hours = Int(left / 3600)
		let time = hours < 1 ? str.packs.lessThanHour : str.packs.hours(hours)
		let free = str.packs.freeFor(time)
		guard let pack = lib.pack else { return free }
		return "\(str.dynamic("packs.list.\(pack.rawValue).label")) · \(free)"
	}

	private var chips: some View {
		ScrollViewReader { proxy in
			ScrollView(.horizontal, showsIndicators: false) {
				HStack(spacing: 8) {
					ForEach(released) { item in
						FilterChip(
							label: str.dynamic("packs.list.\(item.rawValue).label"),
							systemImage: pack != item && !purchases.owns(item) ? "lock.fill" : nil,
							selected: pack == item,
							dot: PlayPalette.dot(item)
						) {
							picked = item
						}
						.id(item)
					}
				}
				.padding(.horizontal, 20)
				.padding(.bottom, 14)
			}
			.onAppear {
				// Centred: anchoring to the leading edge scrolled past the row's padding and cut the chip off.
				if let pack { proxy.scrollTo(pack, anchor: .center) }
			}
			.onChange(of: pack) { _, new in
				if let new { withAnimation { proxy.scrollTo(new, anchor: .center) } }
			}
		}
	}

	private var ownedList: some View {
		LazyVStack(spacing: 16) {
			if loader.items.isEmpty && (loader.isLoading || !loader.loadedOnce) {
				ProgressView()
			}
			ForEach(loader.items) { lib in
				LibCard(lib: lib, hideByline: true)
					.onAppear { loader.loadMoreIfLast(lib) }
			}
			if loader.isLoadingMore {
				ProgressView()
			}
		}
		.padding(.horizontal, 20)
		.padding(.bottom, 16)
		.frame(maxWidth: 560)
		.frame(maxWidth: .infinity)
	}

	private func lockedPack(_ pack: PackID) -> some View {
		let count = counts?[pack] ?? 0
		// Stories unlocked for a day are in the list at the top; the rest can only be previewed.
		let locked = loader.items.filter { activePasses[$0.id] == nil }
		return VStack(alignment: .leading, spacing: 14) {
			hero(pack, count: count)

			if loader.isLoading && loader.items.isEmpty {
				ProgressView()
					.frame(maxWidth: .infinity)
			} else if !locked.isEmpty {
				Text(str.packs.peekInside)
					.font(.title3.weight(.bold))
					.foregroundStyle(Color.ink)
				LazyVStack(spacing: 16) {
					ForEach(Array(locked.enumerated()), id: \.element.id) { index, lib in
						lockedCard(lib, index: index, count: count)
							.onAppear { loader.loadMoreIfLast(lib) }
					}
					if loader.isLoadingMore {
						ProgressView()
					}
				}
			}
		}
		.padding(.horizontal, 20)
		.padding(.bottom, 20)
		.frame(maxWidth: 560)
		.frame(maxWidth: .infinity)
	}

	private func hero(_ pack: PackID, count: Int) -> some View {
		VStack(alignment: .leading, spacing: 10) {
			Text(str.packs.storyPackCount(count).uppercased())
				.font(.caption.weight(.heavy))
				.foregroundStyle(Color.navy)
				.padding(.horizontal, 10)
				.padding(.vertical, 4)
				.background(Color.marker, in: .capsule)
			Text(str.dynamic("packs.list.\(pack.rawValue).title"))
				.font(.largeTitle.weight(.heavy))
				.foregroundStyle(.white)
				.padding(.trailing, 56)
			Text(str.dynamic("packs.list.\(pack.rawValue).description"))
				.font(.callout)
				.foregroundStyle(PlayPalette.onHero2)
			Button { Task { await buy() } } label: {
				HStack(spacing: 8) {
					if buying {
						ProgressView()
					} else {
						Image(systemName: "lock.fill")
					}
					Text(str.packs.unlock(count, PackActions.priceArg(price)))
				}
				.fontWeight(.bold)
				.frame(maxWidth: .infinity, minHeight: 36)
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)
			.controlSize(.large)
			.disabled(watching != nil || buying)
			.padding(.top, 4)
		}
		.padding(20)
		.frame(maxWidth: .infinity, alignment: .leading)
		.background(alignment: .topTrailing) {
			// Tucked into the corner, level with the badge, so the gift stays clear of the title
			// (which keeps 56pt free on its right).
			ZStack {
				Circle()
					.fill(PlayPalette.dot(pack).opacity(0.35))
					.frame(width: 120, height: 120)
					.offset(x: 22, y: -28)
				Image(systemName: "gift.fill")
					.font(.system(size: 36))
					.foregroundStyle(Color.marker)
					.offset(x: 10, y: -16)
			}
			.frame(width: 120, height: 120)
			.accessibilityHidden(true)
		}
		.background(PlayPalette.hero)
		.clipShape(.rect(cornerRadius: 26))
	}

	private func lockedCard(_ lib: Lib, index: Int, count: Int) -> some View {
		let tints = PlayPalette.packPreviewTints
		return VStack(alignment: .leading, spacing: 0) {
			VStack(alignment: .leading, spacing: 0) {
				LabelledOpening(lib: lib)
					.padding(.horizontal, 18)
					.padding(.vertical, 16)
					.frame(height: 150)
					.background(tints[index % tints.count])
				VStack(alignment: .leading, spacing: 4) {
					Text(lib.title)
						.font(.headline)
						.foregroundStyle(Color.ink)
						.lineLimit(1)
					Label(str.packs.previewBlanks(lib.wordCount), systemImage: "eye")
						.font(.footnote.weight(.semibold))
						.foregroundStyle(Color.ink2)
				}
				.padding(.horizontal, 16)
				.padding(.top, 14)
			}
			.frame(maxWidth: .infinity, alignment: .leading)
			.contentShape(.rect)
			.onTapGesture {
				if watching == nil { preview = lib }
			}
			.accessibilityElement(children: .ignore)
			.accessibilityLabel(str.packs.previewTitle(lib.title))
			.accessibilityAddTraits(.isButton)
			.accessibilityAction { if watching == nil { preview = lib } }

			VStack(spacing: 8) {
				// Only offered while a rewarded ad is loaded, so there's never a wait for one that doesn't come.
				if Ads.status.rewardedReady || watching == lib.id {
					Button {
						Task { await watchAd(lib) }
					} label: {
						PackActionLabel(title: str.packs.watchAdShort, subtitle: str.packs.watchAdFree, systemImage: "play.fill", busy: watching == lib.id)
					}
					.buttonStyle(.glass)
					.disabled(buying || (watching != nil && watching != lib.id))
				}

				Button { Task { await buy() } } label: {
					PackActionLabel(title: str.packs.unlockPack, subtitle: str.packs.unlockPackSub(count, PackActions.priceArg(price)), systemImage: "lock.fill", busy: buying)
				}
				.buttonStyle(.glassProminent)
				.tint(Color.marker)
				.foregroundStyle(Color.navy)
				.disabled(watching != nil || buying)
			}
			.padding(.horizontal, 16)
			.padding(.top, 12)
			.padding(.bottom, 14)
		}
		.background(Color.surface)
		.clipShape(.rect(cornerRadius: 22))
		.shadow(color: Color.navy.opacity(0.08), radius: 14, x: 0, y: 8)
	}

	private func watchAd(_ lib: Lib) async {
		watching = lib.id
		let result = await PackActions.watchAd(for: lib, passes: passes, strings: str) {
			router.push(.lib(id: lib.id, pack: lib.pack))
		}
		watching = nil
		notice = result
	}

	private func buy() async {
		guard let pack else { return }
		buying = true
		let result = await PackActions.buy(pack, strings: str)
		buying = false
		notice = result.notice
	}

	// MARK: - Order

	/// Seasonal packs (month, day) come first when their day is near; the rest sit as if it were 60 days away.
	private static let packDates: [PackID: (month: Int, day: Int)] = [
		.romance: (2, 14),
		.easter: (4, 17),
		.summer: (7, 1),
		.historic: (7, 4),
		.halloween: (10, 31),
		.thanksgiving: (11, 26),
		.christmas: (12, 25),
		.newyear: (12, 31),
	]

	/// Days from now to the nearest occurrence, past or upcoming, of a month and day.
	private static func daysToNearest(month: Int, day: Int, now: Date) -> Double {
		let calendar = Calendar.current
		let year = calendar.component(.year, from: now)
		let dates = [year - 1, year, year + 1].compactMap { calendar.date(from: DateComponents(year: $0, month: month, day: day)) }
		return dates.map { abs($0.timeIntervalSince(now)) / 86_400 }.min() ?? 60
	}

	static func packOrder(now: Date = .now) -> [PackID] {
		let days = PackID.allCases.map { pack in
			packDates[pack].map { daysToNearest(month: $0.month, day: $0.day, now: now) } ?? 60
		}
		// Ties keep the store's order.
		return PackID.allCases.indices
			.sorted { days[$0] != days[$1] ? days[$0] < days[$1] : $0 < $1 }
			.map { PackID.allCases[$0] }
	}
}

/// A locked pack story's preview: its first blanks, the opening with word types, and the ways to play it.
private struct PackPreviewSheet: View {
	let lib: Lib
	let pack: PackID
	let count: Int
	let price: String?
	let adReady: Bool
	let watchAd: () -> Void
	let unlock: () -> Void

	@Environment(\.dismiss) private var dismiss
	@Environment(\.str) private var str

	/// The first three word types, without repeats.
	private var promptLabels: [String] {
		var seen: [String] = []
		for prompt in lib.prompts.prefix(3) {
			let label = LibEngine.displayPrompt(prompt.label)
			if !seen.contains(label) { seen.append(label) }
		}
		return seen
	}

	var body: some View {
		NavigationStack {
			ScrollView {
				VStack(alignment: .leading, spacing: 16) {
					Text(str.packs.packPreview(str.dynamic("packs.list.\(pack.rawValue).label")).uppercased())
						.font(.caption.weight(.bold))
						.foregroundStyle(Color.ink2)

					ScrollView(.horizontal, showsIndicators: false) {
						HStack(spacing: 8) {
							Text(str.counts.blanks(lib.wordCount))
								.font(.footnote.weight(.bold))
								.foregroundStyle(Color.ground)
								.padding(.horizontal, 12)
								.frame(height: 30)
								.background(Color.ink, in: .capsule)
							ForEach(promptLabels, id: \.self) { label in
								Text(label)
									.font(.footnote.weight(.bold))
									.foregroundStyle(Color.ink)
									.padding(.horizontal, 12)
									.frame(height: 30)
									.background(PlayPalette.surface2, in: .capsule)
									.overlay { Capsule().strokeBorder(PlayPalette.line, lineWidth: 1) }
							}
						}
					}

					LabelledOpening(lib: lib, size: 17)
						.padding(18)
						.frame(height: 188)
						.background(PlayPalette.tint(pack))
						.overlay(alignment: .bottom) {
							ZStack(alignment: .bottom) {
								LinearGradient(colors: [PlayPalette.tint(pack).opacity(0), PlayPalette.tint(pack)], startPoint: .top, endPoint: .center)
								Label(str.packs.restInPack, systemImage: "lock.fill")
									.font(.footnote.weight(.bold))
									.foregroundStyle(Color.ink)
									.padding(.horizontal, 12)
									.padding(.vertical, 6)
									.background(Color.surface, in: .capsule)
									.padding(.bottom, 14)
							}
							.frame(height: 90)
						}
						.clipShape(.rect(cornerRadius: 22))

					VStack(spacing: 10) {
						if adReady {
							Button(action: watchAd) {
								Label(str.packs.watchAdStory, systemImage: "play.fill")
									.fontWeight(.bold)
									.frame(maxWidth: .infinity, minHeight: 36)
							}
							.buttonStyle(.glass)
							.controlSize(.large)
						}

						Button(action: unlock) {
							Label(str.packs.unlock(count, PackActions.priceArg(price)), systemImage: "lock.fill")
								.fontWeight(.bold)
								.frame(maxWidth: .infinity, minHeight: 36)
						}
						.buttonStyle(.glassProminent)
						.tint(Color.marker)
						.foregroundStyle(Color.navy)
						.controlSize(.large)

						Button(str.common.notNow) { dismiss() }
							.buttonStyle(.plain)
							.font(.body.weight(.semibold))
							.foregroundStyle(Color.ink2)
							.frame(minHeight: 44)
					}
				}
				.padding(20)
			}
			.background(Color.ground)
			.navigationTitle(lib.title)
			.navigationBarTitleDisplayMode(.inline)
		}
		.presentationDetents([.large])
	}
}
