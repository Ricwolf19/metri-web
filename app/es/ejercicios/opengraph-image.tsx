import { pageCard } from "@/lib/og/cards";
import { ogContentType, ogSize, renderOgCard } from "@/lib/og/render";

export const alt = "Metri · Biblioteca de ejercicios";
export const size = ogSize;
export const contentType = ogContentType;

const Image = () => renderOgCard(pageCard("exercises", "es"));

export default Image;
