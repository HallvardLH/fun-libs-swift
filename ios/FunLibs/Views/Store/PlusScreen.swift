import SwiftUI

/// The Fun Libs Plus subscription, like the Expo app's `app/plus.tsx`: what it includes, monthly or yearly,
/// and how to manage it.
struct PlusScreen: View {
	@Environment(\.str) private var str
	@Environment(\.openURL) private var openURL
	@Environment(PurchaseStore.self) private var purchases
	@Environment(AgeStore.self) private var age

	private enum Plan { case yearly, monthly }

	@State private var plan: Plan = .yearly
	/// Nil while loading; a product missing from the result isn't sold on this store yet.
	@State private var prices: [String: String]?
	@State private var busy = false
	@State private var notice: PurchaseNotice?
	@State private var gateShown = false
	@State private var afterGate: (() -> Void)?

	private typealias Products = PurchaseService.Products

	private func product(_ plan: Plan) -> String {
		plan == .yearly ? Products.plusYearly : Products.plusMonthly
	}

	private var available: Bool {
		guard let prices else { return true }
		return !(prices[product(plan)] ?? "").isEmpty
	}

	private func price(_ plan: Plan) -> String {
		guard let prices else { return "…" }
		return prices[product(plan)] ?? ""
	}

	var body: some View {
		ScrollView {
			VStack(spacing: 0) {
				hero
				VStack(spacing: 16) {
					benefits
					if purchases.plus {
						Button {
							Task {
								if let failure = await PurchaseService.manageSubscription(strings: str) { notice = failure }
							}
						} label: {
							Label(str.plus.manage, systemImage: "crown.fill")
								.font(.headline)
								.frame(maxWidth: .infinity)
						}
						.buttonStyle(.glass)
						.controlSize(.large)
					} else {
						plans
						subscribeButton
						Text(str.plus.renews(true))
							.font(.caption)
							.foregroundStyle(Color.ink2)
							.multilineTextAlignment(.center)
							.frame(maxWidth: .infinity)
					}
					footer
				}
				.padding(.horizontal, 20)
				.padding(.top, 20)
				.padding(.bottom, 16)
				.frame(maxWidth: 560)
				.frame(maxWidth: .infinity)
			}
		}
		.background(Color.ground)
		.toolbarBackground(.hidden, for: .navigationBar)
		.toolbarColorScheme(.dark, for: .navigationBar)
		.navigationBarTitleDisplayMode(.inline)
		.task {
			prices = await PurchaseService.prices(for: [Products.plusYearly, Products.plusMonthly])
		}
		.purchaseNotice($notice)
		.parentalGate(isPresented: $gateShown) {
			let action = afterGate
			afterGate = nil
			action?()
		}
	}

	// MARK: Sections

	private var hero: some View {
		VStack(alignment: .leading, spacing: 10) {
			StoreEyebrow(text: "Fun Libs Plus", systemImage: "sparkles")
			Text(purchases.plus ? str.plus.youHave : str.plus.neverRunOut)
				.font(.system(size: 36, weight: .heavy, design: .rounded))
				.foregroundStyle(.white)
				.accessibilityAddTraits(.isHeader)
		}
		.padding(.horizontal, 20)
		.padding(.top, 6)
		.padding(.bottom, 26)
		.frame(maxWidth: 560, alignment: .leading)
		.frame(maxWidth: .infinity)
		// The hero runs up behind the transparent navigation bar and the status bar.
		.background {
			HeroBackground(marks: [(250, 70, 140, 0.08), (290, 100, 80, 0.45)], markHeight: 16)
				.clipShape(UnevenRoundedRectangle(bottomLeadingRadius: 32, bottomTrailingRadius: 32))
				.ignoresSafeArea(edges: .top)
		}
	}

	private var benefits: some View {
		let icons: [(systemImage: String, tint: Color)] = [
			("sparkles", StorePalette.lemon),
			("gift.fill", StorePalette.sky),
			("nosign", StorePalette.mint),
		]
		let items = StoreStrings.benefits(str)
		return VStack(alignment: .leading, spacing: 12) {
			ForEach(items.indices, id: \.self) { i in
				HStack(alignment: .top, spacing: 12) {
					let icon = icons[min(i, icons.count - 1)]
					Image(systemName: icon.systemImage)
						.font(.system(size: 18, weight: .semibold))
						.foregroundStyle(StorePalette.tintInk)
						.frame(width: 40, height: 40)
						.background(icon.tint, in: .rect(cornerRadius: 13))
					VStack(alignment: .leading, spacing: 1) {
						Text(items[i].title)
							.font(.headline)
							.foregroundStyle(Color.ink)
						Text(items[i].body)
							.font(.subheadline)
							.foregroundStyle(Color.ink2)
					}
					.frame(maxWidth: .infinity, alignment: .leading)
				}
			}
		}
		.frame(maxWidth: .infinity, alignment: .leading)
	}

	private var plans: some View {
		VStack(spacing: 10) {
			PlanOption(
				title: str.plus.yearly,
				subtitle: price(.yearly).isEmpty ? str.plus.billedYearly : str.plus.perYear(price(.yearly)),
				badge: str.store.bestValue,
				selected: plan == .yearly
			) { plan = .yearly }
			PlanOption(
				title: str.plus.monthly,
				subtitle: price(.monthly).isEmpty ? str.plus.billedMonthly : str.plus.perMonth(price(.monthly)),
				badge: nil,
				selected: plan == .monthly
			) { plan = .monthly }
		}
	}

	private var subscribeButton: some View {
		Button {
			subscribe()
		} label: {
			ZStack {
				Text(available ? str.plus.start : str.plus.notAvailableYet)
					.font(.headline)
					.opacity(busy ? 0 : 1)
				if busy { ProgressView().tint(Color.navy) }
			}
			.frame(maxWidth: .infinity)
		}
		.buttonStyle(.glassProminent)
		.tint(Color.marker)
		.foregroundStyle(Color.navy)
		.controlSize(.large)
		.disabled(!available || busy)
	}

	private var footer: some View {
		HStack(spacing: 0) {
			FooterLink(label: str.common.restorePurchases) {
				askParent {
					Task { notice = await PurchaseService.restore(strings: str) }
				}
			}
			FooterLink(label: str.plus.terms) { openURL(Config.termsURL) }
			FooterLink(label: str.plus.privacy) { openURL(Config.privacyURL) }
		}
		.frame(maxWidth: .infinity)
	}

	// MARK: Actions

	/// Kids mode: a grown-up has to answer first. Everyone else goes straight on.
	private func askParent(_ action: @escaping () -> Void) {
		if age.isKid {
			afterGate = action
			gateShown = true
		} else {
			action()
		}
	}

	private func subscribe() {
		let productID = product(plan)
		askParent {
			busy = true
			Task {
				let result = await PurchaseService.buy(productID)
				busy = false
				notice = result.notice(str)
			}
		}
	}
}

/// One plan in the radio group.
private struct PlanOption: View {
	let title: String
	let subtitle: String
	let badge: String?
	let selected: Bool
	let action: () -> Void

	var body: some View {
		Button(action: action) {
			HStack(spacing: 12) {
				ZStack {
					Circle()
						.strokeBorder(selected ? Color.ink : StorePalette.ink3, lineWidth: 2)
						.frame(width: 22, height: 22)
					if selected {
						Circle().fill(Color.ink).frame(width: 10, height: 10)
					}
				}
				VStack(alignment: .leading, spacing: 0) {
					Text(title)
						.font(.headline)
						.foregroundStyle(Color.ink)
					Text(subtitle)
						.font(.footnote)
						.foregroundStyle(Color.ink2)
				}
				.frame(maxWidth: .infinity, alignment: .leading)
				if let badge {
					Text(badge)
						.font(.caption2.weight(.heavy))
						.textCase(.uppercase)
						.foregroundStyle(Color.navy)
						.padding(.horizontal, 10)
						.padding(.vertical, 4)
						.background(Color.marker, in: .capsule)
				}
			}
			.padding(.vertical, 14)
			.padding(.horizontal, 16)
			.background(Color.surface, in: .rect(cornerRadius: 20))
			.overlay {
				RoundedRectangle(cornerRadius: 20)
					.strokeBorder(selected ? Color.ink : StorePalette.line, lineWidth: selected ? 2 : 1)
			}
			.contentShape(.rect(cornerRadius: 20))
		}
		.buttonStyle(.plain)
		.accessibilityAddTraits(selected ? .isSelected : [])
	}
}

private struct FooterLink: View {
	let label: String
	let action: () -> Void

	var body: some View {
		Button(action: action) {
			Text(label)
				.font(.footnote.weight(.bold))
				.foregroundStyle(Color.ink)
				.padding(.horizontal, 10)
				.frame(minHeight: 44)
		}
		.buttonStyle(.plain)
		.accessibilityAddTraits(.isLink)
	}
}

#Preview {
	NavigationStack { PlusScreen() }
		.environment(PurchaseStore())
		.environment(AgeStore())
}
