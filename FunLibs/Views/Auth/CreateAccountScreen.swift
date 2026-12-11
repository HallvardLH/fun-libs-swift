import Foundation
import SwiftUI

/// How to create an account: Apple, Google or email. Every "Create a free account" / "Create an account"
/// button opens this; email goes on to `SignUpScreen`. Apple and Google make the account on first sign-in,
/// so they need no form. Native-only: the Expo app goes straight to the email form.
struct CreateAccountScreen: View {
	@Environment(AppRouter.self) private var router
	@Environment(\.authPath) private var authPath
	@Environment(\.str) private var str
	@State private var alert: AuthAlertMessage?

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 14) {
				AuthColumnTitle(title: str.auth.createYourAccount)
				Text(str.auth.signUpSub)
					.foregroundStyle(Color.ink2)
					.fixedSize(horizontal: false, vertical: true)
					.padding(.bottom, 10)
				AppleSignInButton(onSignedIn: done, onError: show)
				GoogleSignInButton(onSignedIn: done, onError: show)
				Button(action: continueWithEmail) {
					Label(SocialSignInStrings.continueWithEmail(str.language), systemImage: "envelope.fill")
						.font(.system(size: 19, weight: .medium))
						.frame(maxWidth: .infinity)
				}
				.buttonStyle(.glass)
				.controlSize(.large)
				.foregroundStyle(Color.ink)
				SignUpSkipLink()
					.padding(.top, 6)
				LegalNotice()
					.padding(.top, 4)
			}
			.padding(24)
			.padding(.top, -10)
			.frame(maxWidth: 520)
			.frame(maxWidth: .infinity)
		}
		.background(Color.ground)
		.authTitle(str.auth.createYourAccount)
		.authAlert($alert)
	}

	private func done() {
		finishAuth(router: router, authPath: authPath)
	}

	private func show(_ error: Error) {
		alert = .error(error, title: str.common.error)
	}

	/// Pushes the email form on whichever stack this screen is on: the welcome screen's own, or the tab's.
	private func continueWithEmail() {
		if let authPath {
			authPath.wrappedValue.append(.signUp)
		} else {
			router.push(.signUp)
		}
	}
}
