import SwiftUI

/// `/lib/[id]`: loads a story by id (from a pack when `pack` is set), then plays it solo.
struct LibLoaderScreen: View {
	let id: Int
	let pack: PackID?
	@Environment(AgeStore.self) private var age
	@Environment(\.str) private var str
	@State private var lib: Lib?
	@State private var failed = false

	var body: some View {
		Group {
			if let lib {
				GameScreen(lib: lib, mode: .solo, party: nil)
			} else {
				VStack {
					if failed {
						Text(str.game.couldntLoad)
							.font(.body)
							.foregroundStyle(Color.ink2)
							.multilineTextAlignment(.center)
							.padding(.horizontal, 24)
							.padding(.top, 40)
					} else {
						ProgressView()
							.padding(.top, 40)
					}
					Spacer(minLength: 0)
				}
				.frame(maxWidth: .infinity, maxHeight: .infinity)
				.background(Color.ground)
				.navigationBarTitleDisplayMode(.inline)
				.toolbar(.hidden, for: .tabBar)
			}
		}
		.task(id: id) { await load() }
	}

	private func load() async {
		guard lib == nil else { return }
		failed = false
		do {
			lib = try await API.lib(id, pack: pack, kidMode: age.isKid)
		} catch {
			if !Task.isCancelled { failed = true }
		}
	}
}
