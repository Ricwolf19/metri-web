import type { Metadata } from "next";

import { AboutFeatures } from "@/components/marketing/AboutFeatures";
import { LegalView } from "@/components/legal/LegalView";
import { LEGAL_CONTENT } from "@/lib/legal/content";
import { routeMetadata } from "@/lib/seo/pages";

export const metadata: Metadata = routeMetadata({
  id: "about",
  locale: "en",
  title: LEGAL_CONTENT.about.en.title,
  description: LEGAL_CONTENT.about.en.lead,
});

const AboutPage = () => (
  <>
    <LegalView locale="en" doc="about" />
    <AboutFeatures />
  </>
);

export default AboutPage;
