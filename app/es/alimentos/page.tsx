import type { Metadata } from "next";

import { FoodsIndex } from "@/components/foods/FoodsIndex";
import { sectionMetadata } from "@/lib/seo/pages";

export const metadata: Metadata = sectionMetadata("foods", "es");

const FoodsEsPage = () => <FoodsIndex locale="es" />;

export default FoodsEsPage;
