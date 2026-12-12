import Foundation
import SwiftUI

/// The tabs on iPad: a column of icons down the left side, floating on Liquid Glass, in place of the
/// system tab bar at the top. The button at the top shows or hides each tab's name, and that choice is
/// remembered. Each tab keeps its own navigation stack, and a tab's screens are only built once it has
/// been opened, so the other tabs don't load anything at launch.
struct SideBarTabs: View {
	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str
	@AppStorage("ipad.sidebar.expanded") private var expanded = false
	/// The tabs opened so far: their screens stay alive, so switching back keeps scroll and state.
	@State private var opened: Set<MainTab> = []

	private struct Item: Identifiable {
		let tab: MainTab
		let title: String
		let systemImage: String
		var id: MainTab { tab }
	}

	private var items: [Item] {
		[
			Item(tab: .play, title: str.tabs.play, systemImage: "play.fill"),
			Item(tab: .create, title: str.tabs.create, systemImage: "pencil.and.scribble"),
			Item(tab: .ai, title: str.tabs.ai, systemImage: "sparkles"),
			Item(tab: .store, title: str.store.title, systemImage: "bag"),
			Item(tab: .profile, title: str.tabs.profile, systemImage: "person.crop.circle"),
		]
	}

	var body: some View {
		HStack(spacing: 0) {
			rail
				.padding(.leading, 12)
				.padding(.vertical, 12)
			ZStack {
				ForEach(items) { item in
					if opened.contains(item.tab) || router.tab == item.tab {
						let selected = router.tab == item.tab
						NavigationStack(path: router.path(for: item.tab)) {
							root(item.tab).withRoutes()
						}
						.opacity(selected ? 1 : 0)
						.allowsHitTesting(selected)
						.accessibilityHidden(!selected)
					}
				}
			}
			.frame(maxWidth: .infinity, maxHeight: .infinity)
		}
		.background(Color.ground)
		.onChange(of: router.tab, initial: true) { _, tab in
			opened.insert(tab)
		}
	}

	@ViewBuilder
	private func root(_ tab: MainTab) -> some View {
		switch tab {
		case .play, .search: PlayTab()
		case .create: CreateTab()
		case .ai: AITab()
		case .store: StoreScreen()
		case .profile: ProfileTab()
		}
	}

	// MARK: - The column

	private var rail: some View {
		GlassEffectContainer {
			VStack(alignment: .leading, spacing: 6) {
				Button {
					withAnimation(.smooth(duration: 0.3)) { expanded.toggle() }
				} label: {
					row(title: "Fun Libs", systemImage: "sidebar.left", selected: false, bold: true)
				}
				.buttonStyle(.plain)
				.accessibilityLabel(expanded ? str.common.closeMenu : str.common.openMenu)
				.padding(.bottom, 10)

				ForEach(items) { item in
					let selected = router.tab == item.tab
					Button {
						if router.tab == item.tab {
							// Tapping the open tab again goes back to its first screen, like a tab bar.
							router.popToRoot(item.tab)
						} else {
							router.tab = item.tab
						}
					} label: {
						row(title: item.title, systemImage: item.systemImage, selected: selected, bold: false)
					}
					.buttonStyle(.plain)
					.accessibilityLabel(item.title)
					.accessibilityAddTraits(selected ? [.isButton, .isSelected] : .isButton)
					.help(item.title)
				}
				Spacer(minLength: 0)
			}
			.padding(8)
			.frame(width: expanded ? 220 : 72, alignment: .leading)
			.frame(maxHeight: .infinity, alignment: .top)
			.glassEffect(.regular, in: .rect(cornerRadius: 28))
		}
	}

	/// An icon, with its name beside it when the column is open.
	private func row(title: String, systemImage: String, selected: Bool, bold: Bool) -> some View {
		HStack(spacing: 14) {
			Image(systemName: systemImage)
				.font(.title3.weight(.semibold))
				.frame(width: 56, height: 52)
			if expanded {
				Text(title)
					.font(.body.weight(selected || bold ? .bold : .semibold))
					.lineLimit(1)
					.transition(.opacity)
				Spacer(minLength: 0)
			}
		}
		.foregroundStyle(selected ? Color.navy : Color.ink)
		.frame(maxWidth: .infinity, alignment: .leading)
		.background {
			if selected {
				RoundedRectangle(cornerRadius: 18, style: .continuous).fill(Color.marker)
			}
		}
		.contentShape(.rect(cornerRadius: 18))
	}
}
