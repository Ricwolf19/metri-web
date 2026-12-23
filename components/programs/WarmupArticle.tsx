import { KeepIt } from "@/components/programs/KeepIt";
import { ProgramShell } from "@/components/programs/ProgramShell";
import { createT, type Locale } from "@/lib/i18n/config";
import { getWarmups, type Warmup, WARMUP_GUIDES } from "@/lib/programs/catalog";

/** One of the app's warm-up or mobility routines: its steps, in order, and
 * the files to keep it as. */
export const WarmupArticle = ({
  warmup,
  locale,
}: {
  warmup: Warmup;
  locale: Locale;
}) => {
  const t = createT(locale);
  return (
    <ProgramShell
      item={warmup}
      others={{
        title: t("programs.otherWarmups"),
        items: getWarmups(locale).filter((w) => w.id !== warmup.id),
      }}
      section={{ title: t("programs.warmups"), anchor: "warmups" }}
      schema={{
        "@type": "HowTo",
        step: warmup.steps.map((step, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: step.name,
          text: [step.name, step.detail].filter(Boolean).join(": "),
        })),
      }}
      guides={WARMUP_GUIDES}
      locale={locale}
      className="max-w-3xl"
    >
      <section className="mt-8">
        <h2 className="text-xl font-bold text-ink-50">{t("programs.steps")}</h2>
        <ol className="mt-4 divide-y divide-ink-600 rounded-card border border-ink-600 bg-ink-800">
          {warmup.steps.map((step, i) => (
            <li key={step.name} className="flex gap-4 px-5 py-4">
              <span
                aria-hidden
                className="w-5 shrink-0 pt-0.5 font-mono text-sm text-ink-400"
              >
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                <span className="block text-base font-medium text-ink-50">
                  {step.name}
                </span>
                {step.detail && (
                  <span className="mt-1 block font-mono text-sm text-ink-300 sm:mt-0 sm:text-right">
                    {step.detail}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <KeepIt id={warmup.id} kind="warmup" locale={locale} className="mt-12" />
    </ProgramShell>
  );
};
