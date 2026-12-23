import { notFound } from "next/navigation";

import { ProgramArticle } from "@/components/programs/ProgramArticle";
import { WarmupArticle } from "@/components/programs/WarmupArticle";
import type { Locale } from "@/lib/i18n/config";
import { getProgram, getWarmup } from "@/lib/programs/catalog";

/** One route for both: a program and a warm-up never share an id. */
export const ProgramPage = ({ id, locale }: { id: string; locale: Locale }) => {
  const program = getProgram(id, locale);
  if (program) return <ProgramArticle program={program} locale={locale} />;
  const warmup = getWarmup(id, locale);
  if (warmup) return <WarmupArticle warmup={warmup} locale={locale} />;
  notFound();
};
