import SwiftUI

/// Everything moderators and admins have done, newest first: who hid, brought back, banned, unbanned,
/// resolved or reopened what, and who changed whose role. Each entry can be undone (role changes by admins
/// only); undoing puts back what was there before and shows up in the log as an entry of its own.
/// Opened from the moderation screen's toolbar.
struct ModerationLogScreen: View {
	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str

	@State private var entries: [ModerationLogEntry]?
	@State private var loadError: String?
	@State private var canLoadMore = false
	@State private var alert: AuthAlertMessage?
	@State private var busy: Set<Int> = []
	@State private var confirming: ModerationLogEntry?

	var body: some View {
		List {
			if let entries {
				ForEach(entries) { entry in
					row(entry)
						.listRowBackground(Color.surface)
						.onAppear {
							if entry.id == entries.last?.id, canLoadMore { Task { await load(more: true) } }
						}
				}
			}
		}
		.listStyle(.insetGrouped)
		.scrollContentBackground(.hidden)
		.background(Color.ground)
		.overlay {
			if entries == nil, let loadError {
				ContentUnavailableView {
					Label(str.common.somethingWentWrong, systemImage: "exclamationmark.triangle")
				} description: {
					Text(loadError)
				}
			} else if entries == nil {
				ProgressView()
			} else if entries?.isEmpty == true {
				ContentUnavailableView(str.moderation.logEmpty, systemImage: "clock.arrow.circlepath")
			}
		}
		.navigationTitle(str.moderation.log)
		.navigationBarTitleDisplayMode(.inline)
		.task { await load(more: false) }
		.refreshable { await load(more: false) }
		.alert(
			str.moderation.undoQuestion,
			isPresented: Binding(get: { confirming != nil }, set: { if !$0 { confirming = nil } }),
			presenting: confirming
		) { entry in
			Button(str.common.cancel, role: .cancel) {}
			Button(str.moderation.undo) { undo(entry) }
		} message: { _ in
			Text(str.moderation.undoBody)
		}
		.authAlert($alert)
	}

	private func row(_ entry: ModerationLogEntry) -> some View {
		HStack(alignment: .top, spacing: 12) {
			Button {
				if let id = entry.actorID { router.push(.user(id: id)) }
			} label: {
				AvatarView(name: entry.actorUsername, spec: AvatarSpec(entry.actor ?? Profile(id: "")), size: 32)
			}
			.buttonStyle(.plain)
			.disabled(entry.actorID == nil)

			VStack(alignment: .leading, spacing: 3) {
				Text(ModerationLogText.describe(entry, str))
					.font(.subheadline)
					.foregroundStyle(entry.reverted ? Color.ink2 : Color.ink)
					.strikethrough(entry.reverted)
				Group {
					if let by = entry.revertedByUsername, entry.reverted {
						Text(BrowseFormat.timeAgo(entry.createdAt, language: str.language) + " · " + str.moderation.undoneBy(by))
					} else {
						Text(BrowseFormat.timeAgo(entry.createdAt, language: str.language))
					}
				}
				.font(.footnote)
				.foregroundStyle(Color.ink2)
			}
			.frame(maxWidth: .infinity, alignment: .leading)

			if entry.canRevert {
				Button(str.moderation.undo) { confirming = entry }
					.buttonStyle(.glass)
					.foregroundStyle(Color.ink)
					.disabled(busy.contains(entry.id))
			}
		}
		.padding(.vertical, 4)
	}

	private func load(more: Bool) async {
		let offset = more ? (entries?.count ?? 0) : 0
		do {
			let page = try await API.moderationLog(offset: offset)
			entries = more ? (entries ?? []) + page.filter { new in entries?.contains { $0.id == new.id } != true } : page
			canLoadMore = page.count == API.moderationPageSize
			loadError = nil
		} catch is CancellationError {
		} catch {
			if entries == nil { loadError = error.localizedDescription }
			else { alert = .error(error, title: str.common.error) }
		}
	}

	private func undo(_ entry: ModerationLogEntry) {
		busy.insert(entry.id)
		Task {
			defer { busy.remove(entry.id) }
			do {
				try await API.revertModeration(entry.id)
				await load(more: false)
			} catch {
				alert = .error(error, title: str.common.error)
			}
		}
	}
}

/// The sentence for a log entry: "hallvard hid the story “Pranks for nothing”".
enum ModerationLogText {
	static func describe(_ entry: ModerationLogEntry, _ str: Strings) -> String {
		let name = entry.actorUsername ?? str.common.unknown
		let person = entry.targetUsername ?? str.common.unknown
		let title = entry.libTitle.flatMap { $0.isEmpty ? nil : $0 } ?? str.common.untitledStory
		switch entry.action {
		case "hide_lib": return str.moderation.didHideLib(name, title)
		case "restore_lib": return str.moderation.didRestoreLib(name, title)
		case "hide_play": return str.moderation.didHidePlay(name, person)
		case "restore_play": return str.moderation.didRestorePlay(name, person)
		case "ban": return str.moderation.didBan(name, person)
		case "unban": return str.moderation.didUnban(name, person)
		case "resolve": return str.moderation.didResolve(name)
		case "reopen": return str.moderation.didReopen(name)
		default:
			switch entry.newRole {
			case "admin": return str.moderation.didMakeAdmin(name, person)
			case "moderator": return str.moderation.didMakeModerator(name, person)
			default: return str.moderation.didRemoveFromTeam(name, person)
			}
		}
	}
}
