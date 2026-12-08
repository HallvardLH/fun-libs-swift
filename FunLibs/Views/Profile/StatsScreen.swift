import Foundation
import SwiftUI

/// Your stats, like the Expo app's `stats.tsx`: the stat tiles, then plays per story as bars, most played first.
struct StatsScreen: View {
	@Environment(SessionStore.self) private var session
	@Environment(\.str) private var str
	@State private var stats: ProfileStats?
	@State private var libs: [Lib] = []

	private var maxPlays: Int { max(1, libs.map(\.plays).max() ?? 0) }

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 14) {
				StatBlock(stats: stats)

				HStack(alignment: .firstTextBaseline) {
					Text(str.stats.byStory)
						.font(.title3.weight(.bold))
						.foregroundStyle(Color.ink)
						.accessibilityAddTraits(.isHeader)
					Spacer(minLength: 8)
					Text(str.stats.mostPlayedFirst)
						.font(.footnote.weight(.semibold))
						.foregroundStyle(Color.ink2)
				}

				VStack(spacing: 0) {
					if libs.isEmpty {
						Text(str.stats.publishToSee)
							.foregroundStyle(Color.ink2)
							.padding(.vertical, 18)
							.frame(maxWidth: .infinity, alignment: .leading)
					} else {
						ForEach(Array(libs.enumerated()), id: \.element.id) { index, lib in
							if index > 0 {
								Divider().overlay(Color.track)
							}
							StatsStoryRow(lib: lib, maxPlays: maxPlays)
						}
					}
				}
				.padding(.horizontal, 16)
				.background(Color.surface, in: .rect(cornerRadius: 24))

				Text(str.stats.playCounts)
					.font(.footnote)
					.foregroundStyle(Color.ink2)
			}
			.padding(.horizontal, 20)
			.padding(.top, 8)
			.padding(.bottom, 24)
			.frame(maxWidth: 560)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.navigationTitle(str.stats.title)
		.toolbarTitleDisplayMode(.inline)
		.refreshable { await load() }
		.task { await load() }
	}

	/// The stats and the first page of stories (most played first), as the Expo screen shows.
	private func load() async {
		guard let id = session.userID else { return }
		if let fresh = try? await API.profileStats(id) { stats = fresh }
		if let page = try? await API.authorLibs(id, page: 0) { libs = page }
	}
}

private struct StatsStoryRow: View {
	let lib: Lib
	let maxPlays: Int
	@Environment(\.str) private var str

	var body: some View {
		VStack(alignment: .leading, spacing: 8) {
			HStack(alignment: .firstTextBaseline, spacing: 8) {
				Text(lib.title)
					.font(.headline)
					.foregroundStyle(Color.ink)
					.lineLimit(1)
					.frame(maxWidth: .infinity, alignment: .leading)
				HStack(spacing: 4) {
					Image(systemName: "heart.fill")
						.font(.caption)
					Text(ProfileFormat.number(lib.likeCount, language: str.language))
						.font(.footnote.weight(.bold))
				}
				.foregroundStyle(Color.ink2)
				.accessibilityElement(children: .combine)
			}
			HStack(spacing: 10) {
				GeometryReader { geo in
					ZStack(alignment: .leading) {
						Capsule().fill(Color.track)
						Capsule()
							.fill(Color.primaryInk)
							.frame(width: geo.size.width * CGFloat(lib.plays) / CGFloat(maxPlays))
					}
				}
				.frame(height: 10)
				.accessibilityHidden(true)
				Text(str.counts.plays(ProfileFormat.number(lib.plays, language: str.language)))
					.font(.subheadline.weight(.bold))
					.foregroundStyle(Color.ink)
					.frame(width: 80, alignment: .trailing)
					.lineLimit(1)
					.minimumScaleFactor(0.7)
			}
			Text(detail)
				.font(.footnote)
				.foregroundStyle(Color.ink2)
		}
		.padding(.vertical, 14)
	}

	/// "12 words · Funny, Spooky"
	private var detail: String {
		var text = str.counts.words(lib.wordCount)
		if !lib.tags.isEmpty {
			text += " · " + lib.tags.map { tagLabel($0) }.joined(separator: ", ")
		}
		return text
	}

	private func tagLabel(_ tag: String) -> String {
		let label = str.dynamic("tags.\(tag)")
		return label.isEmpty || label == "tags.\(tag)" ? tag : label
	}
}
