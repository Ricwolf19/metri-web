import type { Metadata } from "next";

import { FoodArticle } from "@/components/foods/FoodArticle";
import { foodMetadata, foodStaticParams } from "@/lib/foods/view";

/** The staples at build; an FNDDS food on its first visit, then kept. */
export const generateStaticParams = foodStaticParams;

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> => foodMetadata((await params).id, "es");

const FoodEsPage = async ({ params }: { params: Promise<{ id: string }> }) => (
  <FoodArticle id={(await params).id} locale="es" />
);

export default FoodEsPage;
