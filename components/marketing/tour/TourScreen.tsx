"use client";

import Image from "next/image";

import { ExploreScreen } from "@/components/marketing/tour/ExploreScreen";
import { HomeScreen } from "@/components/marketing/tour/HomeScreen";
import { MetricsScreen } from "@/components/marketing/tour/MetricsScreen";
import { NutritionScreen } from "@/components/marketing/tour/NutritionScreen";
import { TrainScreen } from "@/components/marketing/tour/TrainScreen";
import type { TourStepId } from "@/lib/app-tour";

const MOCKUPS: Record<TourStepId, React.ComponentType> = {
  home: HomeScreen,
  train: TrainScreen,
  metrics: MetricsScreen,
  nutrition: NutritionScreen,
  explore: ExploreScreen,
};

/** A real capture when the step has one, otherwise the living CSS mockup
 * (`live.tsx`). The mock plays only inside a `LiveProvider`, which wraps the
 * whole phone next to its `MotionPauseButton` (AppTour, LivePhone), and only
 * while that phone is on screen; anywhere else it holds its still frame.
 * Takes only serializable props so Server Components can render it. */
export const TourScreen = ({
  stepId,
  image,
  alt,
}: {
  stepId: TourStepId;
  image: string | null;
  alt: string;
}) => {
  if (image) {
    return (
      <Image
        src={image}
        alt={alt}
        fill
        sizes="272px"
        className="object-cover"
        priority={stepId === "home"}
      />
    );
  }
  // The mock is a picture of the app, not page content: one image with the
  // step's description, its fake UI (the clock, tab labels) hidden from
  // readers.
  const Mock = MOCKUPS[stepId];
  return (
    <div role="img" aria-label={alt} className="h-full">
      <div aria-hidden className="h-full">
        <Mock />
      </div>
    </div>
  );
};
