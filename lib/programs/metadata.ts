import "server-only";

import type { Metadata } from "next";

import { createT, type Locale } from "@/lib/i18n/config";
import { pageTitle, socialMetadata } from "@/lib/seo/pages";

import { getProgram, getWarmup, PROGRAM_PAGE_IDS } from "./catalog";
import { programPath } from "./library";

/** Every program and warm-up page is prerendered. */
export const programStaticParams = () => PROGRAM_PAGE_IDS.map((id) => ({ id }));

const words = (id: string, locale: Locale) => {
  const t = createT(locale);
  const program = getProgram(id, locale);
  if (program)
    return {
      title: t("programs.pageTitle", { name: program.name }),
      description: t("programs.pageDescription", {
        lead: program.description,
        facts: program.facts.join(", "),
      }),
    };
  const warmup = getWarmup(id, locale);
  return (
    warmup && {
      title: t("programs.warmupTitle", { name: warmup.name }),
      description: warmup.description,
    }
  );
};

export const programMetadata = (id: string, locale: Locale): Metadata => {
  const copy = words(id, locale);
  if (!copy) return {};
  const path = programPath(id, locale);
  return {
    title: pageTitle(copy.title),
    description: copy.description,
    alternates: {
      canonical: path,
      languages: {
        en: programPath(id, "en"),
        es: programPath(id, "es"),
        "x-default": programPath(id, "en"),
      },
    },
    ...socialMetadata({ path, locale, ...copy, type: "article" }),
  };
};
