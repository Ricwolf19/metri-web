import { AppTour } from "@/components/marketing/AppTour";
import { EvidenceSection } from "@/components/marketing/EvidenceSection";
import { Hero } from "@/components/marketing/Hero";
import { Marquees } from "@/components/marketing/Marquees";
import { OwnershipSection } from "@/components/marketing/OwnershipSection";
import { StartHere } from "@/components/marketing/StartHere";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { tourFigure } from "@/lib/body/tour-figure";
import type { Locale } from "@/lib/i18n/config";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";

/** Homepage composition — shared by EN (/) and ES (/es). What a first visit
 * needs to decide, in order: what Metri is (the hero and the two link
 * strips), try it now (the live calculator), why trust it (myths against the
 * guides' sources, and the pages that hold the detail), the app (its tour)
 * and how to start (free, yours to keep, the plans). The hero stays outside
 * the motion runtime on purpose: it animates with CSS so it paints before
 * hydration. The catalog is counted here, on the server, so the hero gets a
 * number rather than the catalog. */
export const Home = ({ locale }: { locale: Locale }) => (
  <>
    <Hero locale={locale} exercises={EXERCISE_CATALOG.length} />
    <Marquees locale={locale} />
    <MotionProvider>
      <StartHere />
      <EvidenceSection />
      <AppTour figure={tourFigure()} />
      <OwnershipSection />
    </MotionProvider>
  </>
);
