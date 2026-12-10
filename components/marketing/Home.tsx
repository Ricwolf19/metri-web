import { AppTour } from "@/components/marketing/AppTour";
import { EvidenceSection } from "@/components/marketing/EvidenceSection";
import { Hero } from "@/components/marketing/Hero";
import { Marquees } from "@/components/marketing/Marquees";
import { PlansSection } from "@/components/marketing/PlansSection";
import { StartHere } from "@/components/marketing/StartHere";
import { WebPreview } from "@/components/marketing/WebPreview";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { tourFigure } from "@/lib/body/tour-figure";
import type { Locale } from "@/lib/i18n/config";

/** Homepage composition — shared by EN (/) and ES (/es). Seven beats: the
 * hero, the two link strips, a first step (a goal that opens the roadmap
 * and a live protein calculator), the app tour, the web half, the evidence
 * (myths and the habit check) and the plans with the ownership promise. The
 * hero stays outside the motion runtime on purpose: it animates with CSS so
 * it paints before hydration. */
export const Home = ({ locale }: { locale: Locale }) => (
  <>
    <Hero />
    <Marquees locale={locale} />
    <MotionProvider>
      <StartHere />
      <AppTour figure={tourFigure()} />
      <WebPreview />
      <EvidenceSection />
      <PlansSection />
    </MotionProvider>
  </>
);
