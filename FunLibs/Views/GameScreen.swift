import SwiftUI

/// Playing a story: one word at a time, with the story hidden, then the finished story.
struct GameScreen: View {
	let lib: Lib
	@State private var pointer = 0
	@State private var answers: [String]
	@State private var finished = false
	@FocusState private var fieldFocused: Bool

	init(lib: Lib) {
		self.lib = lib
		_answers = State(initialValue: Array(repeating: "", count: lib.prompts.count))
	}

	private var total: Int { lib.prompts.count }
	private var isLast: Bool { pointer >= total - 1 }
	private var prompt: String { total > 0 ? lib.prompts[pointer].label : "" }
	/// Hints and the wand are English-only for now, like the story feeds.
	private var isEnglish: Bool { (lib.languageCode ?? "en") == "en" }
	/// Looked up once per word, not on every keystroke: matching a prompt runs a few dozen regexes.
	@State private var help = ""
	@State private var canWand = false
	@State private var wandTaps = 0

	var body: some View {
		Group {
			if finished {
				StoryView(lib: lib, answers: answers) {
					answers = Array(repeating: "", count: total)
					pointer = 0
					withAnimation(.smooth) { finished = false }
				}
				.transition(.opacity.combined(with: .scale(scale: 0.98)))
			} else {
				prompting
			}
		}
		.background(Color.ground)
		.navigationBarTitleDisplayMode(.inline)
		.task { await SupabaseAPI.recordPlay(lib.id) }
		.onChange(of: pointer, initial: true) {
			help = isEnglish ? WordHints.describe(prompt) : ""
			canWand = isEnglish && WordHints.hasFill(prompt)
		}
	}

	private var prompting: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 18) {
				VStack(alignment: .leading, spacing: 6) {
					Text(lib.title)
						.font(.largeTitle.weight(.bold))
						.foregroundStyle(Color.ink)
					if let author = lib.authorUsername {
						Text("by \(author)")
							.font(.subheadline)
							.foregroundStyle(Color.ink2)
					}
				}
				if total > 0 {
					promptCard
				} else {
					ContentUnavailableView("This story has no blanks", systemImage: "questionmark.text.page")
				}
			}
			.padding(.horizontal, 20)
			.padding(.top, 6)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.scrollDismissesKeyboard(.never)
		.safeAreaInset(edge: .bottom) { controls }
		.onAppear { fieldFocused = true }
	}

	private var promptCard: some View {
		VStack(alignment: .leading, spacing: 14) {
			HStack {
				Text("Word \(pointer + 1) of \(total)")
					.font(.footnote.weight(.semibold))
					.textCase(.uppercase)
					.foregroundStyle(Color.ink2)
				Spacer()
				Label("Story hidden", systemImage: "eye.slash")
					.font(.footnote)
					.foregroundStyle(Color.ink2)
			}
			ProgressSegments(total: total, index: pointer)

			Text(LibEngine.displayPrompt(lib.prompts[pointer].label))
				.font(.system(size: 34, weight: .heavy, design: .rounded))
				.foregroundStyle(Color.navy)
				.padding(.horizontal, 10)
				.padding(.vertical, 2)
				.background(Color.marker, in: .rect(cornerRadius: 10))
				.id(pointer)

			if !help.isEmpty {
				Text(help)
					.font(.callout)
					.foregroundStyle(Color.ink2)
			}

			HStack(spacing: 10) {
				TextField(LibEngine.displayPrompt(lib.prompts[pointer].label), text: $answers[pointer])
					.font(.title3)
					.textInputAutocapitalization(.never)
					.submitLabel(isLast ? .done : .next)
					.focused($fieldFocused)
					.onSubmit { advance() }
					.padding(.horizontal, 16)
					.frame(height: 56)
					.background(Color.ground, in: .rect(cornerRadius: 16))

				if canWand {
					// The wand fills in a random word of the right kind.
					Button {
						answers[pointer] = WordHints.fill(prompt)
						wandTaps += 1
					} label: {
						Image(systemName: "wand.and.sparkles")
							.font(.title3.weight(.semibold))
							.frame(width: 44, height: 44)
					}
					.buttonStyle(.glass)
					.buttonBorderShape(.circle)
					.accessibilityLabel("Suggest a word")
					.sensoryFeedback(.selection, trigger: wandTaps)
				}
			}

			if canWand {
				Label("Stuck? Tap the wand for a random word.", systemImage: "lightbulb")
					.font(.footnote)
					.foregroundStyle(Color.ink2)
			}
		}
		.padding(20)
		.background(Color.surface, in: .rect(cornerRadius: 28))
		.shadow(color: Color.navy.opacity(0.08), radius: 14, y: 8)
	}

	/// Back and Next float on Liquid Glass above the content, and merge as they come together.
	private var controls: some View {
		GlassEffectContainer(spacing: 12) {
			HStack(spacing: 12) {
				Button {
					withAnimation(.smooth) { pointer -= 1 }
				} label: {
					Label("Back", systemImage: "chevron.left")
						.frame(maxWidth: .infinity, minHeight: 36)
				}
				.buttonStyle(.glass)
				.disabled(pointer == 0)

				Button {
					advance()
				} label: {
					Label(isLast ? "Finish" : "Next", systemImage: isLast ? "checkmark" : "chevron.right")
						.labelStyle(TrailingIconLabelStyle())
						.fontWeight(.bold)
						.frame(maxWidth: .infinity, minHeight: 36)
				}
				.buttonStyle(.glassProminent)
				.tint(Color.marker)
				.foregroundStyle(Color.navy)
			}
			.controlSize(.large)
		}
		.padding(.horizontal, 20)
		.padding(.bottom, 8)
		.frame(maxWidth: 560)
	}

	private func advance() {
		guard total > 0 else { return }
		if isLast {
			fieldFocused = false
			withAnimation(.smooth) { finished = true }
		} else {
			withAnimation(.smooth) { pointer += 1 }
			fieldFocused = true
		}
	}
}

/// Segments for short stories, a smooth bar for long ones, like the Expo app.
struct ProgressSegments: View {
	let total: Int
	let index: Int

	var body: some View {
		Group {
			if total > 12 {
				GeometryReader { geo in
					ZStack(alignment: .leading) {
						Capsule().fill(Color.track)
						Capsule().fill(Color.primaryInk)
							.frame(width: geo.size.width * CGFloat(index) / CGFloat(total))
						Capsule().fill(Color.marker)
							.frame(width: max(8, geo.size.width / CGFloat(total)))
							.offset(x: geo.size.width * CGFloat(index) / CGFloat(total))
					}
				}
				.frame(height: 8)
			} else {
				HStack(spacing: 4) {
					ForEach(0..<total, id: \.self) { i in
						Capsule()
							.fill(i < index ? Color.primaryInk : i == index ? Color.marker : Color.track)
							.frame(height: 6)
					}
				}
			}
		}
		.animation(.smooth, value: index)
		.accessibilityElement()
		.accessibilityLabel("Word \(index + 1) of \(total)")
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

#Preview {
	NavigationStack { GameScreen(lib: .sample) }
}
