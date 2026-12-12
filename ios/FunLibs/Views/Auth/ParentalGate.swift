import Foundation
import Observation
import SwiftUI
import UIKit

/// A grown-up check: what's 7 × 8? One question per ask, factors 6 to 9 like the Expo app.
nonisolated struct ParentalGateQuestion: Identifiable, Equatable, Sendable {
	let id = UUID()
	let a: Int
	let b: Int

	static func random() -> ParentalGateQuestion {
		ParentalGateQuestion(a: Int.random(in: 6...9), b: Int.random(in: 6...9))
	}
}

/// The "grown-up check" shown in Kids mode before anything that spends money or leaves the app.
/// Outside Kids mode the action just runs. Like the Expo app's `lib/parentalGate.ts`.
///
/// Two ways to use it:
/// - From any code: `if await ParentalGate.shared.ask() { … }` (needs `.parentalGateHost()` mounted once at the root),
///   or `await ParentalGate.openExternal(url)`.
/// - From a view: `.parentalGate(isPresented: $asking) { … }`, which presents its own sheet (no host needed,
///   and it works from inside another sheet).
@Observable
final class ParentalGate {
	static let shared = ParentalGate()

	/// The question being shown by the host, if any.
	private(set) var question: ParentalGateQuestion?
	@ObservationIgnored private var continuation: CheckedContinuation<Bool, Never>?

	/// Kids mode, read from the same place `AgeStore` keeps the band, so code without the environment can ask.
	nonisolated static var isKidMode: Bool {
		UserDefaults.standard.string(forKey: "age.band") == "kid"
	}

	/// True when the user may go on: always outside Kids mode, after the right answer in it.
	func ask() async -> Bool {
		guard Self.isKidMode else { return true }
		// A second request while one is open cancels the first.
		finish(false)
		return await withCheckedContinuation { continuation in
			self.continuation = continuation
			self.question = .random()
		}
	}

	/// Closes the question and answers whoever asked.
	func finish(_ ok: Bool) {
		let pending = continuation
		continuation = nil
		question = nil
		pending?.resume(returning: ok)
	}

	/// Opens a link outside the app, behind the grown-up check in Kids mode.
	static func openExternal(_ url: URL) async {
		if await shared.ask() {
			_ = await UIApplication.shared.open(url, options: [:])
		}
	}

	/// For `.environment(\.openURL, ParentalGate.externalLinkAction)`: links in a view open behind the check.
	static var externalLinkAction: OpenURLAction {
		OpenURLAction { url in
			guard isKidMode else { return .systemAction }
			Task { await openExternal(url) }
			return .handled
		}
	}
}

extension View {
	/// Presents the questions asked through `ParentalGate.shared.ask()`. Mount once, at the app root.
	func parentalGateHost() -> some View {
		modifier(ParentalGateHostModifier())
	}

	/// Asks a grown-up when `isPresented` turns true, then runs `onPass` after the right answer.
	/// Outside Kids mode `onPass` runs straight away. `isPresented` is set back to false either way.
	func parentalGate(isPresented: Binding<Bool>, onPass: @escaping () -> Void) -> some View {
		modifier(ParentalGateModifier(isPresented: isPresented, onPass: onPass))
	}
}

private struct ParentalGateHostModifier: ViewModifier {
	func body(content: Content) -> some View {
		let gate = ParentalGate.shared
		return content.sheet(item: Binding(get: { gate.question }, set: { if $0 == nil { gate.finish(false) } })) { question in
			ParentalGateSheet(question: question) { ok in gate.finish(ok) }
		}
	}
}

private struct ParentalGateModifier: ViewModifier {
	@Binding var isPresented: Bool
	let onPass: () -> Void
	@Environment(AgeStore.self) private var age
	@State private var question: ParentalGateQuestion?
	@State private var passed = false

	func body(content: Content) -> some View {
		content
			.onChange(of: isPresented, initial: true) { _, asking in
				guard asking, question == nil else { return }
				if age.isKid {
					passed = false
					question = .random()
				} else {
					isPresented = false
					onPass()
				}
			}
			.sheet(item: $question, onDismiss: {
				isPresented = false
				// Runs after the sheet has gone, so the action can present something of its own.
				if passed {
					passed = false
					onPass()
				}
			}) { q in
				ParentalGateSheet(question: q) { ok in
					passed = ok
					question = nil
				}
			}
	}
}

/// The question itself. Like the Expo app's `components/ParentalGate.tsx`.
struct ParentalGateSheet: View {
	let question: ParentalGateQuestion
	let onFinish: (Bool) -> Void

	@Environment(\.str) private var str
	@State private var answer = ""
	@State private var wrong = false
	@FocusState private var focus: Int?

	var body: some View {
		VStack(alignment: .leading, spacing: 14) {
			Text(str.kids.gateTitle)
				.font(.title2.weight(.bold))
				.foregroundStyle(Color.ink)
			Text(str.kids.gateIntro)
				.font(.callout)
				.foregroundStyle(Color.ink2)
			Text(str.kids.gateQuestion(question.a, question.b))
				.font(.system(size: 28, weight: .bold, design: .rounded))
				.foregroundStyle(Color.ink)
				.accessibilityAddTraits(.isHeader)
			AuthField(label: str.kids.gateAnswer, text: $answer, placeholder: str.kids.gateAnswer, focus: $focus, focusValue: 0)
				.keyboardType(.numberPad)
				.onChange(of: answer) { _, value in
					let digits = String(value.filter(\.isASCII).filter(\.isNumber).prefix(3))
					if digits != value { answer = digits }
					if !value.isEmpty { wrong = false }
				}
				.onSubmit(submit)
			if wrong {
				Text(str.kids.gateWrong)
					.font(.subheadline)
					.foregroundStyle(Color.authDanger)
			}
			Button(action: submit) {
				Text(str.kids.gateContinue)
					.font(.headline)
					.frame(maxWidth: .infinity)
			}
			.buttonStyle(.glassProminent)
			.tint(Color.marker)
			.foregroundStyle(Color.navy)
			.controlSize(.large)
			.disabled(answer.isEmpty)
			Button {
				onFinish(false)
			} label: {
				Text(str.common.cancel)
					.font(.headline)
					.frame(maxWidth: .infinity)
			}
			.buttonStyle(.glass)
			.controlSize(.large)
		}
		.padding(24)
		.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
		.background(Color.ground)
		.presentationDetents([.medium, .large])
		.presentationDragIndicator(.visible)
		.onAppear { focus = 0 }
	}

	private func submit() {
		if Int(answer.trimmingCharacters(in: .whitespaces)) == question.a * question.b {
			onFinish(true)
		} else {
			wrong = true
			answer = ""
		}
	}
}
