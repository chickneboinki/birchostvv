import { describe, expect, it } from "vitest";
import { appVersionResponse, currentAppRelease, getAppVersion } from "../lib/app-version.server";

const release = {
  BIRCHOS_APP_VERSION_CODE: "4",
  BIRCHOS_APP_VERSION_NAME: "0.4.0",
  BIRCHOS_APP_APK_URL: "https://github.com/chickneboinki/birchos-firestick/releases/download/v0.4.0/BirchOS-Firestick.apk",
};

describe("Public Android updater", () => {
  it("returns the current published version when no update is configured", () => {
    expect(getAppVersion({})).toEqual(currentAppRelease);
    expect(getAppVersion({})).toEqual({
      versionCode: 8,
      versionName: "0.3.5",
      apkUrl: "https://github.com/chickneboinki/birchos-firestick/releases/download/v1.0.0/BirchOS-Firestick.apk",
      changelog: "Focus navigation fixes (Settings + Live), Netflix-style transparent player controls, faster parallel stream resolve, source chips.",
      force: false,
    });
  });
  it("returns configured release fields with an integer code", () => {
    expect(getAppVersion({ ...release, BIRCHOS_APP_CHANGELOG: "Critical playback fix" })).toEqual({
      versionCode: 4, versionName: "0.4.0", apkUrl: release.BIRCHOS_APP_APK_URL, changelog: "Critical playback fix", force: false,
    });
  });
  it("forces an update only when explicitly true", () => {
    expect(getAppVersion({ ...release, BIRCHOS_APP_FORCE_UPDATE: "true" }).force).toBe(true);
    expect(getAppVersion({ ...release, BIRCHOS_APP_FORCE_UPDATE: "false" }).force).toBe(false);
  });
  it("rejects version names, fractional and oversized values as version codes", () => {
    for (const code of ["0.3.0", "3.5", "0", "-1", "2147483648"]) {
      expect(getAppVersion({ ...release, BIRCHOS_APP_VERSION_CODE: code })).toEqual(currentAppRelease);
    }
  });
  it("falls back safely for incomplete overrides and non-direct APK links", () => {
    expect(getAppVersion({ BIRCHOS_APP_VERSION_CODE: "4" })).toEqual(currentAppRelease);
    for (const apkUrl of ["http://example.com/app.apk", "https://github.com/chickneboinki/birchos-firestick/releases", "https://user:pass@example.com/app.apk", "not-a-url"]) {
      expect(getAppVersion({ ...release, BIRCHOS_APP_APK_URL: apkUrl })).toEqual(currentAppRelease);
    }
  });
  it("always returns 200 JSON even when configuration is invalid", async () => {
    const response = appVersionResponse({ ...release, BIRCHOS_APP_VERSION_CODE: "bad" });
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("application/json");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual(currentAppRelease);
  });
});