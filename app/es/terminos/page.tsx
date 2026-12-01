import type { Metadata } from "next";

import { LegalView } from "@/components/legal/LegalView";
import { LEGAL_CONTENT } from "@/lib/legal/content";
import { routeMetadata } from "@/lib/seo/pages";

export const metadata: Metadata = routeMetadata({
  id: "terms",
  locale: "es",
  title: LEGAL_CONTENT.terms.es.title,
  description: LEGAL_CONTENT.terms.es.lead,
});

const TerminosPage = () => <LegalView locale="es" doc="terms" />;

export default TerminosPage;
