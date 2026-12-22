import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ArrowRightIcon } from "@/components/icons";
import { Container } from "@/components/shared/Container";
import { ShareSkeleton } from "@/components/skeletons/ShareSkeleton";
import { formatNumber } from "@/lib/foods/amount-text";
import { sharedFood } from "@/lib/foods/shared";
import { foodStaticParams } from "@/lib/foods/view";
import { absoluteUrl } from "@/lib/utils";

type Params = Promise<{ id: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

const getter =
  (raw: Record<string, string | string[] | undefined>) => (key: string) => {
    const v = raw[key];
    return typeof v === "string" ? v : null;
  };

/** One sample id, which Cache Components needs to validate the route at
 * build; every other food's shell renders on its first share and is kept.
 * The amount rides in the query and stays runtime. */
export const generateStaticParams = () => foodStaticParams().slice(0, 1);

/** A shared food at an amount: noindex, its card in the preview. The only
 * food page whose metadata reads the query, which is why it isn't the food
 * page itself (`app/AGENTS.md`). */
export const generateMetadata = async ({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}): Promise<Metadata> => {
  const { id } = await params;
  const data = sharedFood(id, getter(await searchParams));
  if (!data) return {};
  const title = `${data.name} · ${data.amount}: ${data.values.kcal} kcal`;
  const description = data.t("foods.rawNote");
  const image = absoluteUrl(data.ogImage);
  return {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: data.href.split("?")[0] },
    openGraph: {
      title,
      description,
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
};

const SharedFood = async ({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) => {
  const { id } = await params;
  const data = sharedFood(id, getter(await searchParams));
  if (!data) notFound();
  const { t, locale, values } = data;
  const n = (v: number) => formatNumber(v, locale, 1);

  return (
    <Container className="py-16 sm:py-24">
      {/* In the language it was shared in, whatever the /s/ path says. */}
      <div lang={locale} className="mx-auto max-w-2xl text-center">
        <h1 className="text-sm font-semibold tracking-wide text-accent uppercase">
          {data.name}
        </h1>
        <p className="mt-3 font-mono text-5xl font-bold text-ink-50 sm:text-6xl">
          {formatNumber(values.kcal, locale, 0)}
          <span className="ml-2 text-2xl text-ink-300">kcal</span>
        </p>
        <p className="mt-2 text-ink-300">{data.amount}</p>
        <p className="mt-1 font-mono text-sm text-ink-400">
          {t("foods.protein")} {n(values.proteinG)} g · {t("foods.carbsShort")}{" "}
          {n(values.carbsG)} g · {t("foods.fat")} {n(values.fatG)} g
        </p>

        <div className="mt-8 overflow-hidden rounded-card border border-ink-600">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.ogImage}
            alt={data.name}
            width={1200}
            height={630}
            className="aspect-[1200/630] w-full bg-ink-850 object-cover"
          />
        </div>

        <Link
          href={data.href}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-accent-fill px-6 py-3 font-semibold text-ink-900 transition-transform hover:scale-[1.03]"
        >
          {t("foods.shareOpen")}
          <ArrowRightIcon size={18} />
        </Link>
        <p className="mt-4 text-sm text-ink-400">{t("foods.credit")}</p>
      </div>
    </Container>
  );
};

const SharedFoodPage = ({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) => (
  <Suspense fallback={<ShareSkeleton />}>
    <SharedFood params={params} searchParams={searchParams} />
  </Suspense>
);

export default SharedFoodPage;
