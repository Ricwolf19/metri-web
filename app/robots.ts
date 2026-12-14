import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/utils";

const robots = (): MetadataRoute.Robots => ({
  rules: {
    userAgent: "*",
    allow: "/",
    // `/download/apk` hands over the APK itself (lib/releases/AGENTS.md):
    // nothing for a crawler to read, and each fetch counts as a download.
    disallow: ["/api/", "/admin", "/download/apk"],
  },
  sitemap: absoluteUrl("/sitemap.xml"),
});

export default robots;
