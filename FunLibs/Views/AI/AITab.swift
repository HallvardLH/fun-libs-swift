import Foundation
import SwiftUI

/// The AI story maker: describe a story, it gets written, and you go straight to filling in the words.
/// Like the Expo app's `(tabs)/ai.tsx`.
struct AITab: View {
	@Environment(SessionStore.self) private var session
	@Environment(LanguageSettings.self) private var languages
	@Environment(PurchaseStore.self) private var purchases
	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str
	@Environment(\.locale) private var locale

	@State private var ai = AIStore.shared
	@State private var idea = ""
	@State private var length: StoryLength = .medium
	@State private var kidFriendly = false
	@State private var writing: AIRequest?
	@State private var error: String?
	/// Each write gets a number; cancelling moves it on, so a cancelled write's result is ignored.
	@State private var generation = 0

	var body: some View {
		Group {
			if let writing {
				AIWritingView(idea: writing.idea) {
					generation += 1
					self.writing = nil
				}
			} else if session.isGuest {
				guestView
			} else {
				makerView
			}
		}
		.task(id: session.userID) {
			await loadStatus()
		}
		.onChange(of: purchases.plus) {
			Task { await loadStatus(force: true) }
		}
		.onChange(of: router.aiRetry, initial: true) { _, requested in
			if requested { handleRetry() }
		}
	}

	// MARK: - Guests

	private var guestView: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 16) {
				AIHeading()
				Text(str.ai.guestBody(AIService.freeLimit))
					.font(.body)
					.foregroundStyle(Color.ink2)
				GlassEffectContainer(spacing: 10) {
					VStack(spacing: 10) {
						Button {
							router.push(.signUp)
						} label: {
							Text(str.common.createFreeAccount)
								.font(.headline)
								.frame(maxWidth: .infinity)
								.padding(.vertical, 6)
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
								.padding(.vertical, 6)
						}
						.buttonStyle(.glass)
						.foregroundStyle(Color.ink)
					}
				}
			}
			.padding(.horizontal, 20)
			.padding(.top, 6)
			.padding(.bottom, 24)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.navigationBarTitleDisplayMode(.inline)
	}

	// MARK: - Maker

	private var makerView: some View {
		let status = ai.status
		let outOfStories = status?.left == 0

		return ScrollView {
			VStack(alignment: .leading, spacing: 16) {
				AIHeading()
				if outOfStories {
					// A declined idea still uses up a story, so say why when it was the last one.
					if let error { EditorErrorNote(message: error) }
					AIPlusCard(
						eyebrow: status?.plus == true ? "Fun Libs Plus" : str.ai.freeUsed,
						title: status?.plus == true ? str.ai.usedPlus : str.ai.usedFree
					)
				} else {
					form(status: status)
				}
				if !ai.stories.isEmpty {
					VStack(alignment: .leading, spacing: 10) {
						Text(outOfStories ? str.ai.playAgain : str.ai.yourStories)
							.font(.title3.weight(.bold))
							.foregroundStyle(Color.ink)
						ForEach(ai.stories) { story in
							AIStoryRow(story: story, locale: locale) { play(story) }
						}
					}
					.padding(.top, 6)
				}
			}
			.padding(.horizontal, 20)
			.padding(.top, 6)
			.padding(.bottom, 24)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.scrollDismissesKeyboard(.interactively)
		.background(Color.ground)
		.navigationBarTitleDisplayMode(.inline)
	}

	@ViewBuilder
	private func form(status: AIStatus?) -> some View {
		VStack(alignment: .leading, spacing: 6) {
			Text(str.common.yourIdea)
				.font(.caption.weight(.heavy))
				.textCase(.uppercase)
				.foregroundStyle(EditorColors.ink3)
			TextField(str.ai.ideaPlaceholder, text: $idea, axis: .vertical)
				.lineLimit(3...8)
				.font(.system(size: 17))
				.foregroundStyle(Color.ink)
				.frame(minHeight: 76, alignment: .topLeading)
				.accessibilityLabel(str.common.yourIdea)
				.onChange(of: idea) { _, value in
					if value.count > AIService.maxIdeaLength { idea = String(value.prefix(AIService.maxIdeaLength)) }
				}
			Text("\(idea.count)/\(AIService.maxIdeaLength)")
				.font(.caption)
				.foregroundStyle(EditorColors.ink3)
				.frame(maxWidth: .infinity, alignment: .trailing)
		}
		.padding(.vertical, 16)
		.padding(.horizontal, 18)
		.background(Color.surface, in: .rect(cornerRadius: 24))
		.shadow(color: Color.navy.opacity(0.08), radius: 14, y: 8)

		VStack(alignment: .leading, spacing: 8) {
			Text(str.ai.needIdea)
				.font(.subheadline.weight(.bold))
				.foregroundStyle(Color.ink)
			EditorChipFlow {
				ForEach(str.generate.ideaExamples, id: \.self) { example in
					EditorChip(label: example) { idea = example }
				}
			}
		}

		VStack(alignment: .leading, spacing: 8) {
			HStack(alignment: .firstTextBaseline) {
				Text(str.ai.length)
					.font(.subheadline.weight(.bold))
					.foregroundStyle(Color.ink)
				Spacer()
				Text(lengthHint(length))
					.font(.footnote)
					.foregroundStyle(Color.ink2)
			}
			Picker(str.ai.length, selection: $length) {
				ForEach(StoryLength.allCases, id: \.self) { option in
					Text(lengthLabel(option)).tag(option)
				}
			}
			.pickerStyle(.segmented)
			.labelsHidden()
		}

		EditorToggleRow(label: str.common.kidFriendly, sub: str.ai.kidFriendlySub, isOn: $kidFriendly)

		if let error { EditorErrorNote(message: error) }

		Button {
			generate(AIRequest(idea: idea.trimmingCharacters(in: .whitespacesAndNewlines), kidFriendly: kidFriendly, length: length, language: languages.language))
		} label: {
			Label(str.ai.make, systemImage: "sparkles")
				.font(.headline)
				.frame(maxWidth: .infinity)
				.padding(.vertical, 8)
		}
		.buttonStyle(.glassProminent)
		.tint(Color.marker)
		.foregroundStyle(Color.navy)
		.disabled(ai.statusLoading)

		if let status {
			if status.plus {
				Text(str.ai.leftThisMonth(status.left, status.limit))
					.font(.footnote)
					.foregroundStyle(Color.ink2)
					.frame(maxWidth: .infinity)
					.multilineTextAlignment(.center)
			} else {
				AIPlusNudge(left: status.left) { router.push(.plus) }
			}
		}

		Text(str.common.ideaSentToOpenAI)
			.font(.caption)
			.foregroundStyle(EditorColors.ink3)
			.frame(maxWidth: .infinity)
			.multilineTextAlignment(.center)
	}

	private func lengthLabel(_ length: StoryLength) -> String {
		switch length {
		case .short: str.ai.lengths.short.label
		case .medium: str.ai.lengths.medium.label
		case .long: str.ai.lengths.long.label
		}
	}

	private func lengthHint(_ length: StoryLength) -> String {
		switch length {
		case .short: str.ai.lengths.short.hint
		case .medium: str.ai.lengths.medium.hint
		case .long: str.ai.lengths.long.hint
		}
	}

	// MARK: - Actions

	private func loadStatus(force: Bool = false) async {
		await ai.loadStatus(userID: session.userID, isGuest: session.isGuest, language: languages.language, strings: str, force: force)
	}

	private func play(_ story: AIStory) {
		router.push(.play(AIService.lib(story), mode: .ai))
	}

	/// "Write a different one" from the game comes back to this tab; write another from the last request.
	private func handleRetry() {
		guard router.aiRetry else { return }
		router.aiRetry = false
		guard let last = ai.last, !session.isGuest else { return }
		idea = last.idea
		length = last.length
		kidFriendly = last.kidFriendly
		generate(last)
	}

	private func generate(_ request: AIRequest) {
		guard request.idea.trimmingCharacters(in: .whitespacesAndNewlines).count >= 3 else {
			error = str.generate.describe
			return
		}
		error = nil
		writing = request
		generation += 1
		let id = generation
		Task { await write(request, id: id) }
	}

	/// Writes the story while the Writing screen shows, then starts the game.
	private func write(_ request: AIRequest, id: Int) async {
		do {
			let lib = try await AIService.generate(request, appLanguage: languages.language, strings: str)
			ai.updateStatus(after: lib)
			guard generation == id else { return }
			let story = ai.add(request, title: lib.title, text: lib.text)
			writing = nil
			play(story)
		} catch {
			if let generateError = error as? GenerateError, generateError.left != nil {
				Task { await loadStatus(force: true) }
			}
			guard generation == id else { return }
			self.error = (error as? GenerateError)?.message ?? str.generate.couldntWrite
			writing = nil
		}
	}
}

// MARK: - Parts

private struct AIHeading: View {
	@Environment(\.str) private var str

	var body: some View {
		VStack(alignment: .leading, spacing: 4) {
			Label(str.ai.eyebrow, systemImage: "sparkles")
				.font(.caption.weight(.heavy))
				.textCase(.uppercase)
				.foregroundStyle(Color.ink2)
			Text(str.ai.heading)
				.font(.largeTitle.weight(.heavy))
				.foregroundStyle(Color.ink)
				.accessibilityAddTraits(.isHeader)
		}
		.frame(maxWidth: .infinity, alignment: .leading)
	}
}

private struct AIStoryRow: View {
	let story: AIStory
	let locale: Locale
	let action: () -> Void
	@Environment(\.str) private var str

	var body: some View {
		let words = LibEngine.parse(story.text).prompts.count
		Button(action: action) {
			HStack(spacing: 14) {
				Text(editorStoryInitial(story.title))
					.font(.system(size: 20, weight: .bold, design: .serif))
					.foregroundStyle(EditorColors.tintInk)
					.frame(width: 48, height: 48)
					.background(EditorColors.tint(for: story.id), in: .rect(cornerRadius: 15))
				VStack(alignment: .leading, spacing: 2) {
					Text(story.title)
						.font(.headline)
						.foregroundStyle(Color.ink)
						.lineLimit(1)
					Text(str.ai.storyRow(words, editorTimeAgo(story.createdAt, locale: locale)))
						.font(.footnote)
						.foregroundStyle(Color.ink2)
				}
				.frame(maxWidth: .infinity, alignment: .leading)
				Image(systemName: "play.fill")
					.foregroundStyle(Color.ink)
			}
			.padding(14)
			.background(Color.surface, in: .rect(cornerRadius: 22))
			.shadow(color: Color.navy.opacity(0.08), radius: 14, y: 8)
			.contentShape(.rect)
		}
		.buttonStyle(.plain)
		.accessibilityLabel(str.common.playTitle(story.title))
	}
}
