import SwiftUI
import UIKit

/// Playing a story, one word at a time with the story hidden, then the finished story.
/// Like the Expo app's `src/app/lib/[id].tsx` (the game) and `src/app/story.tsx` (the result).
/// Party games pass the phone between players with a full-screen hand-over in the next player's colour.
struct GameScreen: View {
	let lib: Lib
	let mode: GameMode
	let party: PartyConfig?

	@Environment(AppRouter.self) private var router
	@Environment(AgeStore.self) private var age
	@Environment(\.str) private var str

	@State private var pointer = 0
	@State private var inputs: [String]
	@State private var value = ""
	@State private var finishing = false
	/// Party: the player the phone is being handed to, shown full screen until they tap in.
	@State private var passTo: Int?
	@State private var result: FinishedGame?
	@State private var counted = false
	/// Looked up once per word, not on every keystroke.
	@State private var help = ""
	@State private var canWand = false
	@State private var wandTaps = 0
	@FocusState private var fieldFocused: Bool
	@State private var scroll = ScrollPosition(edge: .top)

	private struct FinishedGame: Equatable {
		var inputs: [String]
		var removeAdsNudge: Bool
	}

	init(lib: Lib, mode: GameMode, party: PartyConfig?) {
		self.lib = lib
		self.mode = mode
		self.party = party
		_inputs = State(initialValue: Array(repeating: "", count: lib.prompts.count))
		let isParty = mode == .party && (party?.players.count ?? 0) > 1
		_passTo = State(initialValue: isParty ? 0 : nil)
	}

	// MARK: Derived state

	private var total: Int { lib.prompts.count }
	private var isLast: Bool { pointer >= total - 1 }
	private var isParty: Bool { mode == .party && players.count > 1 }
	private var players: [Player] { party?.players ?? [] }
	private var wordsPerTurn: Int { max(1, party?.wordsPerTurn ?? 1) }
	private var promptLabel: String { pointer < total ? lib.prompts[pointer].label : "" }
	private var label: String { LibEngine.displayPrompt(promptLabel) }
	/// Hints, wand words and the input's placeholder follow the story's language, not the app's.
	private var storyStr: Strings { Strings(language: lib.language) }

	private func playerFor(_ index: Int) -> Int {
		LibEngine.playerForWord(index, players: players.count, wordsPerTurn: wordsPerTurn)
	}

	private var player: Player? {
		guard isParty else { return nil }
		let index = playerFor(pointer)
		return players.indices.contains(index) ? players[index] : nil
	}

	/// The next player, when the phone changes hands after this word.
	private var nextPlayer: Player? {
		guard isParty, pointer < total - 1 else { return nil }
		let next = playerFor(pointer + 1)
		guard next != playerFor(pointer), players.indices.contains(next) else { return nil }
		return players[next]
	}

	// MARK: Body

	var body: some View {
		Group {
			if let result {
				FinishedStoryView(
					lib: lib,
					mode: mode,
					party: isParty ? party : nil,
					inputs: result.inputs,
					removeAdsNudge: result.removeAdsNudge,
					playAgain: playAgain
				)
				.transition(.opacity.combined(with: .scale(scale: 0.98)))
			} else if let passTo, isParty, players.indices.contains(passTo) {
				handover(to: passTo)
					.transition(.opacity)
			} else {
				prompting
			}
		}
		.toolbar(.hidden, for: .tabBar)
		.task {
			if isParty { PartyMemory.remember(party) }
			recordPlayOnce()
		}
		.onChange(of: pointer, initial: true) {
			help = LibEngine.describe(promptLabel, language: lib.language)
			canWand = LibEngine.hasFill(promptLabel, language: lib.language)
		}
	}

	// MARK: Prompting

	private var prompting: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 18) {
				if mode == .test {
					testBanner
				}
				VStack(alignment: .leading, spacing: 6) {
					Text(lib.title)
						.font(.largeTitle.weight(.bold))
						.foregroundStyle(Color.ink)
						.accessibilityAddTraits(.isHeader)
					if mode == .test {
						Text(str.game.byYouDraft)
							.font(.subheadline)
							.foregroundStyle(Color.ink2)
					} else if lib.isAI {
						Label(str.game.aiStory, systemImage: "sparkles")
							.font(.subheadline)
							.foregroundStyle(Color.ink2)
					} else {
						Byline(lib: lib, size: 24)
					}
				}

				promptCard

				if mode == .solo && canWand {
					Label(str.game.wandHint, systemImage: "lightbulb")
						.font(.subheadline)
						.foregroundStyle(Color.ink2)
				}
				if let nextPlayer {
					Text(handoverHint(nextPlayer.name))
						.font(.subheadline)
						.foregroundStyle(Color.ink2)
						.multilineTextAlignment(.center)
						.frame(maxWidth: .infinity)
				}
			}
			.padding(.horizontal, 20)
			.padding(.top, 6)
			.padding(.bottom, 24)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.scrollDismissesKeyboard(.never)
		.scrollPosition($scroll)
		// The hints sit under the text field, so the keyboard and the Back/Next bar covered them.
		// Once the keyboard is up, and on every new word while it stays up, scroll down to them.
		.task {
			for await _ in NotificationCenter.default.notifications(named: UIResponder.keyboardDidShowNotification) {
				withAnimation { scroll.scrollTo(edge: .bottom) }
			}
		}
		.onChange(of: pointer) {
			guard fieldFocused else { return }
			withAnimation { scroll.scrollTo(edge: .bottom) }
		}
		.background(Color.ground)
		.navigationBarTitleDisplayMode(.inline)
		.safeAreaInset(edge: .bottom) { controls }
		.toolbar { gameToolbar }
	}

	/// "After this word, pass the phone to **Mia**."
	private func handoverHint(_ name: String) -> AttributedString {
		var bold = AttributedString(name)
		bold.swiftUI.font = Font.subheadline.bold()
		return AttributedString(str.game.passAfter + " ") + bold + AttributedString(str.common.fullStop)
	}

	private var testBanner: some View {
		HStack(alignment: .top, spacing: 12) {
			Image(systemName: "eye")
				.font(.body.weight(.semibold))
			Text(testBannerText)
				.font(.subheadline)
				.frame(maxWidth: .infinity, alignment: .leading)
		}
		.foregroundStyle(GamePalette.tintInk)
		.padding(.vertical, 14)
		.padding(.horizontal, 16)
		.background(GamePalette.lemon, in: .rect(cornerRadius: 20))
	}

	private var testBannerText: AttributedString {
		var bold = AttributedString(str.game.onlyYou)
		bold.swiftUI.font = Font.subheadline.bold()
		return bold + AttributedString(" " + str.game.testPlaysDontCount)
	}

	@ToolbarContentBuilder
	private var gameToolbar: some ToolbarContent {
		if mode != .test {
			// Any story can be played as a party: community, pack or AI.
			if mode != .party {
				ToolbarItem(placement: .topBarTrailing) {
					Button {
						router.push(.partySetup(lib))
					} label: {
						Label(str.game.party, systemImage: "person.2.fill")
							.labelStyle(.titleAndIcon)
							.fontWeight(.bold)
					}
					.buttonStyle(.glassProminent)
					.tint(Color.marker)
					.foregroundStyle(Color.navy)
					.accessibilityLabel(str.game.playWithFriends)
				}
			}
			if lib.isAI {
				ToolbarItem(placement: .topBarTrailing) {
					Button {
						router.aiRetry = true; router.go(to: .ai)
					} label: {
						Label(str.game.writeDifferent, systemImage: "arrow.clockwise")
					}
				}
			}
			if lib.pack == nil, !lib.isAI, !age.isKid {
				ToolbarItem(placement: .topBarTrailing) {
					LikePill(libID: lib.id)
				}
				ToolbarItem(placement: .topBarTrailing) {
					StoryMenuButton(lib: lib, onDeleted: { router.pop() })
				}
			}
		}
	}

	// MARK: Prompt card

	/// Like the Expo app's `PromptCard`.
	private var promptCard: some View {
		VStack(alignment: .leading, spacing: 14) {
			if let player {
				turnBanner(player)
			}
			HStack {
				Text(str.game.wordOf(pointer + 1, total))
					.font(.footnote.weight(.bold))
					.textCase(.uppercase)
					.foregroundStyle(Color.ink2)
				Spacer()
				Label(str.game.storyHidden, systemImage: "eye.slash")
					.font(.footnote)
					.foregroundStyle(Color.ink2)
			}
			GameProgress(total: total, index: pointer)

			VStack(alignment: .leading, spacing: 4) {
				Text(label)
					.font(.system(size: 38, weight: .heavy, design: .rounded))
					.foregroundStyle(Color.ink)
					.accessibilityAddTraits(.isHeader)
					.id(pointer)
				if !help.isEmpty {
					Text(help)
						.font(.callout)
						.foregroundStyle(Color.ink2)
				}
			}
			.padding(.top, 6)

			HStack(spacing: 8) {
				TextField(storyStr.game.typeA(label), text: $value)
					.font(.title3)
					.foregroundStyle(Color.ink)
					.textInputAutocapitalization(.never)
					.autocorrectionDisabled()
					.submitLabel(.next)
					.focused($fieldFocused)
					.onSubmit { Task { await go(1) } }
					.accessibilityLabel(label)
					.padding(.horizontal, 16)
					.frame(height: 58)
					.background(GamePalette.surface2, in: .rect(cornerRadius: 18))
					.overlay {
						RoundedRectangle(cornerRadius: 18)
							.strokeBorder(fieldFocused ? Color.ink : GamePalette.line, lineWidth: fieldFocused ? 2 : 1.5)
					}
					.background {
						if fieldFocused {
							RoundedRectangle(cornerRadius: 22)
								.fill(Color.marker.opacity(0.55))
								.padding(-4)
						}
					}

				if canWand {
					// The wand fills in a random word of the right kind, in the story's language.
					Button {
						value = LibEngine.fill(promptLabel, language: lib.language)
						wandTaps += 1
					} label: {
						Image(systemName: "wand.and.sparkles")
							.font(.title2.weight(.semibold))
							.foregroundStyle(Color.navy)
							.frame(width: 58, height: 58)
							.background(Color.marker, in: .rect(cornerRadius: 18))
					}
					.buttonStyle(.plain)
					.accessibilityLabel(storyStr.game.suggest(label))
					.sensoryFeedback(.selection, trigger: wandTaps)
					.keepsKeyboardOpen()
				}
			}
		}
		.padding(20)
		.background(Color.surface, in: .rect(cornerRadius: 28))
		.shadow(color: Color.navy.opacity(0.08), radius: 14, y: 8)
	}

	private func turnBanner(_ player: Player) -> some View {
		HStack(spacing: 12) {
			AvatarView(name: player.name, spec: AvatarSpec(color: "#FFFFFF", symbol: "initial"), size: 40)
			VStack(alignment: .leading, spacing: 2) {
				Text(str.game.turn(player.name))
					.font(.system(size: 19, weight: .bold, design: .rounded))
				Text(str.game.turnWord((pointer % wordsPerTurn) + 1, min(wordsPerTurn, total)))
					.font(.footnote.weight(.semibold))
			}
			.foregroundStyle(Color.navy)
			Spacer(minLength: 0)
		}
		.padding(.vertical, 12)
		.padding(.horizontal, 14)
		.background(Color(hexString: player.color), in: .rect(cornerRadius: 20))
		.padding(.bottom, 2)
	}

	/// Back and Next float on Liquid Glass above the content and the keyboard.
	private var controls: some View {
		GlassEffectContainer(spacing: 12) {
			HStack(spacing: 12) {
				Button {
					Task { await go(-1) }
				} label: {
					Label(str.common.back, systemImage: "chevron.left")
						.fontWeight(.semibold)
						.frame(maxWidth: .infinity, minHeight: 36)
				}
				.buttonStyle(.glass)
				.disabled(pointer == 0 || finishing)

				Button {
					Task { await go(1) }
				} label: {
					Group {
						if finishing {
							ProgressView().tint(Color.navy)
						} else {
							Label(isLast ? str.game.finish : str.game.next, systemImage: isLast ? "checkmark" : "chevron.right")
								.labelStyle(TrailingIconLabelStyle())
								.fontWeight(.bold)
						}
					}
					.frame(maxWidth: .infinity, minHeight: 36)
				}
				.buttonStyle(.glassProminent)
				.tint(Color.marker)
				.foregroundStyle(Color.navy)
				.disabled(finishing)
			}
			.controlSize(.large)
		}
		.padding(.horizontal, 20)
		.padding(.top, 10)
		.padding(.bottom, 8)
		.frame(maxWidth: 560)
		.frame(maxWidth: .infinity)
		// Back and Next move between words with the keyboard up; a tap here mustn't close it
		// (it would close and reopen, making the screen jump).
		.keepsKeyboardOpen()
	}

	// MARK: Party hand-over

	/// Full screen so the next player doesn't see the previous words.
	private func handover(to index: Int) -> some View {
		let p = players[index]
		let color = Color(hexString: p.color)
		let turnStart = pointer + 1
		let turnEnd = min(total, pointer + wordsPerTurn)
		return VStack(spacing: 0) {
			HStack {
				Button {
					router.pop()
				} label: {
					Image(systemName: "xmark")
						.font(.body.weight(.bold))
						.foregroundStyle(Color.navy)
						.frame(width: 44, height: 44)
						.background(Color.white.opacity(0.45), in: .rect(cornerRadius: 14))
				}
				.buttonStyle(.plain)
				.accessibilityLabel(str.game.endParty)
				Spacer()
				HStack(spacing: -8) {
					ForEach(Array(players.enumerated()), id: \.offset) { item in
						AvatarView(
							name: item.element.name,
							spec: AvatarSpec(color: item.element.color, symbol: "initial"),
							size: 34,
							ring: item.offset == index ? Color.navy : color
						)
					}
				}
			}
			.padding(.horizontal, 16)
			.padding(.top, 8)
			.frame(height: 64)

			VStack(spacing: 14) {
				AvatarView(name: p.name, spec: AvatarSpec(color: "#FFFFFF", symbol: "initial"), size: 120)
				Text(str.game.passTo)
					.font(.system(size: 18, weight: .semibold))
					.padding(.top, 10)
				Text(p.name)
					.font(.system(size: 64, weight: .heavy, design: .rounded))
					.minimumScaleFactor(0.4)
					.lineLimit(2)
					.multilineTextAlignment(.center)
					.accessibilityAddTraits(.isHeader)
				Label(str.game.noPeeking, systemImage: "eye.slash")
					.font(.system(size: 15, weight: .semibold))
					.padding(.horizontal, 14)
					.padding(.vertical, 8)
					.background(Color.white.opacity(0.5), in: .capsule)
			}
			.foregroundStyle(Color.navy)
			.padding(.horizontal, 28)
			.frame(maxWidth: .infinity, maxHeight: .infinity)

			VStack(spacing: 6) {
				Button {
					withAnimation(.smooth) { passTo = nil }
				} label: {
					Text(str.game.showMyWords(p.name))
						.fontWeight(.bold)
						.frame(maxWidth: .infinity, minHeight: 36)
				}
				.buttonStyle(.glassProminent)
				.tint(Color.navy)
				.foregroundStyle(.white)
				.controlSize(.large)
				Text(str.game.wordRange(turnStart, turnEnd, total))
					.font(.system(size: 14, weight: .semibold))
					.foregroundStyle(Color.navy)
			}
			.padding(.horizontal, 24)
			.padding(.bottom, 20)
			.frame(maxWidth: 520)
		}
		.frame(maxWidth: .infinity, maxHeight: .infinity)
		.background(color.ignoresSafeArea())
		.toolbar(.hidden, for: .navigationBar)
	}

	// MARK: Actions

	/// Counts a play once per game: not for test plays, unsaved AI stories or paid pack stories.
	private func recordPlayOnce() {
		guard !counted, mode != .test, !lib.isAI, lib.pack == nil else { return }
		counted = true
		let id = lib.id
		Task { await API.recordPlay(id) }
	}

	private func go(_ direction: Int) async {
		guard !finishing, total > 0 else { return }
		var next = inputs
		if next.count < total { next += Array(repeating: "", count: total - next.count) }
		next[pointer] = value.trimmingCharacters(in: .whitespacesAndNewlines)
		inputs = next

		if direction < 0 {
			guard pointer > 0 else { return }
			pointer -= 1
			value = next[pointer]
			return
		}

		if isLast {
			finishing = true
			fieldFocused = false
			// No ads on paid pack stories, even for people who still see ads elsewhere.
			var removeAdsNudge = false
			if mode != .test, lib.pack == nil {
				removeAdsNudge = await Ads.showInterstitial()
			}
			withAnimation(.smooth) {
				result = FinishedGame(inputs: next, removeAdsNudge: removeAdsNudge)
			}
			finishing = false
			return
		}

		let current = playerFor(pointer)
		let nextPointer = pointer + 1
		pointer = nextPointer
		value = next[nextPointer]
		if isParty, playerFor(nextPointer) != current {
			fieldFocused = false
			withAnimation(.smooth) { passTo = playerFor(nextPointer) }
		} else {
			fieldFocused = true
		}
	}

	/// "Play again" on the finished story: a fresh solo or AI game here, a new party round through
	/// setup, and back to the editor for a test play.
	private func playAgain() {
		if mode == .test {
			router.pop()
			return
		}
		if isParty {
			router.replaceTop(with: .partySetup(lib))
			return
		}
		inputs = Array(repeating: "", count: total)
		value = ""
		pointer = 0
		finishing = false
		counted = false
		withAnimation(.smooth) { result = nil }
		recordPlayOnce()
	}
}

/// The last party's players, so a new round starts with them. Like the Expo game store's `players`.
enum PartyMemory {
	private(set) static var last: PartyConfig?

	static func remember(_ config: PartyConfig?) {
		if let config { last = config }
	}
}

/// Segments for short stories, a smooth bar for long ones, like the Expo app's `Progress`.
struct GameProgress: View {
	let total: Int
	let index: Int
	@Environment(\.str) private var str

	var body: some View {
		Group {
			if total > 12 {
				GeometryReader { geo in
					let step = geo.size.width / CGFloat(max(total, 1))
					ZStack(alignment: .leading) {
						Capsule().fill(Color.track)
						Capsule().fill(Color.primaryInk)
							.frame(width: step * CGFloat(index))
						Capsule().fill(Color.marker)
							.frame(width: max(geo.size.width * 0.03, step))
							.offset(x: step * CGFloat(index))
					}
					.clipShape(.capsule)
				}
				.frame(height: 8)
			} else {
				HStack(spacing: 4) {
					ForEach(0..<max(total, 0), id: \.self) { i in
						Capsule()
							.fill(i < index ? Color.primaryInk : i == index ? Color.marker : Color.track)
							.frame(height: 6)
					}
				}
			}
		}
		.animation(.smooth, value: index)
		.accessibilityElement()
		.accessibilityLabel(str.game.wordOf(index + 1, total))
		.accessibilityAddTraits(.updatesFrequently)
	}
}

#Preview {
	NavigationStack { GameScreen(lib: .sample, mode: .solo, party: nil) }
}
