import SwiftUI

/// The heart and like count for a story, like the Expo app's `components/LikePill.tsx`. Guests are asked to
/// make an account first. Meant for a toolbar, which gives it its glass background.
struct LikePill: View {
	let libID: Int

	@Environment(SessionStore.self) private var session
	@Environment(\.str) private var str

	@State private var count: Int?
	@State private var liked = false
	@State private var busy = false
	@State private var notice: BrowseNotice?

	init(libID: Int) {
		self.libID = libID
	}

	var body: some View {
		Button(action: toggle) {
			HStack(spacing: 6) {
				Image(systemName: liked ? "heart.fill" : "heart")
					.foregroundStyle(liked ? PlayPalette.heart : Color.ink)
				Text(count.map { String($0) } ?? "–")
					.fontWeight(.bold)
					.foregroundStyle(Color.ink)
					.monospacedDigit()
			}
		}
		// No glass of its own: it sits in a toolbar, which already puts it on Liquid Glass.
		.accessibilityLabel(liked ? str.common.unlike : str.common.like)
		.accessibilityValue(count.map { String($0) } ?? "")
		.accessibilityAddTraits(liked ? .isSelected : [])
		.task(id: "\(libID)|\(session.userID ?? "")") { await load() }
		.browseNotice($notice)
	}

	private func load() async {
		guard let state = try? await API.likeState(libID: libID, userID: session.isGuest ? nil : session.userID) else { return }
		count = state.count
		liked = state.liked
	}

	private func toggle() {
		guard !session.isGuest, let me = session.userID else {
			notice = BrowseNotice(str.card.likeStoriesGuest)
			return
		}
		guard !busy else { return }
		let next = !liked
		// Shown straight away, and put back if saving fails.
		liked = next
		count = max(0, (count ?? 0) + (next ? 1 : -1))
		busy = true
		Task {
			do {
				try await API.setLiked(libID: libID, userID: me, liked: next)
			} catch {
				liked = !next
				count = max(0, (count ?? 0) + (next ? -1 : 1))
				notice = BrowseNotice(str.common.error, error.localizedDescription)
			}
			busy = false
		}
	}
}
