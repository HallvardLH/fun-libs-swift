import SwiftUI
import UIKit

/// Colors from the Expo app's "ink and highlighter" design tokens (`src/theme/tokens.ts`).
extension Color {
	static let navy = Color(hex: 0x12213F)
	static let marker = Color(hex: 0xFFE066)

	static let ground = Color(light: 0xF2F4F9, dark: 0x0B1220)
	static let surface = Color(light: 0xFFFFFF, dark: 0x151E33)
	static let ink = Color(light: 0x12213F, dark: 0xEEF2FA)
	static let ink2 = Color(light: 0x4A5670, dark: 0xA9B4CC)
	static let track = Color(light: 0xE1E5EE, dark: 0x27324D)
	static let primaryInk = Color(light: 0x12213F, dark: 0xEEF2FA)

	init(hex: UInt32) {
		self.init(uiColor: UIColor(hex: hex))
	}

	init(light: UInt32, dark: UInt32) {
		self.init(uiColor: .dynamic(light: UIColor(hex: light), dark: UIColor(hex: dark)))
	}
}

extension UIColor {
	/// A colour for light and dark mode. Nonisolated on purpose: SwiftUI resolves colours on its render
	/// thread during animations, and a closure made on the main actor crashes there
	/// (`dispatch_assert_queue` in `swift_task_checkIsolated`).
	nonisolated static func dynamic(light: UIColor, dark: UIColor) -> UIColor {
		UIColor { $0.userInterfaceStyle == .dark ? dark : light }
	}

	nonisolated convenience init(hex: UInt32) {
		self.init(
			red: CGFloat((hex >> 16) & 0xFF) / 255,
			green: CGFloat((hex >> 8) & 0xFF) / 255,
			blue: CGFloat(hex & 0xFF) / 255,
			alpha: 1
		)
	}
}
