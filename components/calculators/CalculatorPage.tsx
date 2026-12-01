import Link from "next/link";
import { Suspense } from "react";

import { Calculator } from "@/components/calculators/Calculator";
import { CALC_ICONS } from "@/components/calculators/calcIcons";
import { ShareDialog } from "@/components/calculators/ShareDialog";
import { ArrowRightIcon, BookIcon, ChevronRightIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { CalculatorSkeleton } from "@/components/skeletons/CalculatorSkeleton";
import { Container } from "@/components/shared/Container";
import { Disclosure } from "@/components/ui/disclosure";
import { createT, type Locale } from "@/lib/i18n/config";
import { CALC_IDS, routePath, type CalcRouteId } from "@/lib/i18n/routes";
import { CALC_CONTENT } from "@/lib/calculators/content";
import { autoLinkTerms } from "@/components/docs/autoLinkTerms";
import { TableOfContents } from "@/components/docs/TableOfContents";
import { StickyColumn } from "@/components/shared/StickyColumn";
import type { TocItem } from "@/lib/docs";
import { CALC_GUIDES } from "@/lib/calculators/guides";
import { getDoc } from "@/lib/docs";
import { isPopularCalc } from "@/lib/calculators/registry";
import {
  CALC_AUTHOR,
  CALC_LAST_REVIEWED,
  CALC_SOURCES,
  HEALTH_CALCS,
} from "@/lib/calculators/sources";
import { absoluteUrl } from "@/lib/utils";

const SECTION = {
  overview: "overview",
  how: "how-it-works",
  interpret: "interpret",
  faq: "faq",
  sources: "sources",
} as const;

export const CalculatorPage = async ({
  locale,
  id,
}: {
  locale: Locale;
  id: CalcRouteId;
}) => {
  const t = createT(locale);
  const c = CALC_CONTENT[id][locale];
  const toolsPath = routePath("tools", locale);
  const selfPath = routePath(id, locale);
  const related = CALC_IDS.filter((x) => x !== id).slice(0, 4);

  const docsPath = routePath("docs", locale);
  const guides = (CALC_GUIDES[id] ?? [])
    .map((slug) => {
      const meta = getDoc(locale, slug)?.meta;
      return meta
        ? { slug, title: meta.title, href: `${docsPath}/${slug}` }
        : null;
    })
    .filter((g): g is { slug: string; title: string; href: string } =>
      Boolean(g),
    );

  const sources = CALC_SOURCES[id];
  const isHealth = HEALTH_CALCS.has(id);
  const reviewedDate = new Date(CALC_LAST_REVIEWED).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const toc: TocItem[] = [
    { depth: 2, id: SECTION.overview, text: t("calc.overviewTitle") },
    { depth: 2, id: SECTION.how, text: t("calc.howTitle") },
    { depth: 2, id: SECTION.interpret, text: t("calc.interpretTitle") },
    { depth: 2, id: SECTION.faq, text: t("calc.faqTitle") },
    ...(sources.length > 0
      ? [
          {
            depth: 2 as const,
            id: SECTION.sources,
            text: t("calc.sourcesTitle"),
          },
        ]
      : []),
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: c.h1,
      applicationCategory: "HealthApplication",
      operatingSystem: "Web",
      description: c.seoDescription,
      url: absoluteUrl(selfPath),
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      inLanguage: locale,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: c.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Metri", url: routePath("home", locale) },
        { name: t("nav.tools"), url: toolsPath },
        { name: c.h1, url: selfPath },
      ].map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        item: absoluteUrl(item.url),
      })),
    },
    ...(isHealth
      ? [
          {
            "@context": "https://schema.org",
            "@type": "MedicalWebPage",
            name: c.h1,
            url: absoluteUrl(selfPath),
            description: c.seoDescription,
            inLanguage: locale,
            lastReviewed: CALC_LAST_REVIEWED,
            datePublished: CALC_LAST_REVIEWED,
            dateModified: CALC_LAST_REVIEWED,
            author: {
              "@type": "Person",
              name: CALC_AUTHOR.name,
              url: CALC_AUTHOR.url,
            },
            reviewedBy: {
              "@type": "Person",
              name: CALC_AUTHOR.name,
              url: CALC_AUTHOR.url,
            },
            publisher: { "@type": "Organization", name: "Metri" },
            citation: sources.map((s) => s.url ?? s.text),
          },
        ]
      : []),
  ];

  return (
    <Container className="py-12 sm:py-16">
      <JsonLd data={jsonLd} />
      <div className="mx-auto max-w-5xl">
        <nav aria-label={t("common.breadcrumb")}>
          <ol className="flex items-center gap-1.5 text-sm text-ink-400">
            <li>
              <Link href={toolsPath} className="hover:text-ink-200">
                {t("nav.tools")}
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRightIcon size={14} />
            </li>
            <li aria-current="page" className="text-ink-300">
              {c.h1}
            </li>
          </ol>
        </nav>

        <div className="mt-6 flex items-center gap-3">
          <ShareDialog
            calcId={id}
            locale={locale}
            variant="icon"
            className="order-last ml-auto"
          />
          <p className="font-mono text-xs font-medium tracking-widest text-accent uppercase">
            {t("calc.eyebrow")}
          </p>
          {isPopularCalc(id) && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold tracking-wide text-brand">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
              <span aria-hidden>{t("tools.popular")}</span>
              <span className="sr-only">{t("tools.popularAria")}</span>
            </span>
          )}
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance text-ink-50 sm:text-5xl">
          {c.h1}
        </h1>
        <p className="mt-3 max-w-measure text-base text-pretty text-ink-300 sm:text-lg">
          {c.tagline}
        </p>

        <p className="mt-4 text-sm text-ink-400">
          {t("calc.reviewedBy")}{" "}
          <a
            href={CALC_AUTHOR.url}
            rel="author noreferrer noopener"
            target="_blank"
            className="font-medium text-ink-200 underline underline-offset-2 hover:text-accent"
          >
            {CALC_AUTHOR.name}
          </a>
          <span aria-hidden className="px-1.5 text-ink-600">
            ·
          </span>
          {t("calc.lastUpdated")}{" "}
          <time dateTime={CALC_LAST_REVIEWED}>{reviewedDate}</time>
        </p>

        <div className="mt-8">
          <Suspense fallback={<CalculatorSkeleton locale={locale} />}>
            <Calculator id={id} />
          </Suspense>
        </div>

        {guides.length > 0 && (
          <div className="mt-6 rounded-card border border-ink-600 bg-ink-850 p-5">
            <p className="font-mono text-xs tracking-widest text-ink-400 uppercase">
              {t("calc.relatedGuides")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {guides.map((g) => (
                <Link
                  key={g.slug}
                  href={g.href}
                  className="inline-flex items-center gap-1.5 rounded-field border border-ink-600 bg-ink-800 px-3 py-1.5 text-sm text-ink-200 transition-colors hover:border-brand/40 hover:text-ink-50"
                >
                  <BookIcon size={14} className="text-brand" />
                  {g.title}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_16rem]">
          <article className="max-w-measure min-w-0 space-y-12">
            <section id={SECTION.overview} className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-ink-50">
                {t("calc.overviewTitle")}
              </h2>
              <div className="mt-4 space-y-4">
                {c.about.map((p, i) => (
                  <p key={i} className="longform text-ink-200">
                    {autoLinkTerms(p, locale)}
                  </p>
                ))}
              </div>
            </section>

            <section id={SECTION.how} className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-ink-50">
                {t("calc.howTitle")}
              </h2>
              <div className="mt-4 space-y-4">
                {c.how.map((p, i) => (
                  <p key={i} className="longform text-ink-200">
                    {autoLinkTerms(p, locale)}
                  </p>
                ))}
              </div>
              {c.formula && (
                <pre className="mt-5 overflow-x-auto rounded-xl border border-ink-600 bg-ink-850 p-4 font-mono text-sm text-ink-200">
                  {c.formula}
                </pre>
              )}
            </section>

            <section id={SECTION.interpret} className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-ink-50">
                {t("calc.interpretTitle")}
              </h2>
              <div className="mt-4 space-y-4">
                {c.interpret.map((p, i) => (
                  <p key={i} className="longform text-ink-200">
                    {autoLinkTerms(p, locale)}
                  </p>
                ))}
              </div>
            </section>

            <section id={SECTION.faq} className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-ink-50">
                {t("calc.faqTitle")}
              </h2>
              <div className="mt-4 space-y-3">
                {c.faq.map((f) => (
                  <Disclosure
                    key={f.q}
                    className="group rounded-xl border border-ink-600 bg-ink-800 px-5 py-4"
                  >
                    <summary className="flex items-center justify-between gap-4 font-semibold text-pretty text-ink-50 select-none">
                      {f.q}
                      <ChevronRightIcon
                        size={18}
                        className="shrink-0 text-ink-400 transition-transform group-disclosure-open:rotate-90"
                      />
                    </summary>
                    <p className="mt-3 longform text-ink-300">
                      {autoLinkTerms(f.a, locale)}
                    </p>
                  </Disclosure>
                ))}
              </div>
            </section>

            {sources.length > 0 && (
              <section id={SECTION.sources} className="scroll-mt-24">
                <h2 className="text-2xl font-bold text-ink-50">
                  {t("calc.sourcesTitle")}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {sources.map((s) => (
                    <li
                      key={s.text}
                      className="text-sm leading-relaxed text-ink-300"
                    >
                      {s.url ? (
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="underline-offset-2 hover:text-accent hover:underline"
                        >
                          {s.text}
                        </a>
                      ) : (
                        s.text
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {isHealth && (
              <section className="rounded-xl border border-ink-700 bg-ink-850 p-5">
                <p className="text-xs font-semibold tracking-wider text-ink-400 uppercase">
                  {t("calc.disclaimerTitle")}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-400">
                  {t("calc.disclaimer")}
                </p>
              </section>
            )}
          </article>

          <aside className="hidden lg:block">
            <StickyColumn className="space-y-8">
              <TableOfContents items={toc} />

              <div className="rounded-card border border-ink-600 bg-ink-800 p-5">
                <p className="font-semibold text-ink-50">
                  {t("calc.trustTitle")}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-300">
                  {t("calc.trustBody")}
                </p>
                <Link
                  href={toolsPath}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                >
                  {t("calc.trustCta")}
                  <ArrowRightIcon size={15} />
                </Link>
              </div>
            </StickyColumn>
          </aside>
        </div>

        <section className="mt-16">
          <h2 className="text-2xl font-bold text-ink-50">
            {t("calc.relatedTitle")}
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {related.map((r) => {
              const Icon = CALC_ICONS[r];
              return (
                <Link
                  key={r}
                  href={routePath(r, locale)}
                  className="group flex items-center gap-3 rounded-xl border border-ink-600 bg-ink-800 px-4 py-3.5 transition-colors hover:border-ink-500/50 hover:bg-ink-750"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-700 text-accent">
                    <Icon size={18} />
                  </span>
                  <span className="font-medium text-ink-100">
                    {CALC_CONTENT[r][locale].h1}
                  </span>
                  <ArrowRightIcon
                    size={16}
                    className="ml-auto text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                  />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </Container>
  );
};
