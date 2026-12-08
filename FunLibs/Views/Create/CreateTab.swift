import Foundation
import SwiftUI

/// The Create tab: write a story with "(Blank)" words, test it and publish it. Guests are asked to make an
/// account first. Like the Expo app's `(tabs)/create.tsx`.
struct CreateTab: View {
	@Environment(SessionStore.self) private var session

	var body: some View {
		if session.isGuest {
			CreateGuestView()
		} else {
			StoryEditorView()
		}
	}
}

// MARK: - Guests

private struct CreateGuestView: View {
	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 12) {
				Image(systemName: "pencil.and.scribble")
					.font(.title2.weight(.bold))
					.foregroundStyle(Color.navy)
					.frame(width: 52, height: 52)
					.background(Color.marker, in: .rect(cornerRadius: 16))
				Text(str.create.guestTitle)
					.font(.largeTitle.weight(.heavy))
					.foregroundStyle(Color.ink)
					.padding(.top, 8)
					.accessibilityAddTraits(.isHeader)
				Text(str.create.guestBody)
					.font(.body)
					.foregroundStyle(Color.ink2)
				Button {
					router.push(.signUp)
				} label: {
					Text(str.common.createFreeAccount)
						.font(.headline)
						.frame(maxWidth: .infinity)
						.padding(.vertical, 8)
				}
				.buttonStyle(.glassProminent)
				.tint(Color.marker)
				.foregroundStyle(Color.navy)
				.padding(.top, 12)
			}
			.padding(.horizontal, 20)
			.padding(.vertical, 12)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.navigationBarTitleDisplayMode(.inline)
		.toolbar {
			ToolbarItem(placement: .topBarTrailing) {
				Button(str.common.signIn) { router.push(.signIn) }
			}
		}
	}
}

// MARK: - Editor

private struct StoryEditorView: View {
	@Environment(EditorStore.self) private var editor
	@Environment(SessionStore.self) private var session
	@Environment(LanguageSettings.self) private var languages
	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str

	private enum Field: Hashable { case title, body }

	@FocusState private var focus: Field?
	@State private var selection: TextSelection?
	@State private var publishOpen = false
	@State private var generateOpen = false
	@State private var errorMessage: String?
	@State private var toast: EditorToast?

	private static let maxTitle = 80

	/// Blanks go into the story, so the quick ones are in the language it's written in.
	private var storyLanguage: Language { editor.language ?? languages.language }
	private var editing: Bool { editor.editingID != nil }

	var body: some View {
		let parsed = LibEngine.parse(editor.body)
		let blanks = parsed.prompts.map { LibEngine.displayPrompt($0.label) }
		let missing = blanks.isEmpty ? 0 : LibEngine.lettersNeeded(Lib(id: 0, title: editor.title, parsedText: parsed.parsedText, prompts: parsed.prompts, languageCode: storyLanguage.rawValue))

		ScrollView {
			VStack(alignment: .leading, spacing: 12) {
				if focus == nil {
					header
					if !editing { draftsRow }
				}
				editorCard
				if missing > 0 {
					HStack(spacing: 8) {
						Image(systemName: "eye.slash")
						Text(str.create.lettersNeeded(missing))
							.font(.footnote.weight(.semibold))
							.frame(maxWidth: .infinity, alignment: .leading)
					}
					.foregroundStyle(EditorColors.danger)
					.padding(12)
					.background(EditorColors.dangerBackground, in: .rect(cornerRadius: 16))
				}
				if !blanks.isEmpty {
					EditorChipFlow {
						Text(str.counts.blanks(blanks.count))
							.font(.subheadline.weight(.bold))
							.foregroundStyle(Color.ink)
							.frame(height: 28)
						ForEach(Array(blanks.enumerated()), id: \.offset) { _, blank in
							Text(blank)
								.font(.footnote.weight(.semibold))
								.foregroundStyle(Color.navy)
								.padding(.horizontal, 10)
								.frame(height: 28)
								.background(Color.marker, in: .capsule)
						}
					}
				} else {
					blanksTip
				}
			}
			.padding(.horizontal, 20)
			.padding(.bottom, 12)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
			.animation(.smooth, value: focus == nil)
		}
		.scrollDismissesKeyboard(.interactively)
		.background(Color.ground)
		.safeAreaInset(edge: .bottom) {
			// Only while typing: with the keyboard closed the bar would just take room from the story.
			if focus != nil { addBlankBar }
		}
		.overlay(alignment: .top) {
			if let toast {
				EditorToastView(toast: toast)
					.padding(.top, 8)
					.transition(.move(edge: .top).combined(with: .opacity))
					.task(id: toast.id) {
						try? await Task.sleep(for: .seconds(3))
						if self.toast?.id == toast.id { self.toast = nil }
					}
			}
		}
		.animation(.smooth, value: toast?.id)
		.navigationBarTitleDisplayMode(.inline)
		.toolbar {
			if editing {
				ToolbarItem(placement: .topBarLeading) {
					Button(str.create.stopEditing, systemImage: "xmark") { editor.newStory() }
				}
			}
			ToolbarItem(placement: .topBarTrailing) {
				Button(str.create.testPlay, systemImage: "play.fill") { testPlay() }
			}
			ToolbarSpacer(.fixed, placement: .topBarTrailing)
			ToolbarItem(placement: .topBarTrailing) {
				Button {
					if check() { publishOpen = true }
				} label: {
					Label(editing ? str.common.save : str.common.publish, systemImage: "square.and.arrow.up")
						.labelStyle(.titleAndIcon)
				}
				.buttonStyle(.glassProminent)
				.tint(Color.marker)
				.foregroundStyle(Color.navy)
			}
		}
		.sheet(isPresented: $publishOpen) {
			PublishSheet(onTestPlay: testPlay)
		}
		.sheet(isPresented: $generateOpen) {
			GenerateSheet { toast = EditorToast(title: str.generate.ready, message: str.generate.readySub) }
		}
		.alert(str.common.error, isPresented: Binding(get: { errorMessage != nil }, set: { if !$0 { errorMessage = nil } }), presenting: errorMessage) { _ in
			Button(str.common.close, role: .cancel) {}
		} message: { message in
			Text(message)
		}
	}

	// MARK: Parts

	private var header: some View {
		VStack(alignment: .leading, spacing: 4) {
			Text(editing ? str.create.eyebrowEditing : str.create.eyebrowNew)
				.font(.caption.weight(.heavy))
				.textCase(.uppercase)
				.foregroundStyle(Color.ink2)
			Text(editing ? str.create.titleEditing : str.create.titleNew)
				.font(.largeTitle.weight(.heavy))
				.foregroundStyle(Color.ink)
				.accessibilityAddTraits(.isHeader)
		}
		.padding(.top, 4)
		.frame(maxWidth: .infinity, alignment: .leading)
	}

	private var draftsRow: some View {
		HStack(spacing: 8) {
			GlassEffectContainer(spacing: 8) {
				HStack(spacing: 8) {
					Button {
						router.push(.drafts)
					} label: {
						Label(str.create.drafts(editor.drafts.count), systemImage: "doc.text")
							.font(.subheadline.weight(.bold))
					}
					.buttonStyle(.glass)
					.foregroundStyle(Color.ink)
					.accessibilityAddTraits(.isLink)

					Button {
						generateOpen = true
					} label: {
						Label(str.create.writeWithAI, systemImage: "sparkles")
							.font(.subheadline.weight(.bold))
					}
					.buttonStyle(.glassProminent)
					.tint(Color.marker)
					.foregroundStyle(Color.navy)
				}
			}
			Spacer(minLength: 0)
			Label(editor.title.isEmpty && editor.body.isEmpty ? str.create.savesAsYouType : str.create.draftSaved, systemImage: "checkmark")
				.font(.footnote.weight(.semibold))
				.foregroundStyle(Color.ink2)
				.lineLimit(1)
				.minimumScaleFactor(0.8)
		}
		.padding(.bottom, 4)
	}

	private var editorCard: some View {
		VStack(alignment: .leading, spacing: 10) {
			Text(str.create.title)
				.font(.caption.weight(.heavy))
				.textCase(.uppercase)
				.foregroundStyle(EditorColors.ink3)
			TextField(str.common.untitledStory, text: Binding(
				get: { editor.title },
				set: { editor.setTitle(String($0.prefix(Self.maxTitle))) }
			))
			.font(.system(size: 28, weight: .bold, design: .serif))
			.foregroundStyle(Color.ink)
			.focused($focus, equals: .title)
			.submitLabel(.next)
			.onSubmit { focus = .body }
			.accessibilityLabel(str.create.title)

			Rectangle().fill(EditorColors.line).frame(height: 1)

			Text(str.create.story)
				.font(.caption.weight(.heavy))
				.textCase(.uppercase)
				.foregroundStyle(EditorColors.ink3)
			TextEditor(text: Binding(get: { editor.body }, set: { editor.setBody($0) }), selection: $selection)
				.font(.system(size: 18, design: .serif))
				.lineSpacing(8)
				.foregroundStyle(Color.ink)
				.scrollContentBackground(.hidden)
				.focused($focus, equals: .body)
				.frame(minHeight: 220)
				.padding(.horizontal, -5)
				.overlay(alignment: .topLeading) {
					if editor.body.isEmpty {
						Text(str.create.placeholder)
							.font(.system(size: 18, design: .serif))
							.lineSpacing(8)
							.foregroundStyle(EditorColors.ink3)
							.padding(.top, 8)
							.allowsHitTesting(false)
							.accessibilityHidden(true)
					}
				}
				.accessibilityLabel(str.create.storyText)
		}
		.padding(.vertical, 18)
		.padding(.horizontal, 20)
		.frame(maxWidth: .infinity, minHeight: 300, alignment: .topLeading)
		.background(Color.surface, in: .rect(cornerRadius: 28))
		.shadow(color: Color.navy.opacity(0.08), radius: 14, y: 8)
	}

	@ViewBuilder
	private var blanksTip: some View {
		if editor.hintCollapsed {
			Button {
				editor.setHintCollapsed(false)
			} label: {
				HStack(spacing: 8) {
					Image(systemName: "lightbulb")
					Text(str.create.howBlanksWork).font(.footnote.weight(.bold))
					Image(systemName: "chevron.down").font(.caption.weight(.bold))
				}
				.foregroundStyle(EditorColors.tintInk)
				.padding(.horizontal, 14)
				.frame(height: 36)
				.background(EditorColors.lemon, in: .capsule)
			}
			.buttonStyle(.plain)
			.accessibilityLabel(str.create.showHowBlanksWork)
		} else {
			Button {
				editor.setHintCollapsed(true)
			} label: {
				HStack(alignment: .top, spacing: 12) {
					Image(systemName: "lightbulb").font(.title3)
					Text("\(Text(str.create.howBlanksWorkLead).bold()) \(str.create.howBlanksWorkBody)")
						.font(.subheadline)
						.multilineTextAlignment(.leading)
						.frame(maxWidth: .infinity, alignment: .leading)
					Image(systemName: "chevron.up").font(.caption.weight(.bold)).padding(.top, 3)
				}
				.foregroundStyle(EditorColors.tintInk)
				.padding(.vertical, 14)
				.padding(.horizontal, 16)
				.background(EditorColors.lemon, in: .rect(cornerRadius: 20))
			}
			.buttonStyle(.plain)
			.accessibilityHint(str.create.foldsTip)
		}
	}

	private var addBlankBar: some View {
		HStack(spacing: 4) {
			Text(str.create.addBlank)
				.font(.footnote.weight(.bold))
				.foregroundStyle(Color.ink2)
				.padding(.leading, 16)
			ScrollView(.horizontal, showsIndicators: false) {
				HStack(spacing: 8) {
					ForEach(Strings(language: storyLanguage.rawValue).create.blankTypes, id: \.self) { type in
						EditorChip(label: type, systemImage: "plus") { insertBlank(type) }
					}
				}
				.padding(.horizontal, 8)
				.padding(.vertical, 8)
			}
		}
		.background(Color.surface)
		.overlay(alignment: .top) { Rectangle().fill(EditorColors.line).frame(height: 1) }
	}

	// MARK: Actions

	/// Puts "(Type)" at the cursor with spaces around it, like the Expo editor.
	private func insertBlank(_ type: String) {
		let body = editor.body
		var lower = body.count
		var upper = body.count
		if let selection, case .selection(let range) = selection.indices {
			let start = min(range.lowerBound, body.endIndex)
			let end = min(max(range.upperBound, start), body.endIndex)
			lower = body.distance(from: body.startIndex, to: start)
			upper = body.distance(from: body.startIndex, to: end)
		}
		let before = String(body.prefix(lower))
		let after = String(body.dropFirst(upper))
		let token = "(\(type))"
		let pad = before.last.map { $0.isWhitespace ? "" : " " } ?? ""
		let trailing = after.first.map { $0.isWhitespace || ".,!?;:".contains($0) ? "" : " " } ?? ""
		let next = before + pad + token + trailing + after
		editor.setBody(next)
		let caret = min(before.count + pad.count + token.count + 1, next.count)
		selection = TextSelection(insertionPoint: next.index(next.startIndex, offsetBy: caret))
		focus = .body
	}

	private var input: API.StoryInput {
		API.StoryInput(title: editor.title, body: editor.body, tags: editor.tags, kidFriendly: editor.kidFriendly, language: storyLanguage)
	}

	private func check() -> Bool {
		do {
			_ = try API.validated(input, strings: str)
			return true
		} catch {
			errorMessage = error.localizedDescription
			return false
		}
	}

	private func testPlay() {
		guard check() else { return }
		let parsed = LibEngine.parse(editor.body)
		let lib = Lib(
			id: 0,
			author: session.userID ?? "",
			title: editor.title.trimmingCharacters(in: .whitespacesAndNewlines),
			parsedText: parsed.parsedText,
			prompts: parsed.prompts,
			languageCode: storyLanguage.rawValue
		)
		router.push(.play(lib, mode: .test))
	}
}

// MARK: - Toast

struct EditorToast: Equatable {
	let id = UUID()
	let title: String
	var message: String?
}

struct EditorToastView: View {
	let toast: EditorToast

	var body: some View {
		HStack(spacing: 10) {
			Image(systemName: "checkmark.circle.fill").foregroundStyle(.green)
			VStack(alignment: .leading, spacing: 2) {
				Text(toast.title).font(.subheadline.weight(.bold))
				if let message = toast.message {
					Text(message).font(.footnote).foregroundStyle(Color.ink2)
				}
			}
		}
		.padding(.horizontal, 16)
		.padding(.vertical, 12)
		.glassEffect(.regular, in: .capsule)
		.accessibilityElement(children: .combine)
	}
}
