# Fun Libs for Android

The Kotlin app, with Jetpack Compose and Material 3 Expressive. It's the twin of [the iOS app](../ios): same screens, same behaviour, same strings and game rules (from [`core/`](../core)), same Supabase backend. Agent rules: [AGENTS.md](AGENTS.md).

- Application ID while in development: `com.asgalb.FunLibs.nativeapp`, a separate Play Console app, so the live Expo app (`com.asgalb.FunLibs`) is untouched. Switch to `com.asgalb.FunLibs` when this app replaces the Expo one, with a `versionCode` above the Expo app's (67).
- minSdk 24, targetSdk 36, compileSdk 37.2.

## Build

You need JDK 17 or newer and the Android SDK (Android Studio installs both). Then:

```sh
cd android
./gradlew :app:assembleDebug      # app/build/outputs/apk/debug/app-debug.apk
```

Or open `android/` in Android Studio and run the `app` configuration. Install the debug APK on a phone with `adb install app/build/outputs/apk/debug/app-debug.apk`.

Every push that touches `android/` or `core/` builds the debug APK in GitHub Actions (**Android / Compile check**).

## Release builds for Google Play

Pushes to `main` also build a signed release bundle (`.aab`) once these are set up, and keep it as a download on the workflow run (**Android / Release bundle** → Artifacts):

1. **Create the app** in [Google Play Console](https://play.google.com/console) → Create app, package name `com.asgalb.FunLibs.nativeapp`.
2. **Make an upload key** (once, keep it safe):
   ```sh
   keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 4096 -validity 10000
   ```
3. **Add the secrets on GitHub.** This repo → Settings → Secrets and variables → Actions:
   - `ANDROID_KEYSTORE_BASE64`: the keystore as base64 (`base64 -w0 upload.jks` on Linux, `[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.jks"))` in PowerShell)
   - `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (`upload`), `ANDROID_KEY_PASSWORD`
4. **Upload the first bundle by hand** to an internal testing track, and turn on Play App Signing. Later ones can go the same way, or add automated upload when you want it.

Version codes are `1000 + run number`, like the iOS build numbers.

## Services to set up

- **Supabase**: add `funlibs://auth-callback` to Authentication → URL Configuration → Redirect URLs. Google and Apple sign-in on Android use Supabase's OAuth flow in a browser tab and come back on that link. Apple also needs Supabase's Apple provider set up for the web flow (a Services ID and key); see `docs/sign-in-with-apple-and-google.md`.
- **RevenueCat**: add an Android app for `com.asgalb.FunLibs.nativeapp` with a Play service account, create the same product IDs in Play Console (`remove_ads`, `everything_bundle`, `<pack>_pack`, and the `plus_monthly` / `plus_yearly` subscriptions), and attach them to the `plus`, `no_ads` and `pack_<pack>` entitlements and the offerings. Put the Android public SDK key (`goog_…`) in `services/PurchaseService.kt` if it changes.
- **AdMob**: the app uses Google's sample app ID and test ad units until the switch to the real application ID. The real IDs are in comments in `app/build.gradle.kts`, `services/Ads.kt` and `services/NativeAds.kt`.
- **App links** (`https://funlibs.app/lib/…`, `/s/…`): publish `https://funlibs.app/.well-known/assetlinks.json` with the package name and the SHA-256 of the Play app signing key. Until then those links open the browser; `funlibs://` links work.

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
