import Foundation
import SwiftUI

/// Pick a colour and a symbol for the profile picture. Like the Expo app's `app/avatar.tsx`.
struct AvatarPickerScreen: View {
	@Environment(SessionStore.self) private var session
	@Environment(\.dismiss) private var dismiss
	@Environment(\.str) private var str

	@State private var spec: AvatarSpec?
	@State private var busy = false
	@State private var alert: AuthAlertMessage?

	private let columns = Array(repeating: GridItem(.flexible(), spacing: 10), count: 7)

	private var name: String { session.metadataUsername ?? session.profile?.username ?? str.common.you }
	private var current: AvatarSpec { spec ?? session.metadataAvatar }

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 22) {
				AvatarView(name: name, spec: current, size: 120, ring: Color.surface)
					.padding(.vertical, 18)
					.frame(maxWidth: .infinity)
					.background(Color.authTealTint, in: .rect(cornerRadius: 28))
				colours
				symbols
			}
			.padding(.horizontal, 20)
			.padding(.top, 10)
			.padding(.bottom, 16)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.navigationTitle(str.avatar.title)
		.navigationBarTitleDisplayMode(.inline)
		.safeAreaInset(edge: .bottom, spacing: 0) { buttons }
		.authAlert($alert)
	}

	private var colours: some View {
		VStack(alignment: .leading, spacing: 10) {
			Text(str.avatar.colour)
				.font(.subheadline.weight(.bold))
				.foregroundStyle(Color.ink)
			LazyVGrid(columns: columns, spacing: 10) {
				ForEach(Array(AvatarSpec.colors.enumerated()), id: \.element) { i, color in
					let on = current.color == color
					Button {
						spec = AvatarSpec(color: color, symbol: current.symbol)
					} label: {
						Circle()
							.fill(Color(hexString: color))
							.overlay {
								if on {
									Circle().strokeBorder(Color.ink, lineWidth: 3)
									Image(systemName: "checkmark")
										.font(.system(size: 16, weight: .bold))
										.foregroundStyle(Color.navy)
								}
							}
							.aspectRatio(1, contentMode: .fit)
					}
					.buttonStyle(.plain)
					.accessibilityLabel(str.avatar.colourN(i + 1))
					.accessibilityAddTraits(on ? .isSelected : [])
				}
			}
		}
	}

	private var symbols: some View {
		VStack(alignment: .leading, spacing: 10) {
			Text(str.avatar.symbol)
				.font(.subheadline.weight(.bold))
				.foregroundStyle(Color.ink)
			LazyVGrid(columns: columns, spacing: 10) {
				ForEach(AvatarSpec.symbols, id: \.id) { symbol in
					let on = current.symbol == symbol.id
					Button {
						spec = AvatarSpec(color: current.color, symbol: symbol.id)
					} label: {
						RoundedRectangle(cornerRadius: 16)
							.fill(Color.surface)
							.overlay {
								RoundedRectangle(cornerRadius: 16)
									.strokeBorder(on ? Color.ink : Color.authLine, lineWidth: on ? 2.5 : 1.5)
							}
							.overlay {
								if let image = symbol.systemImage {
									Image(systemName: image)
										.font(.system(size: 20, weight: .semibold))
										.foregroundStyle(Color.ink)
								} else {
									Text(String(name.prefix(1)).uppercased())
										.font(.system(size: 22, weight: .heavy, design: .rounded))
										.foregroundStyle(Color.ink)
								}
							}
							.aspectRatio(1, contentMode: .fit)
					}
					.buttonStyle(.plain)
					.accessibilityLabel(str.dynamic("avatar.symbols.\(symbol.id)"))
					.accessibilityAddTraits(on ? .isSelected : [])
				}
			}
		}
	}

	private var buttons: some View {
		GlassEffectContainer(spacing: 10) {
			HStack(spacing: 10) {
				Button {
					dismiss()
				} label: {
					Text(str.common.cancel)
						.font(.headline)
						.frame(maxWidth: .infinity)
				}
				.buttonStyle(.glass)
				.controlSize(.large)
				Button(action: save) {
					ZStack {
						Text(str.avatar.save).opacity(busy ? 0 : 1)
						if busy { ProgressView().tint(Color.navy) }
					}
					.font(.headline)
					.frame(maxWidth: .infinity)
				}
				.buttonStyle(.glassProminent)
				.tint(Color.marker)
				.foregroundStyle(Color.navy)
				.controlSize(.large)
				.disabled(busy)
			}
		}
		.frame(maxWidth: 520)
		.padding(.horizontal, 20)
		.padding(.top, 12)
		.padding(.bottom, 16)
		.frame(maxWidth: .infinity)
	}

	private func save() {
		guard let userID = session.userID, !busy else { return }
		let chosen = current
		busy = true
		Task {
			do {
				try await API.updateAvatar(userID: userID, avatar: chosen.encoded)
				await session.loadProfile()
				busy = false
				dismiss()
			} catch {
				busy = false
				alert = .error(error, title: str.avatar.couldntUpdate)
			}
		}
	}
}
