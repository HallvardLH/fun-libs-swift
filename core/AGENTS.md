The code both apps share: game rules (`src/game/`) and UI strings in 24 languages (`src/i18n/`). Read the root `AGENTS.md` first.

- This is the only place for rules and text. A string or rule written in Swift or Kotlin instead of here breaks parity.
- After any change here: `npm run build`. It writes `FunLibsCore.js` and the typed accessors into both apps (`ios/FunLibs/Resources`, `ios/FunLibs/Core/Strings.generated.swift`, `android/app/src/main/assets`, `android/.../core/StringsGenerated.kt`). Commit those outputs with your change.
- Before finishing: `npm run typecheck`, `npm test`, `npm run check` (CI runs the same in `core.yml`; `check` fails if the committed outputs are stale).
- Strings: add the key to `en.ts` first (it defines the shape and the generated accessors), then every other language file. A key missing in a language falls back to English, but don't rely on it. A function value takes arguments (`words: (n) => …`) and becomes a method in Swift and Kotlin.
- A string only one platform shows (like `socialSignIn.continueWithApple`, Android only) still goes here, with a comment saying which platform uses it.
- The 24 story languages and their word rules: see the comments in `src/game/lib.ts` and each language folder. Add tests in `src/game/__tests__` for rule changes.
- No app code here imports from `ios/` or `android/`, and no build step needs Node at app build time.
