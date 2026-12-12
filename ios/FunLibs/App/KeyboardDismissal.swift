import SwiftUI
import UIKit

/// Closes the keyboard when the user taps anywhere that isn't a text field, everywhere in the app
/// (sheets included, since they share the window). The tap still reaches whatever was under it.
///
/// Mark views whose taps should keep the keyboard open, like a bar that inserts text at the cursor,
/// with `.keepsKeyboardOpen()`.
extension View {
	func dismissesKeyboardOnOutsideTap() -> some View {
		background(KeyboardDismissInstaller().frame(width: 0, height: 0).accessibilityHidden(true))
	}

	func keepsKeyboardOpen() -> some View {
		modifier(KeepsKeyboardOpen())
	}
}

private struct KeepsKeyboardOpen: ViewModifier {
	@State private var id = UUID()

	func body(content: Content) -> some View {
		content
			.onGeometryChange(for: CGRect.self, of: { $0.frame(in: .global) }) { frame in
				KeyboardDismissal.keepOpen[id] = frame
			}
			.onDisappear { KeyboardDismissal.keepOpen[id] = nil }
	}
}

enum KeyboardDismissal {
	/// Window-space frames whose taps don't close the keyboard.
	static var keepOpen: [UUID: CGRect] = [:]
}

private struct KeyboardDismissInstaller: UIViewRepresentable {
	func makeUIView(context: Context) -> InstallerView { InstallerView() }
	func updateUIView(_ uiView: InstallerView, context: Context) {}

	final class InstallerView: UIView {
		private let handler = TapHandler()

		override func didMoveToWindow() {
			super.didMoveToWindow()
			guard let window, !(window.gestureRecognizers ?? []).contains(where: { $0.delegate === handler }) else { return }
			let tap = UITapGestureRecognizer(target: handler, action: #selector(TapHandler.tapped(_:)))
			tap.cancelsTouchesInView = false
			tap.delaysTouchesBegan = false
			tap.delaysTouchesEnded = false
			tap.delegate = handler
			window.addGestureRecognizer(tap)
		}
	}

	final class TapHandler: NSObject, UIGestureRecognizerDelegate {
		@objc func tapped(_ recognizer: UITapGestureRecognizer) {
			recognizer.view?.endEditing(true)
		}

		func gestureRecognizer(_ recognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
			// Taps on a text field move the cursor or switch fields instead.
			var view = touch.view
			while let current = view {
				if current is UITextField || current is UITextView { return false }
				view = current.superview
			}
			let point = touch.location(in: recognizer.view)
			return !KeyboardDismissal.keepOpen.values.contains { $0.contains(point) }
		}

		func gestureRecognizer(_ recognizer: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool {
			true
		}
	}
}
