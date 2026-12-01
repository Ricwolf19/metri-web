"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { ADMIN_NAV_GROUPS, SECTION_PARAMS } from "@/components/admin/nav";
import { SideNav, type SideNavGroup } from "@/components/ui/SideNav";

type Search = Pick<URLSearchParams, "get"> | null;

/** The model with each section's shared params (the analytics date window)
 * riding on its own link and its subsections', so moving between tabs keeps
 * the range. */
const withParams = (search: Search): SideNavGroup[] =>
  ADMIN_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.map((section) => {
      const keys = SECTION_PARAMS[section.id];
      if (!keys || !search || !section.items) return section;
      const query = new URLSearchParams();
      for (const key of keys) {
        const value = search.get(key);
        if (value) query.set(key, value);
      }
      const suffix = query.size > 0 ? `?${query.toString()}` : "";
      return {
        ...section,
        href: `${section.href}${suffix}`,
        items: section.items.map((item) => ({
          ...item,
          href: `${item.href}${suffix}`,
        })),
      };
    }),
  }));

const Links = ({
  search,
  onNavigate,
}: {
  search: Search;
  onNavigate?: () => void;
}) => (
  <SideNav
    groups={withParams(search)}
    layout="vertical"
    ariaLabel="Admin sections"
    onNavigate={onNavigate}
  />
);

const LinksWithParams = ({ onNavigate }: { onNavigate?: () => void }) => (
  <Links search={useSearchParams()} onNavigate={onNavigate} />
);

/**
 * The admin sidebar: `ADMIN_NAV_GROUPS` on the shared `SideNav`, sections
 * with their subsections. Reading the URL's params needs a Suspense of its
 * own; until they're read the same links render without the date window.
 */
export const AdminNav = ({ onNavigate }: { onNavigate?: () => void }) => (
  <Suspense fallback={<Links search={null} onNavigate={onNavigate} />}>
    <LinksWithParams onNavigate={onNavigate} />
  </Suspense>
);
