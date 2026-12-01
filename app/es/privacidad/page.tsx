import type { Metadata } from "next";

import { LegalView } from "@/components/legal/LegalView";
import { LEGAL_CONTENT } from "@/lib/legal/content";
import { routeMetadata } from "@/lib/seo/pages";

export const metadata: Metadata = routeMetadata({
  id: "privacy",
  locale: "es",
  title: LEGAL_CONTENT.privacy.es.title,
  description: LEGAL_CONTENT.privacy.es.lead,
});

const PrivacidadPage = () => <LegalView locale="es" doc="privacy" />;

export default PrivacidadPage;
