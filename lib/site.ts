/**
 * Single source of truth for external links and app-store availability.
 * Flip `appDistribution.status` to "live" and fill the URLs when the mobile app ships.
 */

const repos = {
  /** The mobile app — the product showcased on the site. Primary GitHub link. */
  app: "https://github.com/Ricwolf19/metri-mobile",
  /** This website's own source. */
  web: "https://github.com/Ricwolf19/metri-web",
} as const;

/** Primary "View on GitHub" target across the landing page = the app repo. */
export const webAppRepo = repos.web;
export const mobileAppRepo = repos.app;

export type AppStatus = "development" | "beta" | "live";

/** `status` sets what the Download page offers: coming soon, the beta's APK or
 * the stores. */
export const appDistribution = {
  status: "beta" as AppStatus,
  ios: {
    /** App Store URL once published. */
    url: null as string | null,
    /** Optional TestFlight invite for beta. */
    testflight: null as string | null,
  },
  android: {
    /** Play Store URL once published. The APK has no fixed URL:
     * link `/download/apk`, never GitHub's `releases/latest/…`, since a
     * release exists well before its APK is attached. */
    url: null as string | null,
  },
} as const;

export const mobileAppReleases = `${repos.app}/releases`;

/** Where contact mail lands and who maintains the project (footer, contact page, email sender). */
export const contactEmail = "rhtc19@gmail.com";
export const developerUrl = "https://www.ricardotapia.dev";
