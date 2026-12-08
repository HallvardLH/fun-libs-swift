import Foundation
import SwiftUI

/// Full-screen "writing your story" while the AI writes it (about 15 seconds), with steps that move on
/// every few seconds. Like the `Writing` part of the Expo app's `(tabs)/ai.tsx`.
struct AIWritingView: View {
	let idea: String
	let onCancel: () -> Void

	@Environment(\.str) private var str
	@State private var step = 0

	/// Highlighter marks behind the text: x, y, width, opacity.
	private static let marks: [(CGFloat, CGFloat, CGFloat, Double)] = [
		(40, 120, 180, 0.08),
		(220, 170, 110, 0.06),
		(70, 220, 90, 0.4),
		(180, 270, 150, 0.06),
	]

	var body: some View {
		let steps = str.ai.steps
		VStack(alignment: .leading, spacing: 18) {
			HStack {
				Spacer()
				Button(str.common.cancel, action: onCancel)
					.buttonStyle(.glass)
					.foregroundStyle(.white)
			}
			.padding(.top, 8)

			Spacer(minLength: 0)

			Text(str.ai.aboutSeconds)
				.font(.caption.weight(.heavy))
				.textCase(.uppercase)
				.foregroundStyle(EditorColors.heroMuted)
			Text(heading)
				.font(.system(size: 42, weight: .heavy, design: .serif))
				.accessibilityAddTraits(.isHeader)
			if steps.indices.contains(step) {
				Text(steps[step])
					.font(.system(size: 17))
					.foregroundStyle(EditorColors.heroMuted)
					.contentTransition(.opacity)
					.animation(.smooth, value: step)
			}
			VStack(alignment: .leading, spacing: 6) {
				Text(str.common.yourIdea)
					.font(.caption.weight(.heavy))
					.textCase(.uppercase)
					.foregroundStyle(EditorColors.heroMuted)
				Text(idea)
					.font(.system(size: 16, design: .serif))
					.lineSpacing(5)
					.foregroundStyle(.white)
			}
			.padding(.vertical, 16)
			.padding(.horizontal, 18)
			.frame(maxWidth: .infinity, alignment: .leading)
			.background(Color.white.opacity(0.08), in: .rect(cornerRadius: 20))
			HStack(spacing: 6) {
				ForEach(steps.indices, id: \.self) { index in
					Capsule()
						.fill(index <= step ? Color.marker : Color.white.opacity(0.15))
						.frame(height: 6)
				}
			}
			.animation(.smooth, value: step)
		}
		.padding(.horizontal, 28)
		.padding(.bottom, 48)
		.frame(maxWidth: 560)
		.frame(maxWidth: .infinity, maxHeight: .infinity)
		.background {
			ZStack(alignment: .topLeading) {
				EditorColors.welcome
				ForEach(Self.marks.indices, id: \.self) { index in
					let mark = Self.marks[index]
					Capsule()
						.fill(Color.marker.opacity(mark.3))
						.frame(width: mark.2, height: 16)
						.offset(x: mark.0, y: mark.1)
				}
			}
			.ignoresSafeArea()
			.accessibilityHidden(true)
		}
		.toolbar(.hidden, for: .navigationBar)
		.environment(\.colorScheme, .dark)
		.accessibilityElement(children: .contain)
		.task {
			let count = str.ai.steps.count
			while !Task.isCancelled, step < count - 1 {
				try? await Task.sleep(for: .seconds(3.5))
				if Task.isCancelled { return }
				step = min(step + 1, count - 1)
			}
		}
	}

	/// "Writing your" with "story" in highlighter.
	private var heading: AttributedString {
		var lead = AttributedString(str.ai.writingYour + " ")
		lead.swiftUI.foregroundColor = .white
		var story = AttributedString(" " + str.ai.story + " ")
		story.swiftUI.foregroundColor = Color.navy
		story.swiftUI.backgroundColor = Color.marker
		return lead + story
	}
}
