import Foundation
import SwiftUI

/// The people the user has blocked, each with an Unblock button. Like the Expo app's `app/blocked.tsx`.
struct BlockedScreen: View {
	@Environment(SessionStore.self) private var session
	@Environment(\.str) private var str

	@State private var people: [Profile]?
	@State private var loadError: String?
	@State private var alert: AuthAlertMessage?

	var body: some View {
		List {
			Group {
				Section {
					if let people {
						ForEach(people) { person in
							row(person)
								.listRowBackground(Color.surface)
						}
					}
				} header: {
					Text(str.blocked.intro)
						.font(.subheadline)
						.foregroundStyle(Color.ink2)
						.textCase(nil)
						.padding(.bottom, 4)
				}
			}
			// Rows on the app's card colour: the system default is grey in dark mode, next to navy cards.
			.listRowBackground(Color.surface)
		}
		.listStyle(.insetGrouped)
		.scrollContentBackground(.hidden)
		.background(Color.ground)
		.overlay {
			if people == nil, let loadError {
				ContentUnavailableView {
					Label(str.common.somethingWentWrong, systemImage: "exclamationmark.triangle")
				} description: {
					Text(loadError)
				}
			} else if people == nil {
				ProgressView()
			} else if people?.isEmpty == true {
				ContentUnavailableView(str.blocked.none, systemImage: "nosign")
			}
		}
		.navigationTitle(str.blocked.title)
		.navigationBarTitleDisplayMode(.inline)
		.task { await load() }
		.refreshable { await load() }
		.authAlert($alert)
	}

	private func row(_ person: Profile) -> some View {
		HStack(spacing: 12) {
			AvatarView(name: person.username, spec: AvatarSpec(person), size: 44)
			Text(person.username ?? str.common.unknown)
				.font(.body.weight(.bold))
				.foregroundStyle(Color.ink)
				.lineLimit(1)
				.frame(maxWidth: .infinity, alignment: .leading)
			Button(str.blocked.unblock) { unblock(person.id) }
				.buttonStyle(.glass)
				.foregroundStyle(Color.ink)
		}
		.frame(minHeight: 60)
	}

	private func load() async {
		guard let userID = session.userID else {
			people = []
			return
		}
		do {
			people = try await API.blocked(userID)
			loadError = nil
		} catch is CancellationError {
		} catch {
			if people == nil { loadError = error.localizedDescription }
			else { alert = .error(error, title: str.common.error) }
		}
	}

	private func unblock(_ id: String) {
		guard let userID = session.userID else { return }
		Task {
			do {
				try await API.setBlocked(userID: userID, blockedID: id, blocked: false)
				await load()
			} catch {
				alert = .error(error, title: str.common.error)
			}
		}
	}
}
