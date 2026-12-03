"use client";

import { MockChip, MockScrollRow } from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";

/** A tab's jump row (`SectionJump`): its sections' names in page order (a
 * module constant), and the one being read, lit while the row is pinned
 * (null at rest). */
export type MockJump = {
  items: readonly TranslationKey[];
  active: number | null;
};

/**
 * A tab's sections as a row of chips (`JumpRow`): a tap scrolls to that
 * section. In flow under the tab's title it lights nothing; pinned, the
 * section being read is lit as the row's badge, "Section: <name>", its
 * chevron saying a tap lists every section (the app's `JumpSheet`), and glided into
 * view, as the app's `ScrollRow` keeps it. Its ends fade only while they hide
 * a chip (`MockScrollRow`).
 */
export const JumpRow = ({
  items,
  active = null,
  instant,
}: {
  items: readonly TranslationKey[];
  active?: number | null;
  instant: boolean;
}) => {
  const t = useT();
  return (
    <MockScrollRow focus={active} instant={instant} className="px-3.5 py-[5px]">
      {items.map((key, i) => (
        <MockChip
          key={key}
          label={t(key)}
          active={i === active}
          chevron={i === active}
          instant={instant}
        />
      ))}
    </MockScrollRow>
  );
};
