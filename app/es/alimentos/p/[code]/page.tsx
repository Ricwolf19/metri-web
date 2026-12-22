import type { Metadata } from "next";

import { PackagedArticle } from "@/components/foods/PackagedArticle";
import {
  packagedMetadata,
  packagedStaticParams,
} from "@/lib/foods/packaged-view";

/** One sample product at build; every other on its first visit, then kept
 * (Cache Components), so 15,000 products never slow the build. Noindex while
 * `PACKAGED_INDEXABLE` is off. */
export const generateStaticParams = packagedStaticParams;

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> => packagedMetadata((await params).code, "es");

const PackagedFoodEsPage = async ({
  params,
}: {
  params: Promise<{ code: string }>;
}) => <PackagedArticle code={(await params).code} locale="es" />;

export default PackagedFoodEsPage;
