import SwiftUI

/// A story in a feed: its title, the opening lines with the blanks marked, and who wrote it.
/// Cards are content, so they're solid; Liquid Glass is kept for the controls that float above them.
struct LibCard: View {
	let lib: Lib

	var body: some View {
		VStack(alignment: .leading, spacing: 10) {
			Text(lib.title)
				.font(.title3.weight(.bold))
				.foregroundStyle(Color.ink)
				.multilineTextAlignment(.leading)

			Text(previewText)
				.font(.callout)
				.foregroundStyle(Color.ink2)
				.lineLimit(3)
				.multilineTextAlignment(.leading)

			HStack(spacing: 14) {
				Label("\(lib.wordCount) words", systemImage: "pencil.line")
				Label(lib.plays.formatted(.number.notation(.compactName)), systemImage: "play.fill")
				if lib.likeCount > 0 {
					Label(lib.likeCount.formatted(.number.notation(.compactName)), systemImage: "heart.fill")
				}
				Spacer(minLength: 0)
				if let author = lib.authorUsername {
					Text(author).lineLimit(1)
				}
			}
			.font(.caption.weight(.semibold))
			.foregroundStyle(Color.ink2)
			.labelStyle(.titleAndIcon)
		}
		.padding(18)
		.frame(maxWidth: .infinity, alignment: .leading)
		.background(Color.surface, in: .rect(cornerRadius: 24))
		.shadow(color: Color.navy.opacity(0.08), radius: 14, y: 8)
		.accessibilityElement(children: .combine)
	}

	/// The opening with each blank drawn as a highlighter stripe.
	private var previewText: AttributedString {
		var result = AttributedString()
		for piece in LibEngine.preview(lib) {
			if let text = piece {
				result += AttributedString(text)
			} else {
				var blank = AttributedString("\u{2007}\u{2007}\u{2007}\u{2007}\u{2007}")
				blank.swiftUI.backgroundColor = Color.marker
				result += blank
			}
		}
		result += AttributedString("…")
		return result
	}
}

#Preview {
	LibCard(lib: .sample).padding()
}
