import type { Metadata } from "next";

import { ProgramsIndex } from "@/components/programs/ProgramsIndex";
import { sectionMetadata } from "@/lib/seo/pages";

export const metadata: Metadata = sectionMetadata("programs", "en");

const ProgramsPage = () => <ProgramsIndex locale="en" />;

export default ProgramsPage;
