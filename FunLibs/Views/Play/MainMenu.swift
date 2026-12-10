import Foundation
import SwiftUI

/// The Play tab's menu, like the Expo app's `components/MainMenu.tsx` drawer: your profile, the tabs, the plays
/// feed, followed authors, the store, the app language, support, and the account and legal links.
/// Kids mode only has play, the store, language, help and the grown-ups' corner.
struct MainMenu: View {
	/// Shows Community limited to followed authors.
	let showFollowing: () -> Void

	@Environment(SessionStore.self) private var session
	@Environment(AgeStore.self) private var age
	@Environment(PurchaseStore.self) private var purchases
	@Environment(AppRouter.self) private var router
	@Environment(\.dismiss) private var dismiss
	@Environment(\.str) private var str

	@State private var stats: ProfileStats?
	@State private var languageOpen = false
	@State private var gateForAge = false
	@State private var notice: BrowseNotice?
	@State private var gateForLink = false
	@State private var pendingURL: URL?
	@Environment(\.openURL) private var openURL

	private var kid: Bool { age.isKid }
	private var guest: Bool { session.isGuest }
	private var name: String { guest ? str.common.guest : (session.profile?.username ?? str.common.you) }

	var body: some View {
		NavigationStack {
			List {
				Group {
					if !kid {
						Section {
							Button { close { router.go(to: .profile) } } label: { profileRow }
								.buttonStyle(.plain)
								.listRowBackground(PlayPalette.hero)
						}
					}

					Section {
						item(str.menu.play, "play.fill", PlayPalette.sky, active: true) { close {} }
						if !kid {
							item(str.menu.plays, "face.smiling", PlayPalette.lemon) {
								close { router.push(.plays(libID: nil, title: nil)) }
							}
						}
						if !guest && !kid {
							item(str.menu.following, "person.badge.plus", PlayPalette.mint) {
								close { showFollowing() }
							}
						}
						if !kid {
							item(str.menu.create, "pencil.and.scribble", PlayPalette.peach) { close { router.tab = .create } }
							item(str.menu.aiStory, "sparkles", PlayPalette.mint) { close { router.tab = .ai } }
							item(str.menu.profile, "person.crop.circle", PlayPalette.lilac) { close { router.tab = .profile } }
						}
						item(str.menu.store, "bag.fill", PlayPalette.rose) { close { router.push(.store) } }
						if !purchases.adsRemoved && !purchases.plus {
							item(str.menu.removeAds, "nosign", PlayPalette.peach) { close { router.push(.store) } }
						}
						item(str.languages.title, "character.bubble", PlayPalette.sky) { languageOpen = true }
					}

					Section(str.menu.support) {
						item(str.menu.help, "envelope.fill", PlayPalette.mint) {
							if let url = URL(string: "mailto:\(Config.supportEmail)") { openExternal(url) }
						}
						item(str.menu.discord, "bubble.left.and.bubble.right.fill", PlayPalette.lemon) {
							openExternal(Config.discordURL)
						}
					}

					Section {
						if !guest && !kid {
							small(str.menu.blocked, "nosign") { close { router.push(.blocked) } }
						}
						if Ads.status.privacyOptions {
							small(str.menu.privacy, "lock") {
								close { Task { await Ads.showPrivacyOptions() } }
							}
						}
						small(str.legal.privacy, "lock") { openExternal(Config.privacyURL) }
						small(str.legal.terms, "checkmark") { openExternal(Config.termsURL) }
						if kid {
							small(str.kids.changeAge, "person") { gateForAge = true }
						} else {
							small(guest ? str.menu.leaveGuest : str.menu.signOut, "rectangle.portrait.and.arrow.right") {
								Task { await signOut() }
							}
						}
						if !guest && !kid {
							small(str.menu.deleteAccount, "person.crop.circle.badge.xmark", danger: true) {
								close { router.push(.deleteAccount) }
							}
						}
					} footer: {
						VStack(alignment: .leading, spacing: 6) {
							if kid {
								Text(str.kids.info)
							}
							Text(str.menu.version(Self.version))
						}
						.font(.caption)
						.foregroundStyle(PlayPalette.ink3)
					}
				}
				// Rows on the app's card colour: the system default is grey in dark mode, next to navy cards.
				.listRowBackground(Color.surface)
			}
			.scrollContentBackground(.hidden)
			.background(Color.ground)
			.navigationTitle("Fun Libs")
			.navigationBarTitleDisplayMode(.inline)
			.toolbar {
				ToolbarItem(placement: .cancellationAction) {
					Button(role: .cancel) { dismiss() } label: {
						Label(str.common.closeMenu, systemImage: "xmark")
					}
				}
			}
		}
		.task(id: session.userID) {
			guard !guest, let id = session.userID else { return }
			stats = try? await API.profileStats(id)
		}
		.sheet(isPresented: $languageOpen) { AppLanguageSheet() }
		.parentalGate(isPresented: $gateForAge) {
			// Back to the age question, which is asked again on the next screen.
			dismiss()
			age.band = nil
		}
		.parentalGate(isPresented: $gateForLink) {
			if let url = pendingURL { openURL(url) }
			pendingURL = nil
		}
		.browseNotice($notice)
		.presentationDetents([.large])
	}

	// MARK: - Rows

	private var profileRow: some View {
		HStack(spacing: 12) {
			AvatarView(
				name: name,
				spec: AvatarSpec(avatar: session.profile?.avatar, avatarURL: session.profile?.avatarURL, username: name),
				size: 48
			)
			VStack(alignment: .leading, spacing: 2) {
				Text(name)
					.font(.headline)
					.foregroundStyle(.white)
					.lineLimit(1)
				Text(profileLine)
					.font(.footnote)
					.foregroundStyle(PlayPalette.onHero2)
			}
			Spacer(minLength: 0)
			Image(systemName: "chevron.right")
				.font(.body.weight(.semibold))
				.foregroundStyle(.white)
		}
		.padding(.vertical, 6)
		.contentShape(.rect)
	}

	private var profileLine: String {
		if guest { return str.menu.createToPublish }
		if let stats { return str.menu.menuStats(stats.libs, BrowseFormat.number(stats.plays, language: str.language)) }
		return str.menu.viewProfile
	}

	private func item(_ label: String, _ icon: String, _ tint: Color, active: Bool = false, action: @escaping () -> Void) -> some View {
		Button(action: action) {
			HStack(spacing: 14) {
				Image(systemName: icon)
					.font(.body.weight(.semibold))
					.foregroundStyle(PlayPalette.tintInk)
					.frame(width: 36, height: 36)
					.background(tint, in: .rect(cornerRadius: 11))
				Text(label)
					.font(.body.weight(active ? .bold : .semibold))
					.foregroundStyle(Color.ink)
				Spacer(minLength: 0)
				if active {
					Circle().fill(Color.marker).frame(width: 8, height: 8)
				}
			}
			.contentShape(.rect)
		}
		.buttonStyle(.plain)
		.accessibilityAddTraits(active ? .isSelected : [])
	}

	private func small(_ label: String, _ icon: String, danger: Bool = false, action: @escaping () -> Void) -> some View {
		Button(action: action) {
			Label(label, systemImage: icon)
				.font(.subheadline.weight(.semibold))
				.foregroundStyle(danger ? PlayPalette.danger : Color.ink)
				.frame(maxWidth: .infinity, alignment: .leading)
				.contentShape(.rect)
		}
		.buttonStyle(.plain)
	}

	// MARK: - Actions

	/// Closes the menu, then does what was picked.
	private func close(_ then: @escaping () -> Void) {
		dismiss()
		then()
	}

	/// Opens a link outside the app, behind the grown-up check in Kids mode.
	private func openExternal(_ url: URL) {
		// The menu is a sheet, so it asks with its own gate rather than the one at the app root.
		pendingURL = url
		gateForLink = true
	}

	private func signOut() async {
		do {
			try await session.signOut(strings: str)
			dismiss()
		} catch {
			notice = BrowseNotice(str.common.error, error.localizedDescription)
		}
	}

	private static var version: String {
		Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? ""
	}
}
