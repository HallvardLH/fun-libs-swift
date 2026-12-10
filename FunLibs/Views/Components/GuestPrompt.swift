import SwiftUI

/// What a guest sees on a tab that needs an account (Create, AI, Profile): what the tab lets you do,
/// then Create a free account and Sign in. The buttons sit a fixed distance above the tab bar, so they
/// line up across the three tabs however long each tab's text is; the text sits just above them.
struct GuestPrompt: View {
	struct Feature {
		let systemImage: String
		let text: String
	}

	let systemImage: String
	let title: String
	let features: [Feature]

	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str

	var body: some View {
		GeometryReader { proxy in
			ScrollView {
				VStack(alignment: .leading, spacing: 0) {
					Spacer(minLength: 0)
					content
					buttons
						.padding(.top, 24)
				}
				.padding(.horizontal, 24)
				.padding(.top, 24)
				.padding(.bottom, Self.buttonsAboveTabBar)
				.frame(maxWidth: 560)
				.frame(maxWidth: .infinity, minHeight: proxy.size.height)
			}
		}
		.background(Color.ground)
	}

	/// Space between Sign in and the tab bar, the same on every tab.
	private static let buttonsAboveTabBar: CGFloat = 120

	private var content: some View {
		VStack(alignment: .leading, spacing: 16) {
			Image(systemName: systemImage)
				.font(.system(size: 52, weight: .semibold))
				.foregroundStyle(Color.ink)
				.accessibilityHidden(true)
			Text(title)
				.font(.largeTitle.weight(.heavy))
				.foregroundStyle(Color.ink)
				.accessibilityAddTraits(.isHeader)
			VStack(alignment: .leading, spacing: 14) {
				ForEach(features, id: \.text) { feature in
					HStack(spacing: 12) {
						Image(systemName: feature.systemImage)
							.font(.body.weight(.semibold))
							.foregroundStyle(Color.navy)
							.frame(width: 32, height: 32)
							.background(Color.marker, in: .circle)
							.accessibilityHidden(true)
						Text(feature.text)
							.font(.body)
							.foregroundStyle(Color.ink2)
							.fixedSize(horizontal: false, vertical: true)
					}
				}
			}
			.padding(.top, 4)
		}
	}

	private var buttons: some View {
		VStack(spacing: 12) {
			Button {
				router.push(.signUp)
			} label: {
				Text(str.common.createFreeAccount)
					.font(.headline)
					.frame(maxWidth: .infinity)
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)

			Button {
				router.push(.signIn)
			} label: {
				Text(str.common.signIn)
					.font(.headline)
					.frame(maxWidth: .infinity)
			}
			.buttonStyle(.glass)
		}
		.controlSize(.large)
	}
}

extension GuestPrompt {
	static func create(_ str: Strings) -> GuestPrompt {
		let text = GuestStrings.forLanguage(str.language)
		return GuestPrompt(
			systemImage: "pencil.and.scribble",
			title: text.createTitle,
			features: zip(["square.and.pencil", "person.2.fill", "tray.and.arrow.down.fill"], text.create).map(Feature.init)
		)
	}

	static func ai(_ str: Strings) -> GuestPrompt {
		let text = GuestStrings.forLanguage(str.language)
		return GuestPrompt(
			systemImage: "sparkles",
			title: text.aiTitle,
			features: zip(["text.bubble.fill", "wand.and.stars", "gift.fill"], text.aiLines(freeLimit: AIService.freeLimit)).map(Feature.init)
		)
	}

	static func profile(_ str: Strings) -> GuestPrompt {
		let text = GuestStrings.forLanguage(str.language)
		return GuestPrompt(
			systemImage: "person.crop.circle.badge.plus",
			title: str.profile.yourProfile,
			features: zip(["chart.bar.fill", "heart.fill", "paintpalette.fill"], text.profile).map(Feature.init)
		)
	}
}
