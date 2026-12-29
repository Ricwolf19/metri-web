import { PlanCards } from "@/components/programs/PlanCards";
import { ProgramFit } from "@/components/programs/ProgramFit";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/shared/Container";
import { PageHero } from "@/components/shared/PageHero";
import { createT, type Locale } from "@/lib/i18n/config";
import { getPlans, getPrograms, getWarmups } from "@/lib/programs/catalog";
import { fitGuides } from "@/lib/programs/fit";
import { programPath } from "@/lib/programs/library";
import { absoluteUrl } from "@/lib/utils";

/** The programs library's index: which one fits the reader (`ProgramFit`), the
 * gym's programs, the home ones (the app's own split), then the warm-ups. */
export const ProgramsIndex = ({ locale }: { locale: Locale }) => {
  const t = createT(locale);
  const programs = getPrograms(locale);
  const plans = getPlans(locale);
  const warmups = getWarmups(locale);
  const sections = [
    {
      id: "gym",
      hint: t("programs.gymHint"),
      items: plans.filter((p) => !p.home),
    },
    {
      id: "home",
      hint: t("programs.homeHint"),
      items: plans.filter((p) => p.home),
    },
    { id: "warmups", hint: t("programs.warmupsHint"), items: warmups },
  ] as const;

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: t("programs.title"),
            itemListElement: [...programs, ...warmups].map((item, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: item.name,
              url: absoluteUrl(programPath(item.id, locale)),
            })),
          },
        ]}
      />
      <PageHero
        eyebrow={t("programs.eyebrow")}
        title={t("programs.title")}
        subtitle={t("programs.subtitle", {
          n: plans.length,
          w: warmups.length,
        })}
        compact
        share
      />
      <Container className="max-w-5xl py-10 sm:py-14">
        <div className="mb-12">
          <ProgramFit
            plans={Object.fromEntries(
              programs.map((p) => [
                p.id,
                { href: programPath(p.id, locale), label: p.name },
              ]),
            )}
            guides={fitGuides(locale)}
          />
        </div>
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-24 not-first:mt-12"
          >
            <h2 className="text-2xl font-bold tracking-tight text-ink-50">
              {t(`programs.${section.id}`)}
            </h2>
            <p className="mt-1 text-base text-ink-300">{section.hint}</p>
            <PlanCards items={[...section.items]} locale={locale} />
          </section>
        ))}
      </Container>
    </>
  );
};
