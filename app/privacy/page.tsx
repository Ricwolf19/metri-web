import type { Metadata } from "next";

import { LegalView } from "@/components/legal/LegalView";
import { LEGAL_CONTENT } from "@/lib/legal/content";
import { routeMetadata } from "@/lib/seo/pages";

export const metadata: Metadata = routeMetadata({
  id: "privacy",
  locale: "en",
  title: LEGAL_CONTENT.privacy.en.title,
  description: LEGAL_CONTENT.privacy.en.lead,
});

const PrivacyPage = () => <LegalView locale="en" doc="privacy" />;

export default PrivacyPage;
