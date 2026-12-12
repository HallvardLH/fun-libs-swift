The Kotlin app (Jetpack Compose, Material 3 Expressive). Read the root `AGENTS.md` first: every change here is also made in `ios/` (parity rule).

## Building

- Compile locally: `cd android && ./gradlew :app:compileDebugKotlin` (errors start with `e:`). Full APK: `./gradlew :app:assembleDebug`. Release bundle with R8: `./gradlew :app:bundleRelease`.
- `android/local.properties` points at the SDK (`sdk.dir=...`) and is gitignored. JDK 17+.
- AGP 9 with its built-in Kotlin, Gradle 9, compileSdk 37.2, targetSdk 36, minSdk 24. Versions live in `gradle/libs.versions.toml`.
- CI: `.github/workflows/android.yml` builds the debug APK on every push that touches `android/` or `core/`.

## How the code is laid out

- Mirrors the iOS app file for file (map in the root `AGENTS.md`). Keep composable names the same as the SwiftUI views (`PlayCard`, `StatBlock`…).
- Swift `@Observable` stores are Kotlin classes/objects with `mutableStateOf`. SwiftUI `@Environment` values are CompositionLocals: `LocalSession`, `LocalAge`, `LocalPurchases`, `LocalStoryPasses`, `LocalEditor`, `LocalLanguages`, `LocalStrings`, `LocalRouter`, `LocalBackStack`, `LocalWide`.
- Navigation: `AppRouter` (in `app/Navigation.kt`) holds one Navigation3 back stack per tab; `Route` mirrors the iOS `Route` enum. `router.push`, `pop`, `replaceTop`, `go(tab)`, `popToRoot`.
- Shared UI pieces are in `views/components/Kit.kt`: `FunScreen` (top bar + scaffold), `ProminentButton` (iOS `.glassProminent` marker), `SecondaryButton` (`.glass`), `FunSheet` (iOS `.sheet`), `SheetTitleBar`, `FunAlert`/`AlertMessage`, `ConfirmDialog`, `ListSection`/`ListRow` (iOS `Form`).
- Highlighted words in text (story words, blanks, search matches): mark them with `highlighted(color) { … }` or `addHighlight` and show the text with `HighlightedText` (in `Kit.kt`). It draws the colour as tall as the letters, like SwiftUI's `backgroundColor` on iOS. Don't use `SpanStyle(background = …)`: it fills the whole line height.
- Kids mode's grown-up check: `rememberParentalGate().ask { … }` or `rememberOpenExternal()(url)`.
- Strings: `val str = LocalStrings.current`, then `str.game.next` (import the group accessor, e.g. `app.funlibs.core.game`). Don't edit `core/StringsGenerated.kt` or `assets/FunLibsCore.js` by hand: change `core/src` and run `cd core && npm run build`.
- Colours: `Fun.colors.*` (light/dark), `FunColors.Marker`/`Navy`, pastel tints in `PlayPalette`. Type: `FunType.*`, matching iOS text styles.

## Platform differences (keep them)

Material components instead of Liquid Glass; Material icons instead of SF Symbols; bottom sheets instead of iOS sheets; Apple and Google sign-in both via Supabase OAuth in a Custom Tab; Google Play Billing through RevenueCat; UMP consent instead of ATT. The full list is in `docs/parity.md`. Anything else should behave exactly like iOS.

## Release

The application ID is the live listing's, `com.asgalb.FunLibs`: this app replaces the Expo one and reuses its upload key, RevenueCat app and AdMob units. Debug builds use Google's test ad units, release builds the real ones. Signing and services: `android/README.md`.
