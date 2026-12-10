import SwiftUI

/// Extra colours from the Expo app's tokens (`src/theme/tokens.ts`) used by the game screens.
enum GamePalette {
	static let sky = Color(light: 0xD6E6FF, dark: 0x1D3254)
	static let mint = Color(light: 0xD3F0DE, dark: 0x163B2E)
	static let peach = Color(light: 0xFFE0D1, dark: 0x45291F)
	static let lilac = Color(light: 0xE6DDFF, dark: 0x2D2550)
	static let lemon = Color(light: 0xFFF2B8, dark: 0x3A3316)
	static let rose = Color(light: 0xFFDCE5, dark: 0x43202F)
	static let teal = Color(light: 0xCDEFEA, dark: 0x143936)
	static let red = Color(light: 0xFFD9D6, dark: 0x4A1F22)
	/// Text on a tint.
	static let tintInk = Color.ink
	static let surface2 = Color(light: 0xF7F8FC, dark: 0x1B2640)
	static let ink3 = Color(light: 0x6B7590, dark: 0x8C98B3)
	static let line = Color(light: 0xE1E5EE, dark: 0x27324D)

	/// A stable tint for a story, picked from its id, like `tintFor`.
	static func tint(for id: Int) -> Color {
		let order = [sky, mint, peach, lilac, lemon, rose, teal, red]
		return order[abs(id) % order.count]
	}
}

/// The finished story with the filled-in words highlighted: in the highlighter yellow, or in each
/// party player's colour. Like the Expo app's `StoryText`.
struct StoryTextView: View {
	let lib: Lib
	let inputs: [String]
	/// A colour per prompt index (party mode); nil uses the highlighter.
	var wordColors: [Color?]? = nil
	var size: CGFloat = 19
	var lineLimit: Int? = nil

	var body: some View {
		Text(story)
			.font(.system(size: size, design: .serif))
			.lineSpacing(size * 0.6)
			.foregroundStyle(Color.ink)
			.lineLimit(lineLimit)
			.textSelection(.enabled)
			.frame(maxWidth: .infinity, alignment: .leading)
	}

	private var story: AttributedString {
		var result = AttributedString()
		for segment in LibEngine.segments(lib, answers: inputs) {
			switch segment {
			case .text(let text):
				result += AttributedString(text)
			case .word(let text, let promptIndex):
				var color: Color? = nil
				if let wordColors, promptIndex >= 0, promptIndex < wordColors.count { color = wordColors[promptIndex] }
				// A narrow space either side keeps the highlight from touching the letters. It's the
				// no-break kind, so a word that wraps takes its padding along instead of leaving a
				// sliver of yellow at the end of the line above.
				var piece = AttributedString("\u{202F}\(text)\u{202F}")
				piece.swiftUI.backgroundColor = color ?? Color.marker
				piece.swiftUI.foregroundColor = Color.navy
				piece.swiftUI.font = Font.system(size: size, weight: .semibold, design: .serif)
				result += piece
			}
		}
		return result
	}
}

/// A short message that drops in at the top and fades after a moment, like the Expo app's toasts.
struct GameToastModifier: ViewModifier {
	@Binding var message: String?

	func body(content: Content) -> some View {
		content
			.overlay(alignment: .top) {
				if let message {
					Text(message)
						.font(.subheadline.weight(.semibold))
						.foregroundStyle(Color.ink)
						.multilineTextAlignment(.center)
						.padding(.horizontal, 18)
						.padding(.vertical, 12)
						.glassEffect(.regular, in: .capsule)
						.padding(.horizontal, 20)
						.padding(.top, 8)
						.transition(.move(edge: .top).combined(with: .opacity))
						.onTapGesture { self.message = nil }
						.task(id: message) {
							try? await Task.sleep(for: .seconds(2.6))
							if !Task.isCancelled { self.message = nil }
						}
						.accessibilityAddTraits(.isStaticText)
				}
			}
			.animation(.smooth, value: message)
	}
}

extension View {
	/// Shows `message` as a toast; set it to show one.
	func gameToast(_ message: Binding<String?>) -> some View {
		modifier(GameToastModifier(message: message))
	}
}

/// "Remove ads", shown now and then on the finished story right after a full-screen ad.
struct RemoveAdsNudge: View {
	let action: () -> Void
	@Environment(\.str) private var str

	var body: some View {
		Button(action: action) {
			HStack(spacing: 10) {
				Text(str.story.removeAdsNudge)
					.font(.footnote)
					.foregroundStyle(GamePalette.tintInk)
					.multilineTextAlignment(.leading)
					.frame(maxWidth: .infinity, alignment: .leading)
				Label(str.store.removeAds, systemImage: "nosign")
					.labelStyle(.titleAndIcon)
					.font(.footnote.weight(.bold))
					.foregroundStyle(.white)
					.padding(.horizontal, 12)
					.frame(height: 34)
					.background(Color.navy, in: .capsule)
			}
			.padding(.leading, 14)
			.padding(.trailing, 8)
			.padding(.vertical, 6)
			.frame(minHeight: 48)
			.background(GamePalette.peach, in: .rect(cornerRadius: 16))
		}
		.buttonStyle(.plain)
		.accessibilityLabel("\(str.story.removeAdsNudge) \(str.store.removeAds)")
		.accessibilityAddTraits(.isLink)
	}
}

/// The free AI story count with a way to Fun Libs Plus. Like the Expo app's `PlusNudge`.
struct GamePlusNudge: View {
	let left: Int
	let action: () -> Void
	@Environment(\.str) private var str

	var body: some View {
		Button(action: action) {
			HStack(spacing: 10) {
				Text(message)
					.font(.footnote)
					.foregroundStyle(GamePalette.tintInk)
					.multilineTextAlignment(.leading)
					.frame(maxWidth: .infinity, alignment: .leading)
				HStack(spacing: 5) {
					Image(systemName: "sparkles").foregroundStyle(Color.marker)
					Text(str.plus.getPlus).foregroundStyle(.white)
				}
				.font(.footnote.weight(.bold))
				.padding(.horizontal, 12)
				.frame(height: 34)
				.background(Color.navy, in: .capsule)
			}
			.padding(.leading, 14)
			.padding(.trailing, 8)
			.padding(.vertical, 6)
			.frame(minHeight: 48)
			.background(GamePalette.lemon, in: .rect(cornerRadius: 16))
		}
		.buttonStyle(.plain)
		.accessibilityLabel(str.plus.nudgeLabel(left, API.gameFreeAILimit))
		.accessibilityAddTraits(.isLink)
	}

	private var message: AttributedString {
		guard left > 0 else { return AttributedString(str.ai.usedFree) }
		var bold = AttributedString(str.plus.nudgeLeft(left, API.gameFreeAILimit))
		bold.swiftUI.font = Font.footnote.bold()
		return bold + AttributedString(" " + str.plus.nudgeLeftRest)
	}
}

/// Title first, icon after: "Next ›".
struct TrailingIconLabelStyle: LabelStyle {
	func makeBody(configuration: Configuration) -> some View {
		HStack(spacing: 6) {
			configuration.title
			configuration.icon
		}
	}
}
