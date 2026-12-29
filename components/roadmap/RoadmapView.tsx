import { Suspense } from "react";

import { RoadmapFacts, RoadmapIntro } from "@/components/roadmap/RoadmapIntro";
import { RoadmapSession } from "@/components/roadmap/RoadmapSession";
import { PageHero } from "@/components/shared/PageHero";
import { Stage } from "@/components/shared/Stage";
import { getAllDocs } from "@/lib/docs";
import { createT, type Locale } from "@/lib/i18n/config";
import { ROADMAP_DOCS } from "@/lib/roadmap/steps";
import { sectionCopy } from "@/lib/seo/pages";

/**
 * The roadmap page, EN and ES: the hero (kicker, title, lead and the roadmap
 * in numbers), then the client flow. The intro is static: it is what the
 * page's HTML carries and what the flow shows while it reads the session and
 * any saved plan (Start waits), then a returning reader's plan takes its
 * place under the same hero. The entrance rises on a wrapper outside the
 * Suspense, so that swap never replays it. The guide titles the steps link are
 * resolved here (the docs are read off disk on the server).
 */
export const RoadmapView = ({ locale }: { locale: Locale }) => {
  const t = createT(locale);
  const docTitles = Object.fromEntries(
    getAllDocs(locale)
      .filter((d) => ROADMAP_DOCS.includes(d.slug))
      .map((d) => [d.slug, d.title]),
  );
  const intro = <RoadmapIntro locale={locale} />;
  return (
    <>
      <PageHero
        eyebrow={t("roadmap.intro.kicker")}
        title={t("roadmap.title")}
        subtitle={sectionCopy("roadmap", locale).description}
        compact
        share
      >
        <RoadmapFacts
          locale={locale}
          className="animate-rise mx-auto mt-8 max-w-2xl"
        />
      </PageHero>
      <Stage className="py-10 sm:py-14">
        <div className="animate-rise" style={{ animationDelay: "80ms" }}>
          <Suspense fallback={intro}>
            <RoadmapSession docTitles={docTitles} intro={intro} />
          </Suspense>
        </div>
      </Stage>
    </>
  );
};
