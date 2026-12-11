import AuthenticationServices
import Foundation
import OSLog
import SwiftUI

/// "Continue with Google", under the Apple button on the welcome and sign-in screens. Opens Google's
/// sign-in through Supabase in a system browser sheet. The Google provider must be enabled in the
/// Supabase dashboard and `funlibs://auth-callback` added to its redirect URLs.
struct GoogleSignInButton: View {
	let onSignedIn: () -> Void
	let onError: (Error) -> Void

	@Environment(SessionStore.self) private var session
	@Environment(\.str) private var str
	@State private var busy = false

	private static let log = Logger(subsystem: "com.asgalb.FunLibs.native", category: "GoogleSignIn")

	var body: some View {
		Button(action: signIn) {
			HStack(spacing: 8) {
				Image("GoogleLogo")
					.resizable()
					.frame(width: 18, height: 18)
				Text(GoogleSignInStrings.continueWithGoogle(str.language))
			}
			.font(.system(size: 19, weight: .medium))
			.foregroundStyle(Color(hex: 0x1F1F1F))
			.frame(maxWidth: .infinity, minHeight: 50)
			.background(.white, in: .capsule)
			.overlay(Capsule().strokeBorder(Color(hex: 0x747775), lineWidth: 1))
			.opacity(busy ? 0.6 : 1)
			.contentShape(.capsule)
		}
		.buttonStyle(.plain)
		.disabled(busy)
	}

	private func signIn() {
		busy = true
		Task {
			defer { busy = false }
			do {
				try await session.signInWithGoogle()
				onSignedIn()
			} catch let error as ASWebAuthenticationSessionError where error.code == .canceledLogin {
				Self.log.info("Google sign-in closed")
			} catch {
				onError(error)
			}
		}
	}
}

/// Native-only, like `GuestStrings`: the Expo app has no Google sign-in, so this isn't in its `src/i18n`.
nonisolated enum GoogleSignInStrings {
	static func continueWithGoogle(_ language: String) -> String {
		all[language] ?? all["en"]!
	}

	private static let all: [String: String] = [
		"en": "Continue with Google",
		"nb": "Fortsett med Google",
		"es": "Continuar con Google",
		"de": "Weiter mit Google",
		"pt": "Continuar com o Google",
		"fr": "Continuer avec Google",
		"sv": "Fortsätt med Google",
		"da": "Fortsæt med Google",
		"it": "Continua con Google",
		"nl": "Doorgaan met Google",
		"hi": "Google से जारी रखें",
		"zh": "使用 Google 继续",
		"ja": "Google で続ける",
		"id": "Lanjutkan dengan Google",
		"ko": "Google로 계속하기",
		"vi": "Tiếp tục với Google",
		"tr": "Google ile devam et",
		"bn": "Google দিয়ে চালিয়ে যান",
		"ru": "Продолжить с Google",
		"pl": "Kontynuuj z Google",
		"uk": "Продовжити з Google",
		"th": "ดำเนินการต่อด้วย Google",
		"ta": "Google மூலம் தொடரவும்",
		"ms": "Teruskan dengan Google",
	]
}
