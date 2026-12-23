import Link from "next/link";

import { BookIcon, ChevronRightIcon, DownloadIcon } from "@/components/icons";
import { PlanCards } from "@/components/programs/PlanCards";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/shared/Container";
import { ShareButton } from "@/components/shared/ShareButton";
import { linkChipClass } from "@/components/ui/chip";
import { getDoc } from "@/lib/docs";
import { createT, type Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import type { Program, Warmup } from "@/lib/programs/catalog";
import { programPath } from "@/lib/programs/library";
import { absoluteUrl, cn } from "@/lib/utils";

const Breadcrumb = ({
  section,
  anchor,
  locale,
}: {
  section: string;
  anchor: string;
  locale: Locale;
}) => {
  const t = createT(locale);
  const index = routePath("programs", locale);
  return (
    <nav aria-label={t("common.breadcrumb")}>
      <ol className="flex items-center gap-1.5 text-sm text-ink-400">
        <li>
          <Link href={index} className="hover:text-ink-200">
            {t("programs.eyebrow")}
          </Link>
        </li>
        <li aria-hidden>
          <ChevronRightIcon size={14} />
        </li>
        <li>
          <Link
            href={`${index}#${anchor}`}
            className="text-ink-300 hover:text-ink-200"
          >
            {section}
          </Link>
        </li>
      </ol>
    </nav>
  );
};

const ReadNext = ({ slugs, locale }: { slugs: string[]; locale: Locale }) => {
  const t = createT(locale);
  return (
    <section className="mt-12">
      <h2 className="text-xl font-bold text-ink-50">
        {t("exercises.readNext")}
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {slugs.map((slug) => (
          <li key={slug} className="max-w-full">
            <Link
              href={`${routePath("docs", locale)}/${slug}`}
              className={linkChipClass}
            >
              <BookIcon size={13} className="shrink-0 text-ink-400" />
              <span className="truncate">
                {getDoc(locale, slug)?.meta.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

/** The app runs what the page prints: its own claim, and the download page. */
const AppNote = ({ locale }: { locale: Locale }) => {
  const t = createT(locale);
  return (
    <div className="mt-12 flex flex-col items-start gap-4 rounded-card border border-ink-600 bg-ink-850 p-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-base text-ink-200">{t("app.feature.program")}</p>
      <Link
        href={routePath("download", locale)}
        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
      >
        <DownloadIcon size={15} />
        {t("exercises.getApp")}
      </Link>
    </div>
  );
};

/**
 * What a program's page and a warm-up's page share: the breadcrumb, the title
 * and the lead over their own content (`children`), then the others of their
 * kind, the guides to read next and the app. `schema` is the page's own
 * structured data; its name, words and address are added here.
 */
export const ProgramShell = <T extends Program | Warmup>({
  item,
  others,
  section,
  schema,
  guides,
  locale,
  className,
  children,
}: {
  item: T;
  others: { title: string; items: T[] };
  /** The index's section it belongs to: its name and its anchor. */
  section: { title: string; anchor: string };
  schema: { "@type": string } & Record<string, unknown>;
  guides: string[];
  locale: Locale;
  /** The column's width. */
  className: string;
  children: React.ReactNode;
}) => {
  const t = createT(locale);
  const url = programPath(item.id, locale);
  return (
    <Container className="py-12">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            name: item.name,
            description: item.description,
            inLanguage: locale,
            url: absoluteUrl(url),
            ...schema,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { name: "Metri", url: routePath("home", locale) },
              { name: t("programs.title"), url: routePath("programs", locale) },
              { name: item.name, url },
            ].map((crumb, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: crumb.name,
              item: absoluteUrl(crumb.url),
            })),
          },
        ]}
      />
      <article className={cn("mx-auto", className)}>
        <Breadcrumb
          section={section.title}
          anchor={section.anchor}
          locale={locale}
        />
        <div className="mt-4 flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight text-balance text-ink-50 sm:text-4xl">
            {item.name}
          </h1>
          <ShareButton variant="icon" title={item.name} className="mt-1" />
        </div>
        <p className="mt-4 max-w-measure text-base longform text-ink-300 sm:text-lg">
          {item.description}
        </p>

        {children}

        <section className="mt-12">
          <h2 className="text-xl font-bold text-ink-50">{others.title}</h2>
          <PlanCards items={others.items} locale={locale} />
        </section>
        <ReadNext slugs={guides} locale={locale} />
        <AppNote locale={locale} />
        <p className="mt-8 text-xs text-ink-400">{t("docs.disclaimer")}</p>
      </article>
    </Container>
  );
};
