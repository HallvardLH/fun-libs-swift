import SwiftUI

/// Admins only: the moderators and admins, with a menu to change or take away anyone's role but your own,
/// and a username search to add people. Opened from the moderation screen's toolbar.
struct TeamScreen: View {
	@Environment(SessionStore.self) private var session
	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str

	@State private var staff: [StaffMember]?
	@State private var loadError: String?
	@State private var alert: AuthAlertMessage?
	@State private var query = ""
	@State private var results: [Profile] = []
	@State private var busy: Set<String> = []

	var body: some View {
		List {
			Group {
				if let staff {
					Section {
						ForEach(staff) { member in
							row(member.profile, role: member.role)
						}
					} footer: {
						Text(str.moderation.teamNote)
					}
				}

				Section(str.moderation.addToTeam) {
					TextField(str.moderation.searchUsers, text: $query)
						.textInputAutocapitalization(.never)
						.autocorrectionDisabled()
					ForEach(results.filter { person in staff?.contains { $0.userID == person.id } != true }) { person in
						row(person, role: nil)
					}
				}
			}
			// Rows on the app's card colour: the system default is grey in dark mode, next to navy cards.
			.listRowBackground(Color.surface)
		}
		.listStyle(.insetGrouped)
		.scrollContentBackground(.hidden)
		.background(Color.ground)
		.overlay {
			if staff == nil, let loadError {
				ContentUnavailableView {
					Label(str.common.somethingWentWrong, systemImage: "exclamationmark.triangle")
				} description: {
					Text(loadError)
				}
			} else if staff == nil {
				ProgressView()
			}
		}
		.navigationTitle(str.moderation.team)
		.navigationBarTitleDisplayMode(.inline)
		.task { await load() }
		.refreshable { await load() }
		.task(id: query) {
			// Waits for a pause in typing before searching.
			try? await Task.sleep(for: .milliseconds(300))
			guard !Task.isCancelled else { return }
			results = (try? await API.searchAuthors(query, kidMode: false)) ?? []
		}
		.authAlert($alert)
	}

	private func row(_ person: Profile, role: String?) -> some View {
		let me = person.id == session.userID
		return HStack(spacing: 12) {
			Button {
				router.push(.user(id: person.id))
			} label: {
				HStack(spacing: 12) {
					AvatarView(name: person.username, spec: AvatarSpec(person), size: 40)
					VStack(alignment: .leading, spacing: 1) {
						Text(person.username ?? str.common.unknown)
							.font(.body.weight(.bold))
							.foregroundStyle(Color.ink)
							.lineLimit(1)
						if let role {
							Text(roleName(role) + (me ? " · " + str.common.you : ""))
								.font(.footnote)
								.foregroundStyle(Color.ink2)
						}
					}
				}
				.contentShape(.rect)
			}
			.buttonStyle(.plain)
			.frame(maxWidth: .infinity, alignment: .leading)

			if !me {
				Menu {
					if role != "moderator" {
						Button(str.moderation.makeModerator, systemImage: "shield") { setRole(person.id, "moderator") }
					}
					if role != "admin" {
						Button(str.moderation.makeAdmin, systemImage: "crown") { setRole(person.id, "admin") }
					}
					if role != nil {
						Button(str.moderation.removeFromTeam, systemImage: "person.badge.minus", role: .destructive) { setRole(person.id, nil) }
					}
				} label: {
					Label(str.common.moreOptions, systemImage: role == nil ? "plus" : "ellipsis")
						.labelStyle(.iconOnly)
						.frame(width: 32, height: 32)
						.contentShape(.rect)
				}
				.buttonStyle(.glass)
				.foregroundStyle(Color.ink)
				.disabled(busy.contains(person.id))
			}
		}
		.frame(minHeight: 52)
	}

	private func roleName(_ role: String) -> String {
		role == "admin" ? str.moderation.admin : str.moderation.moderator
	}

	private func load() async {
		do {
			staff = try await API.staff()
			loadError = nil
		} catch is CancellationError {
		} catch {
			if staff == nil { loadError = error.localizedDescription }
			else { alert = .error(error, title: str.common.error) }
		}
	}

	private func setRole(_ userID: String, _ role: String?) {
		busy.insert(userID)
		Task {
			defer { busy.remove(userID) }
			do {
				try await API.setRole(userID, role: role)
				await load()
			} catch {
				alert = .error(error, title: str.common.error)
			}
		}
	}
}
