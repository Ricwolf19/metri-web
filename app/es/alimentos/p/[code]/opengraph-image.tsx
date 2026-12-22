import { packagedCard, pageCard } from "@/lib/og/cards";
import { ogContentType, ogSize, renderOgCard } from "@/lib/og/render";
import { packagedStaticParams } from "@/lib/foods/packaged-view";

export const alt = "Metri · Alimento empacado";
export const size = ogSize;
export const contentType = ogContentType;

/** The sample product's card at build, like its page; every other on request (cached). */
export const generateStaticParams = packagedStaticParams;

const Image = async ({ params }: { params: Promise<{ code: string }> }) => {
  const { code } = await params;
  return renderOgCard(packagedCard(code, "es") ?? pageCard("foods", "es"));
};

export default Image;
