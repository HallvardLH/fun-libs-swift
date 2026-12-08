import Foundation
import SwiftUI

/// Deletes the account and everything in it, after a second confirmation. Like the Expo app's `app/delete-account.tsx`.
struct DeleteAccountScreen: View {
	@Environment(SessionStore.self) private var session
	@Environment(AppRouter.self) private var router
	@Environment(\.dismiss) private var dismiss
	@Environment(\.str) private var str

	@State private var publishedStories: Int?
	@State private var confirming = false
	@State private var busy = false
	@State private var alert: AuthAlertMessage?

	private var name: String { session.metadataUsername ?? str.common.guest }

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 18) {
				RoundedRectangle(cornerRadius: 18, style: .continuous)
					.fill(Color.authDangerBackground)
					.frame(width: 56, height: 56)
					.overlay {
						Image(systemName: "person.crop.circle.badge.xmark")
							.font(.system(size: 26, weight: .semibold))
							.foregroundStyle(Color.authDanger)
					}
					.accessibilityHidden(true)
				Text(str.deleteAccount.heading)
					.font(.system(size: 32, weight: .heavy, design: .rounded))
					.foregroundStyle(Color.ink)
					.accessibilityAddTraits(.isHeader)
				Text(str.deleteAccount.body)
					.foregroundStyle(Color.ink2)
					.lineSpacing(4)
				HStack(spacing: 12) {
					AvatarView(name: name, spec: session.metadataAvatar, size: 44)
					VStack(alignment: .leading, spacing: 2) {
						Text(name)
							.font(.body.weight(.bold))
							.foregroundStyle(Color.ink)
						Text(publishedStories.map { str.counts.publishedStories($0) } ?? " ")
							.font(.subheadline)
							.foregroundStyle(Color.ink2)
					}
					Spacer(minLength: 0)
				}
				.padding(.vertical, 14)
				.padding(.horizontal, 16)
				.background(Color.surface, in: .rect(cornerRadius: 20))
			}
			.padding(.horizontal, 24)
			.padding(.top, 14)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.navigationTitle(str.deleteAccount.title)
		.navigationBarTitleDisplayMode(.inline)
		.safeAreaInset(edge: .bottom, spacing: 0) { buttons }
		.alert(str.deleteAccount.sure, isPresented: $confirming) {
			Button(str.common.cancel, role: .cancel) {}
			Button(str.common.delete, role: .destructive) { remove() }
		} message: {
			Text(str.deleteAccount.sureBody)
		}
		.authAlert($alert)
		.task {
			guard let userID = session.userID else { return }
			if let stats = try? await API.profileStats(userID) { publishedStories = stats.libs }
		}
	}

	private var buttons: some View {
		VStack(spacing: 6) {
			Button {
				confirming = true
			} label: {
				ZStack {
					Text(str.deleteAccount.confirm).opacity(busy ? 0 : 1)
					if busy { ProgressView().tint(.white) }
				}
				.font(.headline)
				.frame(maxWidth: .infinity)
			}
			.buttonStyle(.glassProminent)
			.tint(Color.authDangerButton)
			.foregroundStyle(.white)
			.controlSize(.large)
			.disabled(busy)
			Button {
				dismiss()
			} label: {
				Text(str.deleteAccount.keep)
					.font(.headline)
					.foregroundStyle(Color.ink)
					.frame(maxWidth: .infinity, minHeight: 48)
					.contentShape(.rect)
			}
			.buttonStyle(.plain)
			.disabled(busy)
		}
		.frame(maxWidth: 512)
		.padding(.horizontal, 24)
		.padding(.top, 12)
		.padding(.bottom, 16)
		.frame(maxWidth: .infinity)
	}

	private func remove() {
		busy = true
		Task {
			do {
				try await session.deleteAccount(strings: str)
				// Signed out: the root shows the welcome screen. Start the tabs afresh for whoever comes next.
				router.paths = [:]
				router.tab = .play
			} catch {
				alert = .error(error, title: str.common.error)
			}
			busy = false
		}
	}
}
