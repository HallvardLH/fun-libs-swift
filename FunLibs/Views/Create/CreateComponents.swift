import Foundation
import SwiftUI

/// Extra colours for the editor and the AI tab, from the Expo app's tokens (`src/theme/tokens.ts`).
enum EditorColors {
	static let ink3 = Color(light: 0x6B7590, dark: 0x8C98B3)
	static let line = Color(light: 0xE1E5EE, dark: 0x27324D)
	static let danger = Color(light: 0xB42318, dark: 0xFF8A80)
	static let dangerBackground = Color(light: 0xFDECEA, dark: 0x3A1A1F)
	static let tintInk = Color(light: 0x12213F, dark: 0xEEF2FA)
	static let lemon = Color(light: 0xFFF2B8, dark: 0x3A3316)
	static let hero = Color(light: 0x12213F, dark: 0x1E2A47)
	static let welcome = Color(light: 0x12213F, dark: 0x0B1220)
	static let heroMuted = Color(hex: 0xC9D2E6)

	/// sky, mint, peach, lilac, lemon, rose, teal, red: the tints story tiles cycle through.
	static let tints: [Color] = [
		Color(light: 0xD6E6FF, dark: 0x1D3254),
		Color(light: 0xD3F0DE, dark: 0x163B2E),
		Color(light: 0xFFE0D1, dark: 0x45291F),
		Color(light: 0xE6DDFF, dark: 0x2D2550),
		Color(light: 0xFFF2B8, dark: 0x3A3316),
		Color(light: 0xFFDCE5, dark: 0x43202F),
		Color(light: 0xCDEFEA, dark: 0x143936),
		Color(light: 0xFFD9D6, dark: 0x4A1F22),
	]

	/// The tile tint for a story, like the Expo app's `tintFor`.
	static func tint(for id: String) -> Color {
		let n = id.unicodeScalars.reduce(0) { $0 + Int($1.value) }
		return tints[abs(n) % tints.count]
	}
}

/// The first letter of a title, skipping a leading "The ", for story tiles.
func editorStoryInitial(_ title: String) -> String {
	let trimmed = title.replacing(#/^the /#.ignoresCase(), with: "")
	return trimmed.first.map { String($0).uppercased() } ?? "?"
}

/// "5 minutes ago" in the app language, like the Expo app's `timeAgo`.
func editorTimeAgo(_ date: Date, locale: Locale) -> String {
	let formatter = RelativeDateTimeFormatter()
	formatter.locale = locale
	formatter.unitsStyle = .full
	return formatter.localizedString(for: date, relativeTo: .now)
}

/// Chips that wrap onto as many lines as they need.
nonisolated struct EditorChipFlow: Layout {
	var spacing: CGFloat = 8

	func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
		let rows = arrange(width: proposal.width ?? .infinity, subviews: subviews)
		let width = rows.map(\.width).max() ?? 0
		let height = rows.map(\.height).reduce(0, +) + spacing * CGFloat(max(rows.count - 1, 0))
		return CGSize(width: proposal.width ?? width, height: height)
	}

	func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
		let rows = arrange(width: bounds.width, subviews: subviews)
		var y = bounds.minY
		for row in rows {
			var x = bounds.minX
			for index in row.indices {
				let size = subviews[index].sizeThatFits(.unspecified)
				subviews[index].place(at: CGPoint(x: x, y: y + (row.height - size.height) / 2), proposal: ProposedViewSize(size))
				x += size.width + spacing
			}
			y += row.height + spacing
		}
	}

	private struct Row {
		var indices: [Int] = []
		var width: CGFloat = 0
		var height: CGFloat = 0
	}

	private func arrange(width: CGFloat, subviews: Subviews) -> [Row] {
		var rows: [Row] = []
		var current = Row()
		for index in subviews.indices {
			let size = subviews[index].sizeThatFits(.unspecified)
			let needed = current.indices.isEmpty ? size.width : current.width + spacing + size.width
			if needed > width, !current.indices.isEmpty {
				rows.append(current)
				current = Row()
			}
			current.width = current.indices.isEmpty ? size.width : current.width + spacing + size.width
			current.height = max(current.height, size.height)
			current.indices.append(index)
		}
		if !current.indices.isEmpty { rows.append(current) }
		return rows
	}
}

/// A pill that can be tapped: idea examples, tags and blank types.
struct EditorChip: View {
	let label: String
	var systemImage: String?
	var selected = false
	let action: () -> Void

	var body: some View {
		Button(action: action) {
			HStack(spacing: 5) {
				if let systemImage {
					Image(systemName: systemImage).font(.caption.weight(.bold))
				}
				Text(label).font(.subheadline.weight(.semibold)).lineLimit(1)
			}
			.padding(.horizontal, 12)
			.frame(minHeight: 34)
			.foregroundStyle(selected ? Color.navy : Color.ink)
			.background(selected ? Color.marker : Color.track.opacity(0.6), in: .capsule)
			.contentShape(.capsule)
		}
		.buttonStyle(.plain)
		.accessibilityAddTraits(selected ? .isSelected : [])
	}
}

/// A red note with a warning icon, for errors shown in place.
struct EditorErrorNote: View {
	let message: String

	var body: some View {
		HStack(alignment: .top, spacing: 10) {
			Image(systemName: "exclamationmark.circle.fill")
				.foregroundStyle(EditorColors.danger)
			Text(message)
				.font(.subheadline.weight(.semibold))
				.foregroundStyle(EditorColors.danger)
				.frame(maxWidth: .infinity, alignment: .leading)
		}
		.padding(12)
		.background(EditorColors.dangerBackground, in: .rect(cornerRadius: 16))
		.accessibilityElement(children: .combine)
	}
}

/// A switch with a label and a line under it, like the Expo app's `Toggle`.
struct EditorToggleRow: View {
	let label: String
	let sub: String
	@Binding var isOn: Bool

	var body: some View {
		Toggle(isOn: $isOn) {
			VStack(alignment: .leading, spacing: 2) {
				Text(label).font(.body.weight(.semibold)).foregroundStyle(Color.ink)
				Text(sub).font(.footnote).foregroundStyle(Color.ink2)
			}
		}
		.tint(Color.navy)
		.padding(.vertical, 12)
		.padding(.horizontal, 16)
		.background(Color.surface, in: .rect(cornerRadius: 20))
	}
}

/// The free AI story count with a way to Fun Libs Plus. Shown to everyone without Plus.
struct AIPlusNudge: View {
	let left: Int
	let action: () -> Void
	@Environment(\.str) private var str

	var body: some View {
		Button(action: action) {
			HStack(spacing: 10) {
				Group {
					if left > 0 {
						Text("\(Text(str.plus.nudgeLeft(left, AIService.freeLimit)).bold()) \(str.plus.nudgeLeftRest)")
					} else {
						Text(str.ai.usedFree)
					}
				}
				.font(.footnote)
				.foregroundStyle(EditorColors.tintInk)
				.frame(maxWidth: .infinity, alignment: .leading)
				.multilineTextAlignment(.leading)

				Label(str.plus.getPlus, systemImage: "sparkles")
					.font(.footnote.weight(.bold))
					.foregroundStyle(.white)
					.padding(.horizontal, 12)
					.frame(height: 34)
					.background(Color.navy, in: .capsule)
			}
			.padding(.vertical, 6)
			.padding(.leading, 14)
			.padding(.trailing, 8)
			.frame(minHeight: 48)
			.background(EditorColors.lemon, in: .rect(cornerRadius: 16))
		}
		.buttonStyle(.plain)
		.accessibilityElement(children: .ignore)
		.accessibilityLabel(str.plus.nudgeLabel(left, AIService.freeLimit))
		.accessibilityAddTraits(.isLink)
	}
}

/// The big Fun Libs Plus card: what it includes and a way to the subscription screen.
struct AIPlusCard: View {
	var eyebrow = "Fun Libs Plus"
	var title: String?
	@Environment(\.str) private var str
	@Environment(AppRouter.self) private var router

	var body: some View {
		VStack(alignment: .leading, spacing: 12) {
			Label(eyebrow, systemImage: "sparkles")
				.font(.caption.weight(.heavy))
				.textCase(.uppercase)
				.foregroundStyle(Color.navy)
				.padding(.horizontal, 10)
				.padding(.vertical, 4)
				.background(Color.marker, in: .capsule)
			Text(title ?? str.plus.neverRunOut)
				.font(.title2.weight(.heavy))
				.foregroundStyle(.white)
			VStack(alignment: .leading, spacing: 8) {
				ForEach(bullets, id: \.self) { bullet in
					Label(bullet, systemImage: "checkmark.circle.fill")
						.font(.subheadline.weight(.semibold))
						.foregroundStyle(.white)
				}
			}
			.padding(.vertical, 2)
			Button {
				router.push(.plus)
			} label: {
				Label(str.common.seePlus, systemImage: "sparkles")
					.font(.headline)
					.frame(maxWidth: .infinity)
					.padding(.vertical, 6)
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)
		}
		.padding(20)
		.frame(maxWidth: .infinity, alignment: .leading)
		.background(EditorColors.hero, in: .rect(cornerRadius: 28))
	}

	private var bullets: [String] {
		str.plus.cardBullets(AIService.plusLimit)
	}
}
