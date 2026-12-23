import { pageCard, programCard } from "@/lib/og/cards";
import { ogContentType, ogSize, renderOgCard } from "@/lib/og/render";
import { programStaticParams } from "@/lib/programs/metadata";

export const alt = "Metri · Training program";
export const size = ogSize;
export const contentType = ogContentType;

/** Every card is drawn at build, like the pages. */
export const generateStaticParams = programStaticParams;

const Image = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return renderOgCard(programCard(id, "en") ?? pageCard("programs", "en"));
};

export default Image;
