"use client";

import Link from "next/link";

import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";
import { cn } from "@/lib/utils";

/** The plans' footnote under `BenefitsPanel`: Premium is a work in progress
 * with nothing to request yet, no payment, card or trial, and the Terms. */
export const PlansNote = ({ className }: { className?: string }) => {
  const { t, locale } = useI18n();
  return (
    <p
      className={cn(
        "max-w-2xl text-center text-pretty text-ink-400 sm:text-sm",
        className,
      )}
    >
      {t("plans.note")}{" "}
      <Link
        href={routePath("terms", locale)}
        className="text-ink-200 underline underline-offset-4 hover:text-accent"
      >
        {t("plans.noteLink")}
      </Link>
    </p>
  );
};
