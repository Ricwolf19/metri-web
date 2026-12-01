import type { Metadata } from "next";

import { AboutFeatures } from "@/components/marketing/AboutFeatures";
import { LegalView } from "@/components/legal/LegalView";
import { LEGAL_CONTENT } from "@/lib/legal/content";
import { routeMetadata } from "@/lib/seo/pages";

export const metadata: Metadata = routeMetadata({
  id: "about",
  locale: "es",
  title: LEGAL_CONTENT.about.es.title,
  description: LEGAL_CONTENT.about.es.lead,
});

const AcercaPage = () => (
  <>
    <LegalView locale="es" doc="about" />
    <AboutFeatures />
  </>
);

export default AcercaPage;
