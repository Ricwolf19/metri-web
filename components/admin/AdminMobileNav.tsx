"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

import { AdminNav } from "@/components/admin/AdminNav";
import { ADMIN_NAV_GROUPS } from "@/components/admin/nav";
import { ChevronRightIcon, MenuIcon, ShieldIcon } from "@/components/icons";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { findRoute, type SideNavItem } from "@/components/ui/SideNav";

const ITEMS: SideNavItem[] = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

/**
 * Below `lg`, where the sidebar is hidden: one full-width button naming
 * where you are ("Analytics › Search") that opens the same sidebar in a left
 * sheet, closed again by any link. Never wider than the screen: the label
 * truncates.
 */
export const AdminMobileNav = () => {
  const pathname = usePathname() ?? "/admin";
  const [open, setOpen] = useState(false);
  const { section, sub } = findRoute(pathname, ITEMS);
  const Icon = section?.icon ?? ShieldIcon;
  // A section with a single subsection is named once ("Users", not
  // "People › Users").
  const parent =
    sub && section && (section.items?.length ?? 0) > 1 ? section.label : null;
  const here = (sub ?? section)?.label ?? "Admin";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={`Admin menu, on ${parent ? `${parent}, ` : ""}${here}`}
        className="mb-6 flex w-full items-center gap-3 rounded-card border border-ink-600 bg-ink-800 px-4 py-3 text-left text-sm text-ink-200 transition-colors hover:border-ink-500/50 hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none lg:hidden"
      >
        <Icon size={18} className="shrink-0 text-brand" />
        <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium">
          {parent ? (
            <>
              <span className="shrink-0 text-ink-400">{parent}</span>
              <ChevronRightIcon
                aria-hidden
                size={14}
                className="shrink-0 text-ink-500"
              />
            </>
          ) : null}
          <span className="truncate">{here}</span>
        </span>
        <MenuIcon size={18} className="shrink-0 text-ink-400" />
      </SheetTrigger>
      <SheetContent side="left" className="w-[85%] max-w-sm overflow-y-auto">
        <SheetTitle className="mb-6 flex items-center gap-2 text-base font-bold text-ink-50">
          <ShieldIcon size={18} className="text-brand" />
          Admin
        </SheetTitle>
        <AdminNav onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
};
