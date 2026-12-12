import SwiftUI

/// The store, like the Expo app's `app/store.tsx`: Fun Libs Plus, the everything bundle, "Remove ads" and the
/// story packs, with prices from RevenueCat. Kids mode sells packs and "Remove ads", but not the AI subscription,
/// and a grown-up has to answer before anything is bought or restored.
struct StoreScreen: View {
	@Environment(\.str) private var str
	@Environment(PurchaseStore.self) private var purchases
	@Environment(AgeStore.self) private var age
	@Environment(LanguageSettings.self) private var languages
	@Environment(AppRouter.self) private var router

	/// Stories per pack in the story languages. Packs show up once their stories are in the database.
	@State private var counts: [PackID: Int] = [:]
	/// Nil while loading; a product missing from the result isn't sold on this store yet.
	@State private var prices: [String: String]?
	@State private var busy: String?
	@State private var notice: PurchaseNotice?
	@State private var gateShown = false
	@State private var afterGate: (() -> Void)?

	private typealias Products = PurchaseService.Products

	private var released: [PackID] { PackID.allCases.filter { (counts[$0] ?? 0) > 0 } }
	private var totalStories: Int { PackID.allCases.reduce(0) { $0 + (counts[$1] ?? 0) } }
	private var ownsEverything: Bool { purchases.adsRemoved && released.allSatisfy { purchases.ownedPacks.contains($0) } }

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 12) {
				if !age.isKid {
					if purchases.plus {
						plusActive
					} else {
						PlusCard()
					}
				}
				if !ownsEverything { bundle }
				removeAds
				Text(str.store.storyPacks)
					.font(.title3.weight(.bold))
					.foregroundStyle(Color.ink)
					.padding(.top, 8)
					.accessibilityAddTraits(.isHeader)
				packs
				Button {
					askParent { restore() }
				} label: {
					Label(str.common.restorePurchases, systemImage: "arrow.clockwise")
						.font(.subheadline.weight(.semibold))
						.frame(maxWidth: .infinity)
				}
				.buttonStyle(.glass)
				.controlSize(.large)
			}
			.padding(.horizontal, 20)
			.padding(.top, 6)
			.padding(.bottom, 24)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.navigationTitle(str.store.title)
		.navigationBarTitleDisplayMode(.inline)
		.task {
			prices = await PurchaseService.prices(for: [Products.everything, Products.removeAds] + PackID.allCases.map(Products.pack))
		}
		.task(id: languages.storyLanguages) {
			if let loaded = try? await API.packCounts(languages: languages.storyLanguages) { counts = loaded }
		}
		.purchaseNotice($notice)
		.parentalGate(isPresented: $gateShown) {
			let action = afterGate
			afterGate = nil
			action?()
		}
	}

	// MARK: Sections

	private var plusActive: some View {
		HStack(spacing: 14) {
			Image(systemName: "sparkles")
				.font(.system(size: 22, weight: .semibold))
				.foregroundStyle(Color.navy)
				.frame(width: 48, height: 48)
				.background(Color.marker, in: .rect(cornerRadius: 16))
			VStack(alignment: .leading, spacing: 2) {
				Text(verbatim: "Fun Libs Plus")
					.font(.headline)
					.foregroundStyle(Color.ink)
				Text(str.store.plusActive(PurchaseService.plusAILimit))
					.font(.footnote)
					.foregroundStyle(Color.ink2)
			}
			.frame(maxWidth: .infinity, alignment: .leading)
			Button(str.store.manage) {
				Task {
					if let failure = await PurchaseService.manageSubscription(strings: str) { notice = failure }
				}
			}
			.buttonStyle(.glass)
		}
		.padding(16)
		.background(Color.surface, in: .rect(cornerRadius: 24))
	}

	private var bundle: some View {
		VStack(alignment: .leading, spacing: 10) {
			StoreEyebrow(text: str.store.bestValue, systemImage: "crown.fill")
			Text(str.store.bundle)
				.font(.system(size: 30, weight: .heavy, design: .rounded))
				.foregroundStyle(.white)
			VStack(alignment: .leading, spacing: 6) {
				StoreCheck(label: str.store.noAdsEver)
				StoreCheck(label: released.isEmpty ? str.store.everyPack : str.store.allPacks(released.count, totalStories))
			}
			let sellable = available(Products.everything)
			Button {
				purchase(Products.everything)
			} label: {
				ZStack {
					Text(sellable ? str.store.getEverything(price(Products.everything)) : str.store.comingSoon)
						.font(.headline)
						.opacity(busy == Products.everything ? 0 : 1)
					if busy == Products.everything { ProgressView().tint(Color.navy) }
				}
				.frame(maxWidth: .infinity)
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)
			.controlSize(.large)
			.disabled(!sellable || busy != nil)
			.padding(.top, 4)
		}
		.padding(20)
		.frame(maxWidth: .infinity, alignment: .leading)
		.background {
			HeroBackground(marks: [(200, 20, 140, 0.16), (240, 54, 100, 0.1), (180, 88, 160, 0.07)])
		}
		.clipShape(.rect(cornerRadius: 26))
	}

	private var removeAds: some View {
		HStack(spacing: 14) {
			Image(systemName: "nosign")
				.font(.system(size: 22, weight: .semibold))
				.foregroundStyle(StorePalette.danger)
				.frame(width: 48, height: 48)
				.background(StorePalette.dangerBackground, in: .rect(cornerRadius: 16))
			VStack(alignment: .leading, spacing: 2) {
				Text(str.store.removeAds)
					.font(.headline)
					.foregroundStyle(Color.ink)
				Text(str.store.removeAdsSub)
					.font(.footnote)
					.foregroundStyle(Color.ink2)
			}
			.frame(maxWidth: .infinity, alignment: .leading)
			if purchases.adsRemoved {
				OwnedBadge()
			} else {
				BuyButton(label: buyLabel(Products.removeAds), busy: busy == Products.removeAds, prominent: true) {
					purchase(Products.removeAds)
				}
				.disabled(!available(Products.removeAds) || busy != nil)
			}
		}
		.padding(16)
		.background(Color.surface, in: .rect(cornerRadius: 24))
	}

	private var packs: some View {
		VStack(spacing: 0) {
			ForEach(Array(released.enumerated()), id: \.element) { index, pack in
				if index > 0 { Divider().overlay(StorePalette.line) }
				HStack(spacing: 12) {
					Button {
						router.openPack = pack
						router.go(to: .play)
					} label: {
						HStack(spacing: 12) {
							Image(systemName: "gift.fill")
								.font(.system(size: 18, weight: .semibold))
								.foregroundStyle(StorePalette.tintInk)
								.frame(width: 42, height: 42)
								.background(StorePalette.tint(pack), in: .rect(cornerRadius: 14))
							VStack(alignment: .leading, spacing: 1) {
								Text(str.dynamic("packs.list.\(pack.rawValue).title"))
									.font(.subheadline.weight(.bold))
									.foregroundStyle(Color.ink)
								Text((counts[pack] ?? 0) > 0 ? str.counts.stories(counts[pack] ?? 0) : str.packs.storyPack)
									.font(.footnote)
									.foregroundStyle(Color.ink2)
							}
							.frame(maxWidth: .infinity, alignment: .leading)
						}
						.contentShape(.rect)
					}
					.buttonStyle(.plain)
					.accessibilityAddTraits(.isLink)

					if purchases.ownedPacks.contains(pack) {
						OwnedBadge()
					} else {
						let product = Products.pack(pack)
						BuyButton(label: buyLabel(product), busy: busy == product, prominent: false) {
							purchase(product)
						}
						.disabled(!available(product) || busy != nil)
					}
				}
				.frame(minHeight: 64)
			}
		}
		.padding(.horizontal, 14)
		.padding(.vertical, 4)
		.background(Color.surface, in: .rect(cornerRadius: 24))
	}

	// MARK: Prices and buying

	private func price(_ id: String) -> String {
		guard let prices else { return "…" }
		return prices[id] ?? ""
	}

	/// False once prices have loaded and the store doesn't offer this product.
	private func available(_ id: String) -> Bool {
		guard let prices else { return true }
		return !(prices[id] ?? "").isEmpty
	}

	private func buyLabel(_ id: String) -> String {
		guard available(id) else { return str.store.notAvailable }
		let p = price(id)
		return p.isEmpty ? str.store.buy : p
	}

	/// Kids mode: a grown-up has to answer first. Everyone else goes straight on.
	private func askParent(_ action: @escaping () -> Void) {
		if age.isKid {
			afterGate = action
			gateShown = true
		} else {
			action()
		}
	}

	private func purchase(_ productID: String) {
		askParent {
			busy = productID
			Task {
				let result = await PurchaseService.buy(productID)
				busy = nil
				notice = result.notice(str)
			}
		}
	}

	private func restore() {
		Task { notice = await PurchaseService.restore(strings: str) }
	}
}

/// "Owned", in place of a buy button.
private struct OwnedBadge: View {
	@Environment(\.str) private var str

	var body: some View {
		Label(str.store.owned, systemImage: "checkmark")
			.font(.subheadline.weight(.bold))
			.foregroundStyle(Color.ink)
			.padding(.horizontal, 12)
			.frame(height: 40)
			.background(StorePalette.surface2, in: .capsule)
	}
}

/// A price button that shows a spinner while its purchase runs.
private struct BuyButton: View {
	let label: String
	let busy: Bool
	let prominent: Bool
	let action: () -> Void

	var body: some View {
		if prominent {
			Button(action: action) { content }
				.buttonStyle(.glassProminent)
				.tint(Color.marker)
				.foregroundStyle(Color.navy)
		} else {
			Button(action: action) { content }
				.buttonStyle(.glass)
		}
	}

	private var content: some View {
		ZStack {
			Text(label)
				.font(.subheadline.weight(.bold))
				.lineLimit(1)
				.opacity(busy ? 0 : 1)
			if busy { ProgressView() }
		}
		.padding(.horizontal, 4)
	}
}

#Preview {
	NavigationStack { StoreScreen() }
		.environment(PurchaseStore())
		.environment(AgeStore())
		.environment(LanguageSettings())
		.environment(AppRouter())
}
