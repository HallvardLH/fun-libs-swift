import Foundation
import Observation

/// A story being written, kept on this device until it's published.
nonisolated struct StoryDraft: Codable, Identifiable, Hashable, Sendable {
	let id: String
	var title: String
	var body: String
	var updatedAt: Date
}

/// The story editor and its drafts, like the editor store in the Expo app's `src/lib/stores.ts`.
/// Everything is saved to this device as it changes, so a story survives the app being closed.
/// Setting `title` or `body` saves the text into its draft (made on the first keystroke), like `setTitle`/`setBody`.
@Observable
final class EditorStore {
	/// Set when editing a published story instead of writing a new one.
	private(set) var editingID: Int?
	private(set) var draftID: String?
	var title = "" {
		didSet { changedText() }
	}
	var body = "" {
		didSet { changedText() }
	}
	var tags: [String] = [] {
		didSet { save() }
	}
	var kidFriendly = false {
		didSet { save() }
	}
	/// The language the story is written in. Nil until picked, which means the app language.
	var language: Language? = nil {
		didSet { save() }
	}
	/// "Only me" in the share sheet: saved to the account but not shown to anyone else.
	var isPrivate = false {
		didSet { save() }
	}
	private(set) var drafts: [StoryDraft] = []
	/// The "How blanks work" tip under the story field, folded to one line so the field gets more room.
	var hintCollapsed = false {
		didSet { save() }
	}

	/// True while several fields change at once, so the property observers don't save half a change.
	@ObservationIgnored private var batching = false

	private static let key = "fun-libs-editor"

	nonisolated private struct Saved: Codable {
		var drafts: [StoryDraft]
		var draftID: String?
		var title: String
		var body: String
		var editingID: Int?
		var tags: [String]
		var kidFriendly: Bool
		var language: Language?
		var hintCollapsed: Bool
		/// Optional so editor state saved before private stories still loads.
		var isPrivate: Bool?
	}

	init() {
		guard let data = UserDefaults.standard.data(forKey: Self.key),
		      let saved = try? JSONDecoder().decode(Saved.self, from: data) else { return }
		batch {
			drafts = saved.drafts
			draftID = saved.draftID
			title = saved.title
			body = saved.body
			editingID = saved.editingID
			tags = saved.tags
			kidFriendly = saved.kidFriendly
			language = saved.language
			hintCollapsed = saved.hintCollapsed
			isPrivate = saved.isPrivate ?? false
		}
	}

	var isEditingPublished: Bool { editingID != nil }

	// MARK: - Changes (the Expo store's setters, for callers that prefer them)

	func setHintCollapsed(_ value: Bool) { hintCollapsed = value }
	func setTitle(_ value: String) { title = value }
	func setBody(_ value: String) { body = value }
	func setTags(_ value: [String]) { tags = value }
	func setKidFriendly(_ value: Bool) { kidFriendly = value }
	func setLanguage(_ value: Language?) { language = value }
	func setPrivate(_ value: Bool) { isPrivate = value }

	func newStory() {
		batch {
			editingID = nil
			draftID = nil
			title = ""
			body = ""
			tags = []
			kidFriendly = false
			language = nil
			isPrivate = false
		}
	}

	func openDraft(_ id: String) {
		guard let draft = drafts.first(where: { $0.id == id }) else { return }
		batch {
			editingID = nil
			draftID = draft.id
			title = draft.title
			body = draft.body
			tags = []
			kidFriendly = false
			language = nil
			isPrivate = false
		}
	}

	func deleteDraft(_ id: String) {
		batch {
			drafts.removeAll { $0.id == id }
			if draftID == id {
				draftID = nil
				title = ""
				body = ""
			}
		}
	}

	/// Opens a published story for editing. Editing a published story doesn't make a draft.
	func editPublished(id: Int, title: String, body: String, tags: [String], kidFriendly: Bool, language: Language, isPrivate: Bool) {
		batch {
			editingID = id
			draftID = nil
			self.title = title
			self.body = body
			self.tags = tags
			self.kidFriendly = kidFriendly
			self.language = language
			self.isPrivate = isPrivate
		}
	}

	/// Opens a story the AI wrote as a new draft, to change it and publish it to Community.
	func openGenerated(title: String, body: String, kidFriendly: Bool, language: Language?) {
		newStory()
		self.title = title
		self.body = body
		self.kidFriendly = kidFriendly
		self.language = language
	}

	/// Removes the current draft after publishing and starts over.
	func clearAfterPublish() {
		batch {
			let current = draftID
			drafts.removeAll { $0.id == current }
			editingID = nil
			draftID = nil
			title = ""
			body = ""
			tags = []
			kidFriendly = false
			language = nil
			isPrivate = false
		}
	}

	// MARK: - Saving

	private func batch(_ change: () -> Void) {
		batching = true
		change()
		batching = false
		save()
	}

	private func changedText() {
		guard !batching else { return }
		saveIntoDraft()
		save()
	}

	/// Saves the current text into its draft, creating one on the first keystroke.
	private func saveIntoDraft() {
		guard editingID == nil else { return }
		if title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && body.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { return }
		let id = draftID ?? Self.newID()
		let draft = StoryDraft(id: id, title: title, body: body, updatedAt: .now)
		batching = true
		drafts = [draft] + drafts.filter { $0.id != id }
		draftID = id
		batching = false
	}

	private func save() {
		guard !batching else { return }
		let saved = Saved(drafts: drafts, draftID: draftID, title: title, body: body, editingID: editingID, tags: tags, kidFriendly: kidFriendly, language: language, hintCollapsed: hintCollapsed, isPrivate: isPrivate)
		if let data = try? JSONEncoder().encode(saved) {
			UserDefaults.standard.set(data, forKey: Self.key)
		}
	}

	/// A short unique id: the time in base 36 and four random characters, like the Expo app.
	nonisolated static func newID() -> String {
		let time = String(Int(Date().timeIntervalSince1970 * 1000), radix: 36)
		let alphabet = Array("abcdefghijklmnopqrstuvwxyz0123456789")
		let random = String((0..<4).map { _ in alphabet[Int.random(in: 0..<alphabet.count)] })
		return time + random
	}
}
