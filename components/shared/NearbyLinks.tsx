"use client";

import { useId } from "react";

import { MapPinIcon } from "@/components/icons";
import { linkChipClass } from "@/components/ui/chip";
import { track } from "@/lib/analytics/track";
import { useT } from "@/lib/i18n";
import { mapsSearchUrl, type NearbyPlace } from "@/lib/nearby";
import { cn } from "@/lib/utils";

/**
 * "Near you": a Google Maps search per place, as chips, and a line saying
 * whose results they are (`lib/nearby.ts`). Quieter than an `AppCallout` on
 * purpose: no box, a kicker and small links. Each click is counted as
 * `nearby_opened` with the place and the `surface` it came from (the guide's
 * slug, "roadmap"), the only thing Metri learns from it. Margins come from
 * `className`; an empty list renders nothing.
 */
export const NearbyLinks = ({
  places,
  surface,
  className,
}: {
  places: readonly NearbyPlace[];
  surface: string;
  className?: string;
}) => {
  const t = useT();
  const id = useId();
  if (places.length === 0) return null;
  return (
    <div className={cn("text-xs", className)}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p
          id={id}
          className="font-mono text-[11px] tracking-wide text-ink-400 uppercase"
        >
          {t("nearby.title")}
        </p>
        <ul aria-labelledby={id} className="flex max-w-full flex-wrap gap-2">
          {places.map((place) => (
            <li key={place} className="max-w-full">
              <a
                href={mapsSearchUrl(t(`nearby.${place}.query`))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("nearby_opened", { place, surface })}
                className={linkChipClass}
              >
                <MapPinIcon size={13} className="shrink-0 text-ink-400" />
                <span className="truncate">{t(`nearby.${place}`)}</span>
                <span className="sr-only"> {t("nearby.newTab")}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-2 leading-relaxed text-ink-400">{t("nearby.note")}</p>
    </div>
  );
};
