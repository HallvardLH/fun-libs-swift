import Foundation
import SwiftUI

/// "Write with AI" in the editor: writes a new story from an idea and opens it in the editor as a draft.
/// Like the Expo app's `components/GenerateSheet.tsx`.
struct GenerateSheet: View {
	/// Called after the story is in the editor and the sheet has closed.
	let onReady: () -> Void

	@Environment(EditorStore.self) private var editor
	@Environment(SessionStore.self) private var session
	@Environment(LanguageSettings.self) private var languages
	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str
	@Environment(\.dismiss) private var dismiss

	@State private var ai = AIStore.shared
	@State private var idea = ""
	@State private var kidFriendly = false
	@State private var busy = false
	/// Shown in the sheet, where it can be seen.
	@State private var error: String?

	var body: some View {
		let status = ai.status
		let none = status?.left == 0

		NavigationStack {
			ScrollView {
				VStack(alignment: .leading, spacing: 14) {
					Text(str.generate.intro)
						.font(.subheadline)
						.foregroundStyle(Color.ink2)

					VStack(alignment: .leading, spacing: 6) {
						Text(str.generate.storyIdea)
							.font(.subheadline.weight(.bold))
							.foregroundStyle(Color.ink)
						TextField(str.generate.placeholder, text: $idea, axis: .vertical)
							.lineLimit(4...8)
							.font(.body)
							.foregroundStyle(Color.ink)
							.padding(14)
							.frame(minHeight: 96, alignment: .topLeading)
							.background(Color.surface, in: .rect(cornerRadius: 16))
							.onChange(of: idea) { _, value in
								if value.count > AIService.maxIdeaLength { idea = String(value.prefix(AIService.maxIdeaLength)) }
							}
					}

					EditorChipFlow {
						ForEach(str.generate.ideaExamples, id: \.self) { example in
							EditorChip(label: example) { idea = example }
						}
					}

					EditorToggleRow(label: str.common.kidFriendly, sub: str.generate.kidFriendlySub, isOn: $kidFriendly)

					if let error { EditorErrorNote(message: error) }

					if none && status?.plus != true {
						Button(action: openPlus) {
							Label(str.common.seePlus, systemImage: "sparkles")
								.font(.headline)
								.frame(maxWidth: .infinity)
								.padding(.vertical, 6)
						}
						.buttonStyle(.glassProminent)
						.tint(Color.marker)
						.foregroundStyle(Color.navy)
					} else {
						Button {
							Task { await generate() }
						} label: {
							Group {
								if busy {
									ProgressView().tint(Color.navy)
								} else {
									Label(none ? str.generate.noneLeft : str.generate.write, systemImage: "sparkles")
								}
							}
							.font(.headline)
							.frame(maxWidth: .infinity)
							.padding(.vertical, 6)
						}
						.buttonStyle(.glassProminent)
						.tint(Color.marker)
						.foregroundStyle(Color.navy)
						.disabled(none || busy)
					}

					if let status, !status.plus {
						AIPlusNudge(left: status.left, action: openPlus)
					}
					if busy {
						Text(str.generate.takesAbout)
							.font(.footnote)
							.foregroundStyle(Color.ink2)
							.frame(maxWidth: .infinity)
							.multilineTextAlignment(.center)
					}
					Text(str.common.ideaSentToOpenAI)
						.font(.caption)
						.foregroundStyle(EditorColors.ink3)
						.frame(maxWidth: .infinity)
						.multilineTextAlignment(.center)
				}
				.padding(20)
			}
			.scrollDismissesKeyboard(.interactively)
			.background(Color.ground)
			.navigationTitle(str.generate.title)
			.navigationBarTitleDisplayMode(.inline)
			.toolbar {
				ToolbarItem(placement: .topBarTrailing) {
					Button(str.common.close, systemImage: "xmark") { dismiss() }
				}
			}
		}
		.presentationDetents([.large])
		.interactiveDismissDisabled(busy)
		.task {
			await ai.loadStatus(userID: session.userID, isGuest: session.isGuest, language: languages.language, strings: str)
		}
	}

	private func openPlus() {
		dismiss()
		router.push(.plus)
	}

	private func generate() async {
		let trimmed = idea.trimmingCharacters(in: .whitespacesAndNewlines)
		guard trimmed.count >= 3 else {
			error = str.generate.describe
			return
		}
		error = nil
		busy = true
		defer { busy = false }
		let language = languages.language
		do {
			let lib = try await AIService.generate(
				AIRequest(idea: trimmed, kidFriendly: kidFriendly, length: .medium, language: language),
				appLanguage: language,
				strings: str
			)
			ai.updateStatus(after: lib)
			editor.openGenerated(title: lib.title, body: lib.text, kidFriendly: kidFriendly, language: language)
			idea = ""
			dismiss()
			onReady()
		} catch {
			if let generateError = error as? GenerateError, generateError.left != nil {
				await ai.loadStatus(userID: session.userID, isGuest: session.isGuest, language: languages.language, strings: str, force: true)
			}
			self.error = (error as? GenerateError)?.message ?? str.generate.couldntWrite
		}
	}
}
