import type { Metadata } from "next";

import { ProgramPage } from "@/components/programs/ProgramPage";
import { programMetadata, programStaticParams } from "@/lib/programs/metadata";

export const generateStaticParams = programStaticParams;

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> => programMetadata((await params).id, "en");

const ProgramRoute = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => <ProgramPage id={(await params).id} locale="en" />;

export default ProgramRoute;
