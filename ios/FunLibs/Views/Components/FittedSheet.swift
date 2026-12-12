import SwiftUI

extension View {
	/// Sizes a sheet to its content, so its text wraps in full instead of being cut off by a fixed
	/// detent (or leaving a gap under the buttons). Put it on the sheet's outermost view, after padding.
	func fittedSheet() -> some View {
		modifier(FittedSheet())
	}
}

private struct FittedSheet: ViewModifier {
	@State private var height: CGFloat = 400

	func body(content: Content) -> some View {
		content
			.fixedSize(horizontal: false, vertical: true)
			.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 }
			.presentationDetents([.height(height)])
			.presentationDragIndicator(.visible)
	}
}
