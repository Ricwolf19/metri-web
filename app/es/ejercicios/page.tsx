import type { Metadata } from "next";

import { ExercisesIndex } from "@/components/exercises/ExercisesIndex";
import { sectionMetadata } from "@/lib/seo/pages";

export const metadata: Metadata = sectionMetadata("exercises", "es");

const ExercisesEsPage = () => <ExercisesIndex locale="es" />;

export default ExercisesEsPage;
