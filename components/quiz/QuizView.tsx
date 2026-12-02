import { Suspense } from "react";

import { QuizFacts, QuizIntro } from "@/components/quiz/QuizIntro";
import {
  type QuizSearchParams,
  QuizSession,
} from "@/components/quiz/QuizSession";

export type { QuizSearchParams };
import { PageHero } from "@/components/shared/PageHero";
import { Stage } from "@/components/shared/Stage";
import { createT, type Locale } from "@/lib/i18n/config";
import { sectionCopy } from "@/lib/seo/pages";

/**
 * The knowledge-check page, EN and ES: the hero (kicker, title, lead and the
 * check in numbers), then the flow. The intro is static and is the flow's
 * Suspense fallback, so the page's HTML carries all of it and the reader
 * never sees a skeleton; the flow swaps in its own copy of it (Start turned
 * on) or, for a returning reader, their last map. The entrance rises on a
 * wrapper outside the boundary, so the swap never replays it.
 */
export const QuizView = ({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: QuizSearchParams;
}) => {
  const t = createT(locale);
  const intro = <QuizIntro locale={locale} />;
  return (
    <>
      <PageHero
        eyebrow={t("quiz.intro.kicker")}
        title={t("quiz.title")}
        subtitle={sectionCopy("quiz", locale).description}
        compact
        share
      >
        <QuizFacts
          locale={locale}
          className="animate-rise mx-auto mt-8 max-w-2xl"
        />
      </PageHero>
      <Stage className="py-10 sm:py-14">
        <div className="animate-rise" style={{ animationDelay: "80ms" }}>
          <Suspense fallback={intro}>
            <QuizSession searchParams={searchParams} intro={intro} />
          </Suspense>
        </div>
      </Stage>
    </>
  );
};
