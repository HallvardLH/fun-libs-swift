import Foundation
import JavaScriptCore
import SwiftUI

/// The big Fun Libs Plus card: what it includes and a way to the subscription screen.
/// Like the Expo app's `components/PlusCard.tsx`; the store, the AI tab and the menu use it.
struct PlusCard: View {
	var title: String?
	var eyebrow: String = "Fun Libs Plus"

	@Environment(\.str) private var str
	@Environment(AppRouter.self) private var router

	var body: some View {
		VStack(alignment: .leading, spacing: 12) {
			StoreEyebrow(text: eyebrow, systemImage: "sparkles")
			Text(title ?? str.plus.neverRunOut)
				.font(.system(size: 26, weight: .heavy, design: .rounded))
				.foregroundStyle(.white)
			VStack(alignment: .leading, spacing: 8) {
				ForEach(str.plus.cardBullets(PurchaseService.plusAILimit), id: \.self) { bullet in
					StoreCheck(label: bullet)
				}
			}
			.padding(.vertical, 2)
			Button {
				router.push(.plus)
			} label: {
				Label(str.common.seePlus, systemImage: "sparkles")
					.font(.headline)
					.frame(maxWidth: .infinity)
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)
			.controlSize(.large)
		}
		.padding(20)
		.frame(maxWidth: .infinity, alignment: .leading)
		.background {
			HeroBackground(marks: [(230, 22, 140, 0.12), (270, 52, 90, 0.08)], markHeight: 16)
		}
		.clipShape(.rect(cornerRadius: 28))
	}
}

/// Colours from the Expo app's theme tokens that only the store screens use.
enum StorePalette {
	/// The dark hero cards (`hero`).
	static let hero = Color(light: 0x12213F, dark: 0x1E2A47)
	static let surface2 = Color(light: 0xF7F8FC, dark: 0x1B2640)
	static let line = Color(light: 0xE1E5EE, dark: 0x27324D)
	static let ink3 = Color(light: 0x6B7590, dark: 0x8C98B3)
	static let danger = Color(light: 0xB42318, dark: 0xFF8A80)
	static let dangerBackground = Color(light: 0xFDECEA, dark: 0x3A1A1F)
	/// Text on the pastel tints (`tintInk`).
	static let tintInk = Color(light: 0x12213F, dark: 0xEEF2FA)

	static let sky = Color(light: 0xD6E6FF, dark: 0x1D3254)
	static let mint = Color(light: 0xD3F0DE, dark: 0x163B2E)
	static let peach = Color(light: 0xFFE0D1, dark: 0x45291F)
	static let lilac = Color(light: 0xE6DDFF, dark: 0x2D2550)
	static let lemon = Color(light: 0xFFF2B8, dark: 0x3A3316)
	static let rose = Color(light: 0xFFDCE5, dark: 0x43202F)
	static let teal = Color(light: 0xCDEFEA, dark: 0x143936)
	static let red = Color(light: 0xFFD9D6, dark: 0x4A1F22)

	/// Each pack's tint, from the Expo app's `PACKS`.
	static func tint(_ pack: PackID) -> Color {
		switch pack {
		case .christmas: red
		case .halloween: peach
		case .thanksgiving, .sports: lemon
		case .newyear, .fairytales: lilac
		case .easter, .animals: mint
		case .romance, .birthday, .weddings: rose
		case .summer: teal
		case .historic, .scifi: sky
		}
	}
}

/// The marker-yellow pill at the top of the hero cards.
struct StoreEyebrow: View {
	let text: String
	let systemImage: String

	var body: some View {
		Label(text, systemImage: systemImage)
			.font(.caption.weight(.heavy))
			.textCase(.uppercase)
			.foregroundStyle(Color.navy)
			.padding(.horizontal, 10)
			.padding(.vertical, 4)
			.background(Color.marker, in: .capsule)
	}
}

/// A bullet with a marker-yellow tick, for the dark hero cards.
struct StoreCheck: View {
	let label: String

	var body: some View {
		HStack(spacing: 8) {
			Image(systemName: "checkmark")
				.font(.system(size: 11, weight: .heavy))
				.foregroundStyle(Color.navy)
				.frame(width: 22, height: 22)
				.background(Color.marker, in: .circle)
			Text(label)
				.font(.subheadline.weight(.semibold))
				.foregroundStyle(.white)
		}
	}
}

/// The dark hero background with a few faint highlighter strokes, like the Expo hero cards.
struct HeroBackground: View {
	/// x, y, width and opacity of each stroke.
	let marks: [(x: CGFloat, y: CGFloat, width: CGFloat, opacity: Double)]
	var markHeight: CGFloat = 20

	var body: some View {
		StorePalette.hero
			.overlay(alignment: .topLeading) {
				ZStack(alignment: .topLeading) {
					ForEach(marks.indices, id: \.self) { i in
						RoundedRectangle(cornerRadius: 8)
							.fill(Color.marker.opacity(marks[i].opacity))
							.frame(width: marks[i].width, height: markHeight)
							.offset(x: marks[i].x, y: marks[i].y)
					}
				}
				.accessibilityHidden(true)
			}
			.clipped()
	}
}

/// The Plus benefits, as (title, body) pairs.
enum StoreStrings {
	static func benefits(_ str: Strings) -> [(title: String, body: String)] {
		str.plus.benefits(PurchaseService.plusAILimit, PurchaseService.freeAILimit).compactMap { item in
			guard let title = item["title"], let body = item["body"] else { return nil }
			return (title, body)
		}
	}
}
