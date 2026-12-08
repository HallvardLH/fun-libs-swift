import Foundation
import SwiftUI

/// Stories being written, kept on this device. Opening one goes back to the editor with it.
/// Like the Expo app's `drafts.tsx`.
struct DraftsScreen: View {
	@Environment(EditorStore.self) private var editor
	@Environment(\.str) private var str
	@Environment(\.locale) private var locale
	@Environment(\.dismiss) private var dismiss

	var body: some View {
		ScrollView {
			LazyVStack(alignment: .leading, spacing: 14) {
				Text(str.drafts.intro)
					.font(.subheadline)
					.foregroundStyle(Color.ink2)

				if editor.drafts.isEmpty {
					ContentUnavailableView(str.drafts.empty, systemImage: "doc.text")
						.foregroundStyle(Color.ink2)
						.padding(.vertical, 24)
				}

				ForEach(editor.drafts) { draft in
					DraftCard(draft: draft, locale: locale) {
						editor.openDraft(draft.id)
						dismiss()
					} onDelete: {
						withAnimation(.smooth) { editor.deleteDraft(draft.id) }
					}
				}

				Button {
					editor.newStory()
					dismiss()
				} label: {
					Label(str.drafts.startNew, systemImage: "plus")
						.font(.headline)
						.frame(maxWidth: .infinity)
						.padding(.vertical, 6)
				}
				.buttonStyle(.glass)
				.foregroundStyle(Color.ink)
				.padding(.top, 4)
			}
			.padding(.horizontal, 20)
			.padding(.top, 10)
			.padding(.bottom, 24)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.navigationTitle(str.drafts.title)
		.navigationBarTitleDisplayMode(.inline)
	}
}

private struct DraftCard: View {
	let draft: StoryDraft
	let locale: Locale
	let onOpen: () -> Void
	let onDelete: () -> Void
	@Environment(\.str) private var str

	var body: some View {
		let blanks = LibEngine.parse(draft.body).prompts.count
		ZStack(alignment: .topTrailing) {
			Button(action: onOpen) {
				VStack(alignment: .leading, spacing: 8) {
					Text(draft.title.isEmpty ? str.common.untitledStory : draft.title)
						.font(.title3.weight(.bold))
						.foregroundStyle(Color.ink)
						.lineLimit(1)
						.padding(.trailing, 44)
						.padding(.top, 4)
					Text(draft.body.isEmpty ? str.drafts.noText : draft.body)
						.font(.system(size: 16, design: .serif))
						.lineSpacing(6)
						.foregroundStyle(Color.ink2)
						.lineLimit(2)
						.multilineTextAlignment(.leading)
					HStack {
						Text(str.drafts.edited(blanks, editorTimeAgo(draft.updatedAt, locale: locale)))
							.font(.footnote.weight(.semibold))
							.foregroundStyle(Color.ink2)
						Spacer()
						HStack(spacing: 4) {
							Text(str.drafts.`continue`).font(.subheadline.weight(.bold))
							Image(systemName: "chevron.right").font(.subheadline.weight(.bold))
						}
						.foregroundStyle(Color.ink)
						.frame(height: 44)
					}
				}
				.padding(.top, 16)
				.padding(.trailing, 14)
				.padding(.bottom, 6)
				.padding(.leading, 18)
				.frame(maxWidth: .infinity, alignment: .leading)
				.contentShape(.rect)
			}
			.buttonStyle(.plain)
			.accessibilityLabel(str.drafts.continueLabel(draft.title.isEmpty ? str.drafts.untitled : draft.title))

			Button(action: onDelete) {
				Image(systemName: "trash")
					.font(.body.weight(.semibold))
					.foregroundStyle(Color.ink2)
					.frame(width: 44, height: 44)
					.contentShape(.rect)
			}
			.buttonStyle(.plain)
			.padding(.top, 8)
			.padding(.trailing, 8)
			.accessibilityLabel(str.drafts.deleteDraft)
		}
		.background(Color.surface, in: .rect(cornerRadius: 24))
		.shadow(color: Color.navy.opacity(0.08), radius: 14, y: 8)
	}
}
