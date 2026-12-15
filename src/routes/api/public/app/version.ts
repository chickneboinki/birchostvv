import { createFileRoute } from "@tanstack/react-router";
import { appVersionResponse } from "@/lib/app-version.server";

// Public GET JSON, always 200: { versionCode: integer, versionName: string,
// apkUrl: direct HTTPS .apk URL, changelog: string, force: boolean }.
// Set BIRCHOS_APP_VERSION_CODE, BIRCHOS_APP_VERSION_NAME, BIRCHOS_APP_APK_URL
// together for a published release; BIRCHOS_APP_CHANGELOG and
// BIRCHOS_APP_FORCE_UPDATE are optional (force defaults to false).
// No credentials or account data are exposed; native clients need no CORS setup.
export const Route = createFileRoute("/api/public/app/version")({
  server: {
    handlers: {
      GET: () => appVersionResponse(process.env),
    },
  },
});