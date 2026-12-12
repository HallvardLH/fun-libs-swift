The backend both apps use: one Supabase project. Read the root `AGENTS.md` first.

- `migrations/`: SQL migrations, applied in name order. Add a new file; never edit one that has been applied.
- `functions/`: edge functions (`generate-lib`, `delete-user`, `revenuecat-webhook`).
- `official/`, `packs/`: the official Fun Libs stories and the paid packs, with the scripts in `scripts/` that turn them into migrations.
- This folder is the source of truth from now on. The copy in `../fun-libs-5/supabase` is the old one; don't add to it.
- A backend change usually needs both apps to change (`ios/FunLibs/Services/Backend.swift` and `android/.../services/Backend.kt`). Make all three changes together, and keep older app versions working: the Expo app in the stores still calls this backend until the native apps replace it.
- Open backend work: the private stories migration (`docs/private-stories.md`) and the sign-in follow-ups (`docs/sign-in-with-apple-and-google.md`).
