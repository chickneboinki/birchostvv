# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Firestick updater release metadata

The native app reads unauthenticated `GET /api/public/app/version`. It returns
HTTP 200 with `Content-Type: application/json` and `Cache-Control: no-store`:

```json
{
  "versionCode": 8,
  "versionName": "0.3.5",
  "apkUrl": "https://github.com/chickneboinki/birchos-firestick/releases/download/v1.0.0/BirchOS-Firestick.apk",
  "changelog": "Focus navigation fixes (Settings + Live), Netflix-style transparent player controls, faster parallel stream resolve, source chips.",
  "force": false
}
```

The default release record is `currentAppRelease` in
`src/lib/app-version.server.ts`. Update it only after the APK has been built,
uploaded and its Android version verified. Alternatively set these server
environment values in Project Settings → Secrets:

- `BIRCHOS_APP_VERSION_CODE`: positive Android integer versionCode, not versionName.
- `BIRCHOS_APP_VERSION_NAME`: displayed release version.
- `BIRCHOS_APP_APK_URL`: publicly downloadable HTTPS URL whose path ends in `.apk`.
- `BIRCHOS_APP_CHANGELOG`: optional short notes (empty string hides them).
- `BIRCHOS_APP_FORCE_UPDATE`: optional `true` for critical fixes only; defaults to false.

Set the first three together. Invalid or incomplete release overrides fall back
to the verified default record, still returning 200 JSON. URL syntax validation
cannot prove a remote server serves an APK: verify a plain unauthenticated GET
and the actual Android version before setting the values. With no newer release,
the current version is returned so an already-current app safely does nothing.
Publish after changing the record or environment values to update the live endpoint.

The fixed `v1.0.0` release tag is a download destination, not the Android version.
When replacing this asset, bump only versionCode, versionName and changelog;
keep apkUrl unchanged with no version query parameter.
The APK workflow currently uses runner-generated debug signing. Seamless Android
updates require the same signing key across releases; changing keys may require
uninstalling the existing app first. Real-device installation remains a separate check.
