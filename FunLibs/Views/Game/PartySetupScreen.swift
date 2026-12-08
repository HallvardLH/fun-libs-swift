import SwiftUI
import Supabase

/// Party setup, like the Expo app's `src/app/party/setup.tsx`: who's playing (each with a colour) and
/// how many words each player writes before passing the phone.
struct PartySetupScreen: View {
	let lib: Lib

	static let colors = ["#FF9E7A", "#8FB8FF", "#6FD3C1", "#C9A7FF", "#FFD84D", "#FF8FB1", "#9BE07A", "#FFC46B"]
	static let maxPlayers = 8
	static let maxNameLength = 20

	@Environment(AppRouter.self) private var router
	@Environment(SessionStore.self) private var session
	@Environment(\.str) private var str

	@State private var players: [Player] = []
	@State private var name = ""
	@State private var wordsPerTurn = 1
	@State private var loaded = false
	@State private var toast: String?
	@FocusState private var nameFocused: Bool

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 14) {
				VStack(alignment: .leading, spacing: 6) {
					Text(str.party.heading)
						.font(.system(size: 32, weight: .bold))
						.foregroundStyle(Color.ink)
						.accessibilityAddTraits(.isHeader)
					Text(str.party.intro)
						.font(.subheadline)
						.foregroundStyle(Color.ink2)
				}

				HStack(spacing: 10) {
					Image(systemName: "book")
						.font(.body.weight(.semibold))
					Text(str.party.storyWords(lib.title, lib.prompts.count))
						.font(.subheadline.weight(.semibold))
						.lineLimit(1)
						.frame(maxWidth: .infinity, alignment: .leading)
				}
				.foregroundStyle(GamePalette.tintInk)
				.padding(.vertical, 12)
				.padding(.horizontal, 14)
				.background(GamePalette.tint(for: lib.id), in: .rect(cornerRadius: 18))

				sectionLabel(str.party.players)
				if !players.isEmpty {
					VStack(spacing: 0) {
						ForEach(Array(players.enumerated()), id: \.element.name) { item in
							if item.offset > 0 {
								Divider().overlay(GamePalette.line)
							}
							playerRow(item.element, number: item.offset + 1)
						}
					}
					.padding(.horizontal, 14)
					.padding(.vertical, 2)
					.background(Color.surface, in: .rect(cornerRadius: 24))
					.shadow(color: Color.navy.opacity(0.08), radius: 14, y: 8)
				}

				sectionLabel(str.party.wordsPerTurn)
				Picker(str.party.wordsPerTurn, selection: $wordsPerTurn) {
					ForEach(1...3, id: \.self) { n in
						Text("\(n)").tag(n)
					}
				}
				.pickerStyle(.segmented)
			}
			.padding(.horizontal, 20)
			.padding(.top, 6)
			.padding(.bottom, 24)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.scrollDismissesKeyboard(.interactively)
		.background(Color.ground)
		.navigationTitle(str.party.title)
		.navigationBarTitleDisplayMode(.inline)
		.toolbar(.hidden, for: .tabBar)
		.safeAreaInset(edge: .bottom) { bottomBar }
		.gameToast($toast)
		.onAppear(perform: prefill)
	}

	private func sectionLabel(_ text: String) -> some View {
		Text(text)
			.font(.subheadline.weight(.bold))
			.foregroundStyle(Color.ink)
	}

	private func playerRow(_ player: Player, number: Int) -> some View {
		HStack(spacing: 12) {
			Text("\(number)")
				.font(.system(size: 15, weight: .heavy, design: .rounded))
				.foregroundStyle(GamePalette.ink3)
				.frame(width: 22, alignment: .leading)
			AvatarView(name: player.name, spec: AvatarSpec(color: player.color, symbol: "initial"), size: 40)
			Text(player.name)
				.font(.body.weight(.bold))
				.foregroundStyle(Color.ink)
				.lineLimit(1)
				.frame(maxWidth: .infinity, alignment: .leading)
			Button {
				withAnimation(.smooth) { players.removeAll { $0 == player } }
			} label: {
				Image(systemName: "xmark")
					.font(.body.weight(.semibold))
					.foregroundStyle(Color.ink2)
					.frame(width: 44, height: 44)
					.contentShape(.rect)
			}
			.buttonStyle(.plain)
			.accessibilityLabel(str.party.remove(player.name))
		}
		.frame(minHeight: 60)
	}

	/// The name field, Add and Start float on glass above the keyboard.
	private var bottomBar: some View {
		VStack(spacing: 10) {
			HStack(spacing: 8) {
				TextField(str.party.addPlayer, text: $name)
					.font(.body)
					.foregroundStyle(Color.ink)
					.submitLabel(.done)
					.focused($nameFocused)
					.onSubmit(add)
					.onChange(of: name) {
						if name.count > Self.maxNameLength { name = String(name.prefix(Self.maxNameLength)) }
					}
					.accessibilityLabel(str.party.playerName)
					.padding(.horizontal, 16)
					.frame(height: 52)
					.background(Color.surface, in: .rect(cornerRadius: 16))
					.overlay { RoundedRectangle(cornerRadius: 16).strokeBorder(GamePalette.line, lineWidth: 1.5) }

				Button(action: add) {
					Label(str.party.add, systemImage: "plus")
						.fontWeight(.bold)
						.frame(minHeight: 36)
				}
				.buttonStyle(.glassProminent)
				.tint(Color.navy)
				.foregroundStyle(.white)
				.controlSize(.large)
			}

			Button(action: startParty) {
				Label(players.count >= 2 ? str.party.start(players[0].name) : str.party.addTwo, systemImage: "chevron.right")
					.labelStyle(TrailingIconLabelStyle())
					.fontWeight(.bold)
					.frame(maxWidth: .infinity, minHeight: 36)
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)
			.controlSize(.large)
			.disabled(players.count < 2)
		}
		.padding(.horizontal, 20)
		.padding(.top, 10)
		.padding(.bottom, 8)
		.frame(maxWidth: 560)
		.frame(maxWidth: .infinity)
	}

	// MARK: Actions

	/// The last party's players, or just the signed-in user.
	private func prefill() {
		guard !loaded else { return }
		loaded = true
		if let last = PartyMemory.last, !last.players.isEmpty {
			players = last.players
			wordsPerTurn = min(max(last.wordsPerTurn, 1), 3)
		} else if let me = session.session?.user.userMetadata["username"]?.stringValue, !me.isEmpty {
			players = [Player(name: me, color: Self.colors[0])]
		}
	}

	private func add() {
		let n = name.trimmingCharacters(in: .whitespacesAndNewlines)
		guard !n.isEmpty else { return }
		if players.count >= Self.maxPlayers {
			toast = str.party.upTo(Self.maxPlayers)
			return
		}
		if players.contains(where: { $0.name.lowercased() == n.lowercased() }) {
			toast = str.party.nameTaken
			return
		}
		let used = Set(players.map(\.color))
		let color = Self.colors.first { !used.contains($0) } ?? AvatarSpec.colors[players.count % AvatarSpec.colors.count]
		withAnimation(.smooth) { players.append(Player(name: n, color: color)) }
		name = ""
		nameFocused = true
	}

	private func startParty() {
		guard players.count >= 2 else {
			toast = str.party.addTwo
			return
		}
		let config = PartyConfig(players: players, wordsPerTurn: wordsPerTurn)
		PartyMemory.remember(config)
		router.replaceTop(with: .play(lib, mode: .party, party: config))
	}
}
