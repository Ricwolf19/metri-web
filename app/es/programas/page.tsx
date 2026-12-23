import type { Metadata } from "next";

import { ProgramsIndex } from "@/components/programs/ProgramsIndex";
import { sectionMetadata } from "@/lib/seo/pages";

export const metadata: Metadata = sectionMetadata("programs", "es");

const ProgramEssPage = () => <ProgramsIndex locale="es" />;

export default ProgramEssPage;
