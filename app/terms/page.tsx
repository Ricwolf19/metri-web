import type { Metadata } from "next";

import { LegalView } from "@/components/legal/LegalView";
import { LEGAL_CONTENT } from "@/lib/legal/content";
import { routeMetadata } from "@/lib/seo/pages";

export const metadata: Metadata = routeMetadata({
  id: "terms",
  locale: "en",
  title: LEGAL_CONTENT.terms.en.title,
  description: LEGAL_CONTENT.terms.en.lead,
});

const TermsPage = () => <LegalView locale="en" doc="terms" />;

export default TermsPage;
