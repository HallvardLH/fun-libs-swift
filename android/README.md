# Fun Libs for Android

The Kotlin app, with Jetpack Compose and Material 3 Expressive. It's the twin of [the iOS app](../ios): same screens, same behaviour, same strings and game rules (from [`core/`](../core)), same Supabase backend. Agent rules: [AGENTS.md](AGENTS.md).

- Application ID: `com.asgalb.FunLibs`, the live Fun Libs listing on Google Play. This app ships as the next version of the Expo app (`fun-libs-5`), signed with the same upload key, and reuses its RevenueCat app, Play products and AdMob app. Version 6.0.0; CI version codes are `1000 + run number`, above the Expo app's last one (67).
- minSdk 24, targetSdk 36, compileSdk 37.2.
- Debug builds request Google's test ad units, so taps while developing never count against the real AdMob account; release builds use the real units (`services/Ads.kt`, `services/NativeAds.kt`).
- A debug build and the store version can't be installed on the same phone at once (same ID, different signing keys): uninstall one first. Emulators don't have this problem.

## Build

You need JDK 17 or newer and the Android SDK (Android Studio installs both). Then:

```sh
cd android
./gradlew :app:assembleDebug      # app/build/outputs/apk/debug/app-debug.apk
```

Or open `android/` in Android Studio and run the `app` configuration. Install the debug APK on a phone with `adb install app/build/outputs/apk/debug/app-debug.apk`.

Every push that touches `android/` or `core/` builds the debug APK in GitHub Actions (**Android / Compile check**).

## Release builds for Google Play

Pushes to `main` build a signed release bundle (`.aab`) once the upload key is in GitHub's secrets, and keep it as a download on the workflow run (**Android / Release bundle** → Artifacts). Upload it to the existing Fun Libs app in Play Console (internal testing first).

The upload key is the Expo app's, kept by EAS: expo.dev → whimsical-works/FunLibs → Credentials → Android → `com.asgalb.FunLibs` → upload keystore → Download. The zip holds the `.jks` and a `.md` file with its passwords. Add them as repository secrets (Settings → Secrets and variables → Actions):
- `ANDROID_KEYSTORE_BASE64`: the `.jks` as base64 (`[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.jks"))` in PowerShell)
- `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`: from the `.md` file

Never commit the keystore or its passwords.

## Services

- **Supabase**: `funlibs://auth-callback` must be in Authentication → URL Configuration → Redirect URLs. Google and Apple sign-in on Android use Supabase's OAuth flow in a browser tab and come back on that link. Apple also needs Supabase's Apple provider set up for the web flow (a Services ID and key); see `docs/sign-in-with-apple-and-google.md`.
- **RevenueCat**: the Expo app's Android app and public SDK key (`goog_…` in `services/PurchaseService.kt`), same products and entitlements. Nothing to set up.
- **AdMob**: the Expo app's AdMob app (`admobAppId` in `app/build.gradle.kts`) and units. Nothing to set up.
- **App links** (`https://funlibs.app/lib/…`): funlibs.app serves no `assetlinks.json` today, so those links open the browser, as they did for the Expo app. To make them open the app, publish `https://funlibs.app/.well-known/assetlinks.json` with `com.asgalb.FunLibs` and the SHA-256 of the Play app signing key. `funlibs://` links work.

## Layout

| Folder (`app/src/main/java/app/funlibs/`) | What's in it |
| --- | --- |
| `app/` | The activity, tabs and navigation |
| `core/` | The QuickJS bridge to `core/` and the generated strings |
| `game/` | `LibEngine`, which runs the shared rules |
| `models/` | Data types decoded from Supabase |
| `services/` | Supabase calls, session and app state, AI, purchases, ads, links |
| `theme/` | Colours and type from the Expo app's design tokens |
| `views/` | Screens and components, one file per iOS view file |
