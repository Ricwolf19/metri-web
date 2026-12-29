import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons";
import { Facts } from "@/components/programs/Facts";
import { FocusLinks } from "@/components/programs/FocusLinks";
import { createT, type Locale } from "@/lib/i18n/config";
import type { Program, Warmup } from "@/lib/programs/catalog";
import { programPath } from "@/lib/programs/library";

/** One program or warm-up as a card: its name, its lead, its facts and, when it
 * has them, its versions. */
const PlanCard = ({
  item,
  locale,
}: {
  item: Program | Warmup;
  locale: Locale;
}) => {
  const t = createT(locale);
  const facts =
    "facts" in item
      ? item.facts
      : [t("programs.stepCount", { n: item.steps.length })];
  return (
    <div className="group relative flex h-full flex-col gap-3 rounded-card border border-ink-600 bg-ink-800 p-5 transition-colors hover:border-ink-500/50">
      <span className="flex items-start justify-between gap-3">
        {/* The whole card opens it; the versions sit above this link. */}
        <Link
          href={programPath(item.id, locale)}
          className="text-lg font-semibold text-ink-50 outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-brand/40"
        >
          {item.name}
        </Link>
        <ArrowRightIcon
          size={16}
          className="mt-1.5 shrink-0 text-ink-500 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-200"
        />
      </span>
      <span className="flex-1 text-base text-ink-300">{item.description}</span>
      <Facts items={facts} />
      <FocusLinks
        programId={item.id}
        t={t}
        locale={locale}
        className="relative z-10"
      />
    </div>
  );
};

/** Programs or warm-ups as cards, two to a row from `sm` up. */
export const PlanCards = ({
  items,
  locale,
}: {
  items: (Program | Warmup)[];
  locale: Locale;
}) => (
  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
    {items.map((item) => (
      <li key={item.id}>
        <PlanCard item={item} locale={locale} />
      </li>
    ))}
  </ul>
);
