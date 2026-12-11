import Foundation
import SwiftUI
import UIKit

/// Email and password. Like the Expo app's `app/(auth)/sign-in.tsx`. Pushed from the welcome screen,
/// or from inside the tabs for a guest.
struct SignInScreen: View {
	@Environment(SessionStore.self) private var session
	@Environment(AppRouter.self) private var router
	@Environment(\.authPath) private var authPath
	@Environment(\.str) private var str

	@State private var email = ""
	@State private var password = ""
	@State private var busy = false
	@State private var alert: AuthAlertMessage?
	@FocusState private var focus: Field?

	private enum Field: Hashable { case email, password }

	var body: some View {
		ScrollView {
			VStack(alignment: .leading, spacing: 18) {
				AuthColumnTitle(title: str.auth.welcomeBack)
				Text(str.auth.signInSub)
					.foregroundStyle(Color.ink2)
					.padding(.bottom, 6)
				AuthField(label: str.auth.email, text: $email, placeholder: str.auth.emailPlaceholder, focus: $focus, focusValue: .email)
					.keyboardType(.emailAddress)
					.textContentType(.emailAddress)
					.textInputAutocapitalization(.never)
					.autocorrectionDisabled()
					.submitLabel(.next)
					.onSubmit { focus = .password }
				AuthField(label: str.auth.password, text: $password, placeholder: str.auth.passwordPlaceholder, isPassword: true, focus: $focus, focusValue: .password)
					.textContentType(.password)
					.textInputAutocapitalization(.never)
					.autocorrectionDisabled()
					.submitLabel(.go)
					.onSubmit(submit)
				Button(action: submit) {
					ZStack {
						Text(str.common.signIn).opacity(busy ? 0 : 1)
						if busy { ProgressView().tint(Color.navy) }
					}
					.font(.headline)
					.frame(maxWidth: .infinity)
				}
				.buttonStyle(.glassProminent)
				.tint(Color.marker)
				.foregroundStyle(Color.navy)
				.controlSize(.large)
				.disabled(busy)
				AppleSignInButton {
					finishAuth(router: router, authPath: authPath)
				} onError: { error in
					alert = .error(error, title: str.common.error)
				}
				GoogleSignInButton {
					finishAuth(router: router, authPath: authPath)
				} onError: { error in
					alert = .error(error, title: str.common.error)
				}
				HStack(spacing: 4) {
					Text(str.auth.newHere)
						.foregroundStyle(Color.ink2)
					Button {
						replaceTop(with: .createAccount)
					} label: {
						Text(str.auth.createAccount)
							.fontWeight(.bold)
							.underline()
							.foregroundStyle(Color.ink)
					}
					.buttonStyle(.plain)
					.accessibilityAddTraits(.isLink)
				}
				.frame(maxWidth: .infinity)
				.padding(.top, 4)
			}
			.padding(24)
			.padding(.top, -10)
			.frame(maxWidth: 520)
			.frame(maxWidth: .infinity)
		}
		.scrollDismissesKeyboard(.interactively)
		.background(Color.ground)
		.authTitle(str.auth.welcomeBack)
		.authAlert($alert)
	}

	private func submit() {
		guard !busy else { return }
		guard !email.trimmingCharacters(in: .whitespaces).isEmpty, !password.isEmpty else {
			alert = AuthAlertMessage(title: str.common.error, message: str.auth.enterEmailPassword)
			return
		}
		busy = true
		Task {
			do {
				try await session.signIn(email: email, password: password)
				finishAuth(router: router, authPath: authPath)
			} catch {
				alert = .error(error, title: str.common.error)
			}
			busy = false
		}
	}

	/// Sign in ⇄ sign up swap places, like `router.replace`.
	private func replaceTop(with route: Route) {
		if let authPath {
			var path = authPath.wrappedValue
			if !path.isEmpty { path.removeLast() }
			path.append(route)
			authPath.wrappedValue = path
		} else {
			router.replaceTop(with: route)
		}
	}
}
