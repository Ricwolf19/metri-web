"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

import { ADMIN_NAV_GROUPS } from "@/components/admin/nav";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { openCommandPalette } from "@/components/command/CommandPaletteMount";
import { ChevronRightIcon, MenuIcon, ShieldIcon } from "@/components/icons";
import { Logo } from "@/components/layout/Logo";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { findRoute, type SideNavItem } from "@/components/ui/SideNav";

const ITEMS: SideNavItem[] = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

/**
 * Below `lg`, where the sidebar is hidden: a slim sticky bar with the logo
 * and one button naming where you are ("Analytics › Search") that opens the
 * whole sidebar (`AdminSidebar`: sections, search, back to site, the admin)
 * in a left sheet, closed again by any link. Never wider than the screen:
 * the label truncates.
 */
export const AdminMobileNav = () => {
  const pathname = usePathname() ?? "/admin";
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const trigger = useRef<HTMLButtonElement>(null);
  // Search closes the sheet and opens the palette, which hands focus back to
  // the menu button when it closes; the sheet must not take it back first.
  const toPalette = useRef(false);
  const search = () => {
    toPalette.current = true;
    setOpen(false);
    openCommandPalette(trigger.current ?? undefined);
  };
  const { section, sub } = findRoute(pathname, ITEMS);
  const Icon = section?.icon ?? ShieldIcon;
  // A section with a single subsection is named once ("Users", not
  // "People › Users").
  const parent =
    sub && section && (section.items?.length ?? 0) > 1 ? section.label : null;
  const here = (sub ?? section)?.label ?? "Admin";

  return (
    <div className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-ink-600/60 bg-ink-900/80 px-3 backdrop-blur-lg lg:hidden print:hidden">
      <Logo withWordmark={false} className="shrink-0 p-1" />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          ref={trigger}
          aria-label={`Admin menu, on ${parent ? `${parent}, ` : ""}${here}`}
          className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-ink-200 transition-colors hover:bg-ink-800 hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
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
        <SheetContent
          side="left"
          className="w-[85%] max-w-xs px-3 pt-0 pb-4"
          onCloseAutoFocus={(e) => {
            if (!toPalette.current) return;
            toPalette.current = false;
            e.preventDefault();
          }}
        >
          <SheetTitle className="sr-only">Admin menu</SheetTitle>
          <AdminSidebar
            onNavigate={close}
            onSearch={search}
            className="h-full"
          />
        </SheetContent>
      </Sheet>
    </div>
  );
};
