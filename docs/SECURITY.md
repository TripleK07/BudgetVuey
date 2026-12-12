# BudgetVuey release checklist

Use npm with Node.js 24.12 or newer for local and hosted builds. The project uses package-lock.json. Run `npm ci`, `npm run lint:check`, `npm test`, `npm audit`, `npm audit --omit=dev`, and `npm run build`. Check the dependency overrides again when upgrading ESLint, Workbox, Iconify or the Vite plugins. They select patched versions of file-entry-cache, glob, css-what and minimatch.

## Firestore

Compare the deployed rules with firestore.rules before release. The checked-in policy assumes private, per-user ledgers. It allows each account to read and maintain its own profile, preferences, notification registrations, ledgers and the four ledger collections. It denies profile listing, profile deletion, other accounts' paths, anonymous access and unspecified collections. Legacy top-level financial subcollections and shared ledgers are outside this policy. The policy enforces ownership only. Do not trust user-editable profile fields for privileges.

Run the emulator with the Firebase CLI and Java 21. Set the Firestore emulator port to 8790 as configured in firebase.json. The tests target only 127.0.0.1 and use a demo project.

```sh
firebase emulators:exec --only firestore --project demo-budgetvuey "npm run test:rules"
```

Deploy rules separately to the verified project after comparing existing policy and testing any project-specific integrations. A deployment replaces the remote ruleset. A web-only release leaves existing rules unchanged.

```sh
firebase deploy --only firestore:rules --project YOUR_PROJECT_ID
```

Review [index requirements](FIRESTORE_IMPROVEMENTS.md) separately. Retain the previous ruleset for rollback. Never commit a service account, private key, or server credentials. All VITE_ values and files under public are visible to browsers.

## Sign-in and notifications

Test returning Google accounts, email login, and sign-out across two tabs on a staging account. Verify profile edits persist, notification delivery stops on the signed-out device, and a second device remains registered. If removal cannot be confirmed within three seconds, the app signs out and displays a warning. Disable browser notifications on a shared device if that warning appears.

The app uses Firebase Auth for credentials. A read-only transaction preview is scoped to one account, ledger and period in sessionStorage. It contains up to 50 entries with descriptions and amounts, excludes notes, and expires after 30 minutes. Browser suspension can delay timers. Close the tab and sign out when leaving a shared device.

The npm audit covers the lockfile. Test externally hosted resources, Google login redirects, push delivery and hosting headers on the staging domain. A clean audit does not establish that production rules or provider settings are correct.
