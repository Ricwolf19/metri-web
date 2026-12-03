import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/utils";

const robots = (): MetadataRoute.Robots => ({
  rules: {
    userAgent: "*",
    allow: "/",
    disallow: ["/api/", "/admin"],
  },
  sitemap: absoluteUrl("/sitemap.xml"),
});

export default robots;
