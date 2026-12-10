import SwiftUI
import UIKit

/// The finished story, like the Expo app's `src/app/story.tsx`: the words highlighted (each party
/// player's in their colour), copy and share, publishing the play for others to laugh at, and playing again.
struct FinishedStoryView: View {
	let lib: Lib
	let mode: GameMode
	/// Set for a party game with at least two players.
	let party: PartyConfig?
	let inputs: [String]
	/// Set by the game now and then after a full-screen ad.
	let removeAdsNudge: Bool
	let playAgain: () -> Void

	@Environment(AppRouter.self) private var router
	@Environment(SessionStore.self) private var session
	@Environment(AgeStore.self) private var age
	@Environment(PurchaseStore.self) private var purchases
	@Environment(LanguageSettings.self) private var languages
	@Environment(EditorStore.self) private var editor
	@Environment(\.str) private var str

	@State private var sharing = false
	@State private var confirming = false
	@State private var published = false
	@State private var publishing = false
	@State private var toast: String?
	@State private var aiStatus: GameAIStatus?

	private var isParty: Bool { party != nil }
	private var ai: Bool { lib.isAI }
	private var players: [Player] { party?.players ?? [] }
	/// Community and free stories only: pack stories are paid, and AI stories aren't stored.
	private var canPublish: Bool { mode != .test && !ai && lib.pack == nil && lib.id > 0 && !age.isKid }
	private var showRemoveAds: Bool { removeAdsNudge && !purchases.adsRemoved }

	/// Each word in the colour of the player who wrote it.
	private var wordColors: [Color?]? {
		guard let party, party.players.count > 1 else { return nil }
		return lib.prompts.indices.map { i in
			let player = LibEngine.playerForWord(i, players: party.players.count, wordsPerTurn: max(1, party.wordsPerTurn))
			return party.players.indices.contains(player) ? Color(hexString: party.players[player].color) : nil
		}
	}

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 14) {
				Label(eyebrow, systemImage: isParty ? "person.2.fill" : "sparkles")
					.labelStyle(.titleAndIcon)
					.font(.footnote.weight(.bold))
					.textCase(.uppercase)
					.foregroundStyle(Color.navy)
					.padding(.horizontal, 12)
					.padding(.vertical, 5)
					.background(Color.marker, in: .capsule)

				VStack(alignment: .leading, spacing: 6) {
					Text(lib.title)
						.font(.largeTitle.weight(.bold))
						.foregroundStyle(Color.ink)
						.accessibilityAddTraits(.isHeader)
					if mode != .test && !ai {
						Byline(lib: lib, size: 24)
					}
				}

				if isParty {
					ScrollView(.horizontal, showsIndicators: false) {
						HStack(spacing: 8) {
							ForEach(Array(players.enumerated()), id: \.offset) { item in
								HStack(spacing: 6) {
									AvatarView(name: item.element.name, spec: AvatarSpec(color: item.element.color, symbol: "initial"), size: 26)
									Text(item.element.name)
										.font(.subheadline.weight(.bold))
										.foregroundStyle(Color.ink)
								}
								.padding(.leading, 4)
								.padding(.trailing, 12)
								.frame(height: 34)
								.background(Color.surface, in: .capsule)
								.shadow(color: Color.navy.opacity(0.08), radius: 6, y: 3)
							}
						}
						.padding(.vertical, 6)
					}
					.scrollClipDisabled()
				}

				StoryTextView(lib: lib, inputs: inputs, wordColors: wordColors)
					.padding(20)
					.background(Color.surface, in: .rect(cornerRadius: 28))
					.shadow(color: Color.navy.opacity(0.08), radius: 14, y: 8)

				if showRemoveAds {
					RemoveAdsNudge { router.push(.store) }
				}
			}
			.padding(.horizontal, 20)
			.padding(.top, 6)
			.padding(.bottom, 16)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.navigationBarTitleDisplayMode(.inline)
		.navigationBarBackButtonHidden(true)
		.toolbar {
			ToolbarItem(placement: .topBarLeading) {
				// Back from a finished story goes all the way back, like `router.dismissTo('/play')`.
				Button {
					router.popToRoot()
				} label: {
					Label(str.common.back, systemImage: "chevron.backward")
				}
			}
			if mode != .test, !ai, lib.pack == nil, !age.isKid {
				ToolbarItem(placement: .topBarTrailing) {
					LikePill(libID: lib.id)
				}
			}
		}
		// A bar, not a plain inset: the scroll edge effect fades the story out under the buttons, so the
		// text doesn't show through between them.
		.safeAreaBar(edge: .bottom) { actions }
		.scrollEdgeEffectStyle(.hard, for: .bottom)
		.sheet(isPresented: $sharing) {
			StoryShareSheet(lib: lib)
		}
		.sheet(isPresented: $confirming) {
			publishConfirmation
		}
		.gameToast($toast)
		.task {
			guard ai, !session.isGuest, session.userID != nil else { return }
			aiStatus = try? await API.gameAIStatus(language: languages.language)
		}
	}

	private var eyebrow: String {
		if mode == .test { return str.story.testPlay }
		if isParty { return str.story.partyStory }
		if ai { return str.story.yourAiStory }
		return str.story.yourStory
	}

	// MARK: Actions

	@ViewBuilder
	private var actions: some View {
		GlassEffectContainer(spacing: 10) {
			VStack(spacing: 10) {
				if ai {
					aiActions
				} else {
					storyActions
				}
			}
			.controlSize(.large)
		}
		.padding(.horizontal, 20)
		.padding(.top, 12)
		.padding(.bottom, 10)
		.frame(maxWidth: 560)
		.frame(maxWidth: .infinity)
	}

	@ViewBuilder
	private var aiActions: some View {
		Button {
			router.aiRetry = true; router.go(to: .ai)
		} label: {
			wide(str.story.makeAnother, systemImage: "arrow.clockwise")
		}
		.buttonStyle(.glassProminent)
		.tint(Color.marker)
		.foregroundStyle(Color.navy)

		HStack(spacing: 10) {
			Button(action: playAgain) {
				wide(str.story.playAgain, systemImage: "arrow.counterclockwise")
			}
			.buttonStyle(.glass)
			Button {
				router.go(to: .ai)
			} label: {
				wide(str.story.newIdea, systemImage: "sparkles")
			}
			.buttonStyle(.glass)
		}

		Button(action: editAndPublish) {
			Label(str.story.editAndPublish, systemImage: "pencil")
				.font(.subheadline.weight(.bold))
				.underline()
				.foregroundStyle(Color.ink)
				.frame(minHeight: 44)
		}
		.buttonStyle(.plain)

		if let aiStatus, !aiStatus.plus {
			GamePlusNudge(left: aiStatus.left) { router.push(.plus) }
		}
	}

	@ViewBuilder
	private var storyActions: some View {
		Button(action: copyText) {
			wide(str.story.copyStory, systemImage: "doc.on.doc")
		}
		.buttonStyle(.glass)

		if canPublish {
			Button {
				if session.isGuest || session.userID == nil {
					toast = str.story.createToShare
				} else {
					confirming = true
				}
			} label: {
				wide(published ? str.story.shared : str.story.shareWords, systemImage: published ? "checkmark" : "person.2.fill")
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)
			.disabled(published)
		}

		HStack(spacing: 10) {
			if mode == .test {
				Button {
					router.pop()
				} label: {
					wide(str.story.backToEditing, systemImage: "pencil")
				}
				.buttonStyle(.glass)
				Button {
					router.go(to: .create)
				} label: {
					wide(str.common.publish, systemImage: "arrow.up.circle")
				}
				.buttonStyle(.glassProminent)
				.tint(Color.marker)
				.foregroundStyle(Color.navy)
			} else {
				Button(action: playAgain) {
					wide(isParty ? str.story.newRound : str.story.playAgain, systemImage: "arrow.counterclockwise")
				}
				.buttonStyle(.glass)
				if lib.pack == nil {
					Button {
						sharing = true
					} label: {
						wide(str.story.share, systemImage: "link")
					}
					.buttonStyle(.glassProminent)
					.tint(Color.marker)
					.foregroundStyle(Color.navy)
				}
			}
		}
	}

	private func wide(_ title: String, systemImage: String) -> some View {
		Label(title, systemImage: systemImage)
			.fontWeight(.bold)
			.lineLimit(1)
			.minimumScaleFactor(0.8)
			.frame(maxWidth: .infinity, minHeight: 36)
	}

	/// Copies the title and story, to paste into a chat.
	private func copyText() {
		UIPasteboard.general.string = "\(lib.title)\n\n\(LibEngine.storyText(lib, answers: inputs))"
		toast = str.story.storyCopied
	}

	/// Opens an AI story in the editor, to change it and publish it to Community.
	private func editAndPublish() {
		editor.newStory()
		editor.title = lib.title
		editor.body = LibEngine.reconstruct(lib)
		editor.kidFriendly = lib.kidFriendly
		editor.language = Language(rawValue: lib.language)
		router.go(to: .create)
	}

	/// Shares this finished story in Plays, for others to laugh at. Guests can't.
	private func publish() async {
		guard !session.isGuest, let userID = session.userID else {
			toast = str.story.createToShare
			return
		}
		publishing = true
		defer { publishing = false }
		do {
			_ = try await API.publishPlay(userID: userID, libID: lib.id, inputs: inputs)
			published = true
			confirming = false
			toast = "\(str.story.shared)\n\(str.story.sharedSub)"
		} catch {
			toast = "\(str.common.error)\n\(error.localizedDescription)"
		}
	}

	// MARK: Publish confirmation

	private var publishConfirmation: some View {
		VStack(alignment: .leading, spacing: 18) {
			Text(str.story.shareQuestion)
				.font(.title2.weight(.bold))
				.foregroundStyle(Color.ink)
			Text(str.story.shareBody(lib.title, isParty))
				.font(.body)
				.foregroundStyle(Color.ink2)
			VStack(alignment: .leading, spacing: 10) {
				confirmRow("person", str.story.showsName)
				confirmRow("heart", str.story.othersCanLike)
				confirmRow("trash", str.story.deleteAnyTime)
			}
			Spacer(minLength: 0)
			GlassEffectContainer(spacing: 10) {
				VStack(spacing: 10) {
					Button {
						Task { await publish() }
					} label: {
						Group {
							if publishing {
								ProgressView().tint(Color.navy)
							} else {
								Label(str.story.shareIt, systemImage: "person.2.fill")
									.fontWeight(.bold)
							}
						}
						.frame(maxWidth: .infinity, minHeight: 36)
					}
					.buttonStyle(.glassProminent)
					.tint(Color.marker)
					.foregroundStyle(Color.navy)
					.disabled(publishing)

					Button {
						confirming = false
					} label: {
						Text(str.common.notNow)
							.fontWeight(.semibold)
							.frame(maxWidth: .infinity, minHeight: 36)
					}
					.buttonStyle(.glass)
				}
				.controlSize(.large)
			}
		}
		.padding(24)
		.presentationDetents([.medium, .large])
		.presentationDragIndicator(.visible)
		.gameToast($toast)
	}

	private func confirmRow(_ systemImage: String, _ text: String) -> some View {
		HStack(spacing: 12) {
			Image(systemName: systemImage)
				.font(.body)
				.foregroundStyle(Color.ink2)
				.frame(width: 24)
			Text(text)
				.font(.subheadline)
				.foregroundStyle(Color.ink)
				.frame(maxWidth: .infinity, alignment: .leading)
		}
	}
}

/// Shares a link that opens the story so friends can play it themselves. Like the Expo app's `ShareSheet`.
struct StoryShareSheet: View {
	let lib: Lib
	@Environment(\.str) private var str
	@State private var toast: String?

	private var link: URL { DeepLinks.storyLink(lib.id, pack: lib.pack) }

	var body: some View {
		VStack(alignment: .leading, spacing: 16) {
			Text(str.share.title)
				.font(.title2.weight(.bold))
				.foregroundStyle(Color.ink)
			Text(str.share.intro)
				.font(.subheadline)
				.foregroundStyle(Color.ink2)

			VStack(spacing: 0) {
				HStack(spacing: 12) {
					Image(systemName: "text.badge.star")
						.font(.system(size: 20, weight: .bold))
						.foregroundStyle(Color.navy)
						.frame(width: 44, height: 44)
						.background(Color.marker, in: .rect(cornerRadius: 12))
					VStack(alignment: .leading, spacing: 2) {
						Text(lib.title)
							.font(.headline)
							.lineLimit(1)
						Text(str.share.playIt(lib.wordCount))
							.font(.footnote.weight(.semibold))
							.opacity(0.85)
					}
					.foregroundStyle(GamePalette.tintInk)
					Spacer(minLength: 0)
				}
				.padding(16)
				.background(GamePalette.tint(for: lib.id))

				HStack(spacing: 8) {
					Image(systemName: "link")
						.font(.footnote)
					Text(link.absoluteString)
						.font(.footnote)
						.lineLimit(1)
						.truncationMode(.middle)
					Spacer(minLength: 0)
				}
				.foregroundStyle(Color.ink2)
				.padding(.vertical, 12)
				.padding(.horizontal, 16)
				.background(GamePalette.surface2)
			}
			.clipShape(.rect(cornerRadius: 22))
			.overlay { RoundedRectangle(cornerRadius: 22).strokeBorder(GamePalette.line, lineWidth: 1) }

			Spacer(minLength: 0)

			GlassEffectContainer(spacing: 10) {
				HStack(spacing: 10) {
					Button {
						UIPasteboard.general.string = link.absoluteString
						toast = str.share.copied
					} label: {
						Label(str.share.copy, systemImage: "doc.on.doc")
							.fontWeight(.bold)
							.frame(maxWidth: .infinity, minHeight: 36)
					}
					.buttonStyle(.glass)

					ShareLink(item: link, message: Text(str.share.message(lib.title))) {
						Label(str.share.share, systemImage: "square.and.arrow.up")
							.fontWeight(.bold)
							.frame(maxWidth: .infinity, minHeight: 36)
					}
					.buttonStyle(.glassProminent)
					.tint(Color.marker)
					.foregroundStyle(Color.navy)
				}
				.controlSize(.large)
			}
		}
		.padding(24)
		.presentationDetents([.medium])
		.presentationDragIndicator(.visible)
		.gameToast($toast)
	}
}
