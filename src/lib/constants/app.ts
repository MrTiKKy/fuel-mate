import packageJson from "../../../package.json";

/** Product display name — single source for UI, PWA, and metadata. */
export const APP_NAME = "Garage+";
export const APP_SHORT_NAME = "Garage+";
export const APP_DESCRIPTION =
  "Your offline-first digital garage for vehicles, fuel, documents, service, and insights.";
export const APP_DEVELOPER = "Garage+ Team";

/** Keep in sync with package.json `version` (imported, not duplicated). */
export const APP_VERSION = packageJson.version;

/**
 * Human-readable build stamp shown in Settings. Bump when shipping a
 * notable client build outside a package version change.
 */
export const BUILD_VERSION = "2026.08.02";

/** Public source repository — keep in sync with the GitHub remote. */
export const GITHUB_URL = "https://github.com/MrTiKKy/fuel-mate";
