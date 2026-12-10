import Foundation
import SwiftUI

/// Someone's public profile, like the Expo app's `user/[id].tsx`: their header, a follow button, their stats
/// and their stories, with report and block in the toolbar menu. Your own id goes to the Profile tab.
struct UserScreen: View {
	let userID: String
	@Environment(SessionStore.self) private var session
	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str
	@State private var profile: Profile?
	@State private var profileLoaded = false
	@State private var stats: ProfileStats?
	@State private var libs: ProfileLibPager
	@State private var following = false
	@State private var followBusy = false
	@State private var confirmBlock = false
	@State private var reporting = false
	@State private var errorMessage: String?
	@State private var toast: String?

	init(userID: String) {
		self.userID = userID
		_libs = State(initialValue: ProfileLibPager { page in try await API.authorLibs(userID, page: page) })
	}

	private var official: Bool { userID == Config.funLibsAccountID }
	private var name: String { profile?.username ?? "…" }
	private var isSelf: Bool { session.userID == userID }
	/// Guests can't follow, report or block.
	private var canFollow: Bool { !official && !session.isGuest && session.userID != nil && !isSelf }
	private var showsMenu: Bool { !official && !session.isGuest }

	var body: some View {
		ScrollView {
			LazyVStack(spacing: 14) {
				header
				if libs.libs.isEmpty {
					if !libs.loaded {
						ProgressView().padding(.top, 24)
					} else {
						ProfileEmptyState(systemImage: "book", text: str.profile.noPublished(name))
					}
				} else {
					ForEach(libs.libs) { lib in
						NavigationLink(value: Route.play(lib)) {
							LibCard(lib: lib)
						}
						.buttonStyle(.plain)
						.padding(.horizontal, 20)
						.onAppear {
							if lib.id == libs.libs.last?.id {
								Task { await libs.loadMore() }
							}
						}
					}
					if libs.loading && libs.loaded {
						ProgressView().padding(.vertical, 8)
					}
				}
			}
			.padding(.bottom, 16)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.navigationTitle(profile?.username ?? "")
		.toolbarTitleDisplayMode(.inline)
		.toolbar {
			ToolbarItem(placement: .topBarTrailing) {
				if showsMenu {
					Menu {
						Button(role: .destructive) {
							reporting = true
						} label: {
							Label(str.profile.report(name), systemImage: "flag")
						}
						Button(role: .destructive) {
							confirmBlock = true
						} label: {
							Label(str.common.blockName(name), systemImage: "nosign")
							Text(str.common.hideAllStories)
						}
					} label: {
						Image(systemName: "ellipsis")
					}
					.accessibilityLabel(str.common.moreOptions)
				}
			}
		}
		.refreshable { await load() }
		.task {
			if isSelf {
				router.pop()
				router.go(to: .profile)
				return
			}
			await load()
		}
		.alert(str.common.blockQuestion(name), isPresented: $confirmBlock) {
			Button(str.common.block, role: .destructive) {
				Task { await block() }
			}
			Button(str.common.cancel, role: .cancel) {}
		} message: {
			Text(str.common.blockStoriesMessage(name))
		}
		.alert(str.common.error, isPresented: Binding(get: { errorMessage != nil }, set: { if !$0 { errorMessage = nil } })) {
			Button(str.common.close, role: .cancel) {}
		} message: {
			Text(errorMessage ?? "")
		}
		.sheet(isPresented: $reporting) {
			UserReportSheet(userID: userID) {
				toast = str.report.thanks
			}
		}
		.profileToast($toast)
	}

	private var header: some View {
		VStack(spacing: 14) {
			if !profileLoaded {
				ProgressView()
					.frame(height: 124)
			} else {
				ProfileHero(
					name: name,
					spec: AvatarSpec(profile),
					official: official,
					subtitle: official ? str.profile.official : (stats.map { str.counts.followers($0.followers) } ?? str.profile.storyteller),
					plus: profile?.isPlus == true
				)
			}
			VStack(spacing: 14) {
				if canFollow {
					followButton
				}
				StatBlock(stats: stats)
				Text(str.profile.topLibs)
					.font(.title3.weight(.bold))
					.foregroundStyle(Color.ink)
					.frame(maxWidth: .infinity, alignment: .leading)
					.accessibilityAddTraits(.isHeader)
			}
			.padding(.horizontal, 20)
		}
		.padding(.top, 8)
		.padding(.bottom, 2)
	}

	@ViewBuilder
	private var followButton: some View {
		let label = HStack(spacing: 8) {
			if followBusy {
				ProgressView()
			} else {
				Image(systemName: following ? "checkmark" : "person.badge.plus")
			}
			Text(following ? str.common.following : str.common.follow)
		}
		.font(.headline)
		.frame(maxWidth: .infinity)

		if following {
			Button {
				Task { await toggleFollow() }
			} label: {
				label
			}
			.buttonStyle(.glass)
			.controlSize(.large)
			.disabled(followBusy)
		} else {
			Button {
				Task { await toggleFollow() }
			} label: {
				label
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)
			.controlSize(.large)
			.disabled(followBusy)
		}
	}

	private func load() async {
		let id = userID, pager = libs
		async let pageLoad: Void = pager.reload()
		profile = try? await API.profile(id)
		profileLoaded = true
		if let fresh = try? await API.profileStats(id) { stats = fresh }
		if canFollow, let me = session.userID {
			following = (try? await API.isFollowing(follower: me, followee: id)) ?? false
		}
		await pageLoad
	}

	private func toggleFollow() async {
		guard let me = session.userID else { return }
		followBusy = true
		defer { followBusy = false }
		let next = !following
		do {
			try await API.setFollowing(follower: me, followee: userID, follow: next)
			following = next
			if let fresh = try? await API.profileStats(userID) { stats = fresh }
		} catch {
			errorMessage = error.localizedDescription
		}
	}

	private func block() async {
		guard let me = session.userID else { return }
		do {
			try await API.setBlocked(userID: me, blockedID: userID, blocked: true)
			router.pop()
		} catch {
			errorMessage = error.localizedDescription
		}
	}
}

/// Reporting a user: a reason, optional details, and send. Like the Expo app's `ReportSheet` with a `userId`.
private struct UserReportSheet: View {
	let userID: String
	let onSent: @MainActor () -> Void
	@Environment(SessionStore.self) private var session
	@Environment(\.str) private var str
	@Environment(\.dismiss) private var dismiss
	@State private var reason: ReportReason?
	@State private var details = ""
	@State private var busy = false
	@State private var errorMessage: String?

	init(userID: String, onSent: @escaping @MainActor () -> Void) {
		self.userID = userID
		self.onSent = onSent
	}

	var body: some View {
		NavigationStack {
			Form {
				Group {
					Section {
						Text(str.report.anonymous)
							.foregroundStyle(Color.ink2)
					}
					Section {
						ForEach(ReportReason.allCases, id: \.self) { option in
							Button {
								reason = option
							} label: {
								HStack {
									Text(label(for: option))
										.foregroundStyle(Color.ink)
									Spacer()
									if reason == option {
										Image(systemName: "checkmark")
											.fontWeight(.semibold)
											.foregroundStyle(Color.ink)
									}
								}
							}
							.accessibilityAddTraits(reason == option ? .isSelected : [])
						}
					}
					Section {
						TextField(str.report.addDetails, text: $details, axis: .vertical)
							.lineLimit(3...8)
							.accessibilityLabel(str.report.details)
							.onChange(of: details) { _, newValue in
								if newValue.count > 1000 { details = String(newValue.prefix(1000)) }
							}
					} header: {
						Text(str.report.anythingElse + " " + str.report.optional)
					}
					Section {
						Button(role: .destructive) {
							Task { await submit() }
						} label: {
							HStack {
								Spacer()
								if busy {
									ProgressView()
								} else {
									Label(str.report.send, systemImage: "flag")
										.font(.headline)
								}
								Spacer()
							}
						}
						.disabled(reason == nil || busy)
					}
				}
				// Rows on the app's card colour: the system default is grey in dark mode, next to navy cards.
				.listRowBackground(Color.surface)
			}
			.navigationTitle(str.report.titleUser)
			.navigationBarTitleDisplayMode(.inline)
			.toolbar {
				ToolbarItem(placement: .cancellationAction) {
					Button(str.common.cancel) { dismiss() }
				}
			}
			.alert(str.common.error, isPresented: Binding(get: { errorMessage != nil }, set: { if !$0 { errorMessage = nil } })) {
				Button(str.common.close, role: .cancel) {}
			} message: {
				Text(errorMessage ?? "")
			}
		}
	}

	private func label(for reason: ReportReason) -> String {
		switch reason {
		case .hateful: str.report.reasons.hateful
		case .sexualViolent: str.report.reasons.sexual_violent
		case .harassment: str.report.reasons.harassment
		case .spam: str.report.reasons.spam
		case .other: str.report.reasons.other
		}
	}

	private func submit() async {
		guard let me = session.userID, let reason else {
			errorMessage = str.report.chooseReason
			return
		}
		busy = true
		defer { busy = false }
		do {
			try await API.report(reporterID: me, userID: userID, reason: reason, details: details)
			onSent()
			dismiss()
		} catch {
			errorMessage = error.localizedDescription
		}
	}
}
