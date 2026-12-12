import Foundation
import SwiftUI
import UIKit

/// First launch: a neutral age question. No default answer, and nothing on screen says what the answer changes.
/// Only the resulting band is kept (`AgeStore`). Under 13 gets Kids mode, which has no account at all.
/// Like the Expo app's `app/age.tsx`.
struct AgeScreen: View {
	@Environment(AgeStore.self) private var age
	@Environment(SessionStore.self) private var session
	@Environment(\.str) private var str

	@State private var month = ""
	@State private var year = ""
	@State private var invalid = false
	@State private var busy = false
	@State private var confirmingDelete = false
	@State private var alert: AuthAlertMessage?
	@FocusState private var focus: Field?

	private enum Field: Hashable { case month, year }

	var body: some View {
		GeometryReader { geo in
			ScrollView {
				content
					.frame(maxWidth: 520)
					.padding(.horizontal, 28)
					.padding(.vertical, 24)
					.frame(maxWidth: .infinity, minHeight: geo.size.height)
			}
			.scrollDismissesKeyboard(.interactively)
		}
		.background(Color.ground.ignoresSafeArea())
		.alert(str.age.deleteTitle, isPresented: $confirmingDelete) {
			Button(str.common.cancel, role: .cancel) {}
			Button(str.age.deleteConfirm, role: .destructive) { deleteAndContinue() }
		} message: {
			Text(str.age.deleteMessage)
		}
		.authAlert($alert)
	}

	private var content: some View {
		VStack(alignment: .leading, spacing: 20) {
			LogoTile(size: 56)
			VStack(alignment: .leading, spacing: 8) {
				Text(str.age.title)
					.font(.system(size: 36, weight: .heavy, design: .rounded))
					.foregroundStyle(Color.ink)
					.accessibilityAddTraits(.isHeader)
				Text(str.age.question)
					.font(.title3.weight(.bold))
					.foregroundStyle(Color.ink)
				Text(str.age.sub)
					.font(.subheadline)
					.foregroundStyle(Color.ink2)
			}
			HStack(spacing: 12) {
				numberField(str.age.month, text: $month, maxLength: 2, field: .month)
				numberField(str.age.year, text: $year, maxLength: 4, field: .year)
			}
			if invalid {
				Text(str.age.invalid)
					.font(.subheadline)
					.foregroundStyle(Color.authDanger)
			}
			Button(action: submit) {
				ZStack {
					Text(str.age.continue).opacity(busy ? 0 : 1)
					if busy { ProgressView().tint(Color.navy) }
				}
				.font(.headline)
				.frame(maxWidth: .infinity)
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)
			.controlSize(.large)
			.disabled(month.isEmpty || year.count < 4 || busy)
			LegalNotice()
		}
	}

	private func numberField(_ label: String, text: Binding<String>, maxLength: Int, field: Field) -> some View {
		TextField(label, text: text, prompt: Text(label).foregroundStyle(Color.authInk3))
			.keyboardType(.numberPad)
			.focused($focus, equals: field)
			.font(.title2)
			.foregroundStyle(Color.ink)
			.padding(.horizontal, 16)
			.frame(height: 56)
			.background(Color.surface, in: .rect(cornerRadius: 16))
			.accessibilityLabel(label)
			.onChange(of: text.wrappedValue) { _, value in
				let digits = String(value.filter(\.isASCII).filter(\.isNumber).prefix(maxLength))
				if digits != value { text.wrappedValue = digits }
				invalid = false
				// Month done: on to the year.
				if field == .month, digits.count == maxLength { focus = .year }
			}
	}

	private func submit() {
		guard let band = AgeStore.band(month: Int(month) ?? 0, year: Int(year) ?? 0) else {
			invalid = true
			return
		}
		invalid = false
		focus = nil
		// An account that already exists on this device can't carry over into Kids mode, so it's deleted first.
		if band == .kid, session.session != nil {
			confirmingDelete = true
			return
		}
		age.band = band
	}

	private func deleteAndContinue() {
		busy = true
		Task {
			do {
				try await session.deleteAccount(strings: str)
				age.band = .kid
			} catch {
				alert = .error(error, title: str.age.deleteFailed)
			}
			busy = false
		}
	}
}

extension View {
	/// Keeps Kids mode free of accounts: a session left over from before the age was known is dropped on
	/// this device. Like the Expo app's `useAgeGuard`. Apply once, at the app root.
	func ageGuard() -> some View {
		modifier(AgeGuardModifier())
	}
}

private struct AgeGuardModifier: ViewModifier {
	@Environment(AgeStore.self) private var age
	@Environment(SessionStore.self) private var session

	func body(content: Content) -> some View {
		content.task(id: session.ready && age.isKid && session.session != nil) {
			guard session.ready, age.isKid, session.session != nil else { return }
			await session.signOutLocally()
		}
	}
}
