import Foundation
import SwiftUI

/// Shown at the root when signed out (and not in Kids mode): create an account, sign in or go on as a guest.
/// It sits outside the tabs, so it has its own navigation stack for sign in and sign up.
/// Like the Expo app's `app/(auth)/welcome.tsx`.
struct WelcomeScreen: View {
	@State private var path: [Route] = []

	var body: some View {
		NavigationStack(path: $path) {
			WelcomeContent(path: $path)
				.withRoutes()
		}
		.environment(\.authPath, $path)
	}
}

private struct WelcomeContent: View {
	@Binding var path: [Route]
	@Environment(SessionStore.self) private var session
	@Environment(AppRouter.self) private var router
	@Environment(\.str) private var str
	@State private var busy = false
	@State private var alert: AuthAlertMessage?

	/// Faint highlighter strokes behind the page: x, y, width, opacity.
	private static let marks: [(x: CGFloat, y: CGFloat, width: CGFloat, opacity: Double)] = [
		(40, 120, 150, 0.1),
		(210, 170, 120, 0.07),
		(-30, 232, 200, 0.06),
		(150, 292, 90, 0.1),
		(260, 96, 100, 0.05),
	]

	var body: some View {
		VStack(alignment: .leading, spacing: 20) {
			HStack(spacing: 12) {
				LogoTile(size: 52)
				Text(verbatim: "Fun Libs")
					.font(.system(size: 30, weight: .heavy, design: .rounded))
					.foregroundStyle(.white)
			}
			VStack(alignment: .leading, spacing: 18) {
				Spacer(minLength: 0)
				Text(hero)
					.font(.system(size: 46, weight: .heavy, design: .rounded))
					.foregroundStyle(.white)
					.minimumScaleFactor(0.6)
					.accessibilityAddTraits(.isHeader)
				Text(str.welcome.intro)
					.font(.title3)
					.foregroundStyle(Color.authOnHero2)
					.fixedSize(horizontal: false, vertical: true)
				HStack(spacing: 12) {
					RoundedRectangle(cornerRadius: 12, style: .continuous)
						.fill(Color.marker)
						.frame(width: 40, height: 40)
						.overlay {
							Image(systemName: "sparkles")
								.font(.system(size: 18, weight: .bold))
								.foregroundStyle(Color.navy)
						}
						.accessibilityHidden(true)
					Text(aiNew)
						.font(.subheadline)
						.foregroundStyle(Color.authOnHero2)
						.fixedSize(horizontal: false, vertical: true)
						.frame(maxWidth: .infinity, alignment: .leading)
				}
				.padding(.vertical, 12)
				.padding(.horizontal, 14)
				.background(.white.opacity(0.09), in: .rect(cornerRadius: 20))
			}
			.frame(maxHeight: .infinity)
			.padding(.bottom, 12)
			actions
		}
		.padding(.horizontal, 28)
		.padding(.top, 8)
		.padding(.bottom, 16)
		.frame(maxWidth: 520)
		.frame(maxWidth: .infinity, maxHeight: .infinity)
		.background {
			ZStack(alignment: .topLeading) {
				Color.authWelcomeBackground
				ForEach(Self.marks.indices, id: \.self) { i in
					let mark = Self.marks[i]
					RoundedRectangle(cornerRadius: 8)
						.fill(Color.marker.opacity(mark.opacity))
						.frame(width: mark.width, height: 22)
						.offset(x: mark.x, y: mark.y)
				}
			}
			.ignoresSafeArea()
			.accessibilityHidden(true)
		}
		.environment(\.colorScheme, .dark)
		// Light clock and battery on the navy page.
		.toolbarBackground(Color.authWelcomeBackground, for: .navigationBar)
		.toolbarBackgroundVisibility(.visible, for: .navigationBar)
		.toolbarColorScheme(.dark, for: .navigationBar)
		.authAlert($alert)
	}

	private var actions: some View {
		VStack(spacing: 12) {
			VStack(spacing: 6) {
				Button {
					path.append(.createAccount)
				} label: {
					Text(str.common.createFreeAccount)
						.font(.headline)
						.frame(maxWidth: .infinity)
				}
				.buttonStyle(.glassProminent)
				.tint(Color.marker)
				.foregroundStyle(Color.navy)
				.controlSize(.large)
			}
			AppleSignInButton(onDark: true) {
				finishAuth(router: router, authPath: $path)
			} onError: { error in
				alert = .error(error, title: str.common.error)
			}
			GoogleSignInButton {
				finishAuth(router: router, authPath: $path)
			} onError: { error in
				alert = .error(error, title: str.common.error)
			}
			Button {
				path.append(.signIn)
			} label: {
				Text(str.common.signIn)
					.font(.headline)
					.frame(maxWidth: .infinity)
			}
			.buttonStyle(.glass)
			.foregroundStyle(.white)
			.controlSize(.large)
			Button(action: continueAsGuest) {
				Text(busy ? str.welcome.oneMoment : str.welcome.continueGuest)
					.font(.body.weight(.semibold))
					.underline()
					.foregroundStyle(.white)
					.frame(maxWidth: .infinity, minHeight: 48)
					.contentShape(.rect)
			}
			.buttonStyle(.plain)
			.disabled(busy)
			LegalNotice(color: .authOnHero2)
		}
	}

	/// "Fill the [blanks], laugh": the middle word on a highlighter stroke.
	private var hero: AttributedString {
		var result = AttributedString(str.welcome.fillThe + " ")
		var blanks = AttributedString(" " + str.welcome.blanks + " ")
		blanks.foregroundColor = Color.navy
		blanks.backgroundColor = Color.marker
		result.append(blanks)
		result.append(AttributedString(str.welcome.laugh))
		return result
	}

	private var aiNew: AttributedString {
		var bold = AttributedString(str.welcome.aiNew)
		bold.font = Font.subheadline.weight(.bold)
		bold.foregroundColor = Color.white
		var result = bold
		result.append(AttributedString(" " + str.welcome.aiNewSub))
		return result
	}

	private func continueAsGuest() {
		busy = true
		Task {
			do {
				try await session.signInAsGuest()
				finishAuth(router: router, authPath: $path)
			} catch {
				alert = .error(error, title: str.common.error)
			}
			busy = false
		}
	}
}
