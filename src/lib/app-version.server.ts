export interface AppVersion {
  versionCode: number;
  versionName: string;
  apkUrl: string;
  changelog: string;
  force: boolean;
}

// Keep this record aligned with the APK actually uploaded to the fixed release.
export const currentAppRelease: AppVersion = {
  versionCode: 4,
  versionName: "0.3.1",
  // Version query avoids stale redirects after replacing the fixed release asset.
  apkUrl: "https://github.com/chickneboinki/birchos-firestick/releases/download/v1.0.0/BirchOS-Firestick.apk?versionCode=4",
  changelog: "Firestick Custom Player 1 direct playback, automatic backup streams, and visible fallback source controls.",
  force: false,
};

function isDirectApkUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && /\.apk$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export function getAppVersion(env: Record<string, string | undefined>): AppVersion {
  const rawCode = env["BIRCHOS_APP_VERSION_CODE"]?.trim();
  const name = env["BIRCHOS_APP_VERSION_NAME"]?.trim();
  const apkUrl = env["BIRCHOS_APP_APK_URL"]?.trim();
  const hasReleaseOverride = Boolean(rawCode || name || apkUrl);
  const code = Number(rawCode);
  // Release identity is atomic: incomplete/invalid overrides must not advertise
  // a newer version while linking to a different or nonexistent APK.
  if (hasReleaseOverride && (!rawCode || !/^\d+$/.test(rawCode) || !Number.isSafeInteger(code) || code < 1 || code > 2147483647 || !name || !apkUrl || !isDirectApkUrl(apkUrl))) {
    return { ...currentAppRelease };
  }
  return {
    versionCode: hasReleaseOverride ? code : currentAppRelease.versionCode,
    versionName: name || currentAppRelease.versionName,
    apkUrl: apkUrl || currentAppRelease.apkUrl,
    changelog: env["BIRCHOS_APP_CHANGELOG"]?.trim() ?? currentAppRelease.changelog,
    force: env["BIRCHOS_APP_FORCE_UPDATE"]?.trim().toLowerCase() === "true",
  };
}

export function appVersionResponse(env: Record<string, string | undefined>): Response {
  return Response.json(getAppVersion(env), { status: 200, headers: { "Cache-Control": "no-store" } });
}