import SwiftUI

/// The finished story, with the player's words highlighted.
struct StoryView: View {
	let lib: Lib
	let answers: [String]
	let playAgain: () -> Void

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 18) {
				Text(lib.title)
					.font(.largeTitle.weight(.bold))
					.foregroundStyle(Color.ink)

				Text(story)
					.font(.system(.title3, design: .serif))
					.lineSpacing(8)
					.foregroundStyle(Color.ink)
					.textSelection(.enabled)
					.padding(22)
					.frame(maxWidth: .infinity, alignment: .leading)
					.background(Color.surface, in: .rect(cornerRadius: 28))
					.shadow(color: Color.navy.opacity(0.08), radius: 14, y: 8)
			}
			.padding(.horizontal, 20)
			.padding(.top, 6)
			.padding(.bottom, 24)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.toolbar {
			ToolbarItem(placement: .topBarTrailing) {
				ShareLink(item: "\(lib.title)\n\n\(LibEngine.storyText(lib, answers: answers))") {
					Label("Share", systemImage: "square.and.arrow.up")
				}
			}
		}
		.safeAreaInset(edge: .bottom) {
			Button(action: playAgain) {
				Label("Play again", systemImage: "arrow.counterclockwise")
					.fontWeight(.bold)
					.frame(maxWidth: .infinity, minHeight: 36)
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)
			.controlSize(.large)
			.padding(.horizontal, 20)
			.padding(.bottom, 8)
			.frame(maxWidth: 560)
		}
	}

	private var story: AttributedString {
		var result = AttributedString()
		for segment in LibEngine.segments(lib, answers: answers) {
			var piece = AttributedString(segment.text)
			if case .word = segment {
				piece.swiftUI.backgroundColor = Color.marker
				piece.swiftUI.foregroundColor = Color.navy
				piece.swiftUI.font = Font.system(.title3, design: .serif).bold()
			}
			result += piece
		}
		return result
	}
}

#Preview {
	NavigationStack {
		StoryView(lib: .sample, answers: ["Mia", "ugly", "otter", "pancakes"]) {}
	}
}
