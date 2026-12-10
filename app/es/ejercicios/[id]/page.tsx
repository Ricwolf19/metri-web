import type { Metadata } from "next";

import { ExerciseArticle } from "@/components/exercises/ExerciseArticle";
import {
  exerciseMetadata,
  exerciseStaticParams,
} from "@/lib/training/metadata";

export const generateStaticParams = exerciseStaticParams;

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> => exerciseMetadata((await params).id, "es");

const ExerciseEsPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => <ExerciseArticle id={(await params).id} locale="es" />;

export default ExerciseEsPage;
