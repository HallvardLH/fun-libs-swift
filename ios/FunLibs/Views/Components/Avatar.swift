import SwiftUI

/// A round profile picture: a colour with the name's initial or a symbol. The official Fun Libs account
/// gets the highlighter-yellow mark. Like the Expo app's `components/Avatar.tsx`.
struct AvatarView: View {
	let name: String?
	let spec: AvatarSpec
	var size: CGFloat = 36
	var official = false
	var ring: Color?
	@Environment(\.str) private var str

	var body: some View {
		ZStack {
			Circle().fill(official ? Color.marker : Color(hexString: spec.color))
			if official {
				Image(systemName: "text.badge.star")
					.font(.system(size: size * 0.42, weight: .bold))
					.foregroundStyle(Color.navy)
			} else if let image = AvatarSpec.symbols.first(where: { $0.id == spec.symbol })?.systemImage {
				Image(systemName: image)
					.font(.system(size: size * 0.42, weight: .bold))
					.foregroundStyle(Color.navy)
			} else {
				Text(initial)
					.font(.system(size: size * 0.44, weight: .heavy, design: .rounded))
					.foregroundStyle(Color.navy)
			}
		}
		.frame(width: size, height: size)
		.overlay {
			if let ring { Circle().strokeBorder(ring, lineWidth: max(2, size / 18)) }
		}
		.accessibilityElement()
		.accessibilityLabel(name.map { str.avatar.label($0) } ?? str.avatar.avatar)
	}

	private var initial: String {
		(name?.trimmingCharacters(in: .whitespaces).first).map { String($0).uppercased() } ?? "?"
	}
}

extension AvatarView {
	init(profile: Profile?, size: CGFloat = 36) {
		self.init(name: profile?.username, spec: AvatarSpec(profile), size: size, official: profile?.id == Config.funLibsAccountID)
	}

	/// The author of a story in a feed.
	init(author lib: Lib, size: CGFloat = 24) {
		self.init(
			name: lib.authorUsername,
			spec: AvatarSpec(avatar: lib.authorAvatar, avatarURL: lib.authorAvatarURL, username: lib.authorUsername),
			size: size,
			official: lib.author == Config.funLibsAccountID || lib.pack != nil
		)
	}
}

/// "by name", with the author's avatar and a Plus badge. Taps open the author's profile.
struct Byline: View {
	let lib: Lib
	var size: CGFloat = 24
	var linksToProfile = true
	@Environment(AppRouter.self) private var router
	@Environment(AgeStore.self) private var age
	@Environment(\.str) private var str

	var body: some View {
		let content = HStack(spacing: 8) {
			AvatarView(author: lib, size: size)
			Text(lib.authorUsername ?? str.common.unknown)
				.font(.subheadline.weight(.semibold))
				.foregroundStyle(Color.ink2)
				.lineLimit(1)
			if lib.authorPlus {
				PlusBadge()
			}
		}
		if linksToProfile, !age.isKid, lib.pack == nil, !lib.isAI, !lib.author.isEmpty {
			Button { router.push(.user(id: lib.author)) } label: { content }
				.buttonStyle(.plain)
		} else {
			content
		}
	}
}

/// The small "Plus" pill shown next to Plus members' names.
struct PlusBadge: View {
	var body: some View {
		Text("Plus")
			.font(.caption2.weight(.heavy))
			.foregroundStyle(Color.navy)
			.padding(.horizontal, 6)
			.padding(.vertical, 2)
			.background(Color.marker, in: .capsule)
	}
}

extension Color {
	/// "#6FD3C1" → a colour; falls back to grey for anything unreadable.
	init(hexString: String) {
		let hex = hexString.trimmingCharacters(in: CharacterSet(charactersIn: "# "))
		self.init(hex: UInt32(hex, radix: 16) ?? 0xB8C2D6)
	}
}
