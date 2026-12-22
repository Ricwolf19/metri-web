"use client";

import Link from "next/link";

import { useAdminRail } from "@/components/admin/AdminFrame";
import { AdminNav } from "@/components/admin/AdminNav";
import { searchTrigger } from "@/components/command/trigger";
import {
  ArrowLeftIcon,
  SearchIcon,
  SidebarCollapseIcon,
  SidebarExpandIcon,
} from "@/components/icons";
import { Logo } from "@/components/layout/Logo";
import { UserMenu } from "@/components/layout/UserMenu";
import { ScrollHint } from "@/components/ui/ScrollHint";
import { RailTooltip } from "@/components/ui/SideNav";
import { ShortcutKeys } from "@/components/ui/ShortcutKeys";
import { cn } from "@/lib/utils";

// In the icon rail (`rail:`, desktop only) a row keeps its icon where it
// was, centred in the 4.5rem column, and its words go to screen readers.
const rowClass =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-ink-300 transition-colors hover:bg-ink-800 hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none rail:pl-[15px]";
const rowLabel = "flex-1 truncate rail:sr-only";

/** The foot's first row on the desktop sidebar: collapse to the icon rail
 * and back (⌘B / Ctrl+B anywhere outside a field, `AdminFrame`). */
const RailToggle = () => {
  const { rail, toggle } = useAdminRail();
  const Icon = rail ? SidebarExpandIcon : SidebarCollapseIcon;
  const label = rail ? "Expand sidebar" : "Collapse sidebar";
  return (
    <RailTooltip
      show={rail}
      label={
        <>
          {label}
          <ShortcutKeys keys={["mod", "B"]} />
        </>
      }
    >
      <button
        type="button"
        onClick={toggle}
        aria-expanded={!rail}
        aria-controls="admin-sidebar"
        aria-keyshortcuts="Meta+B Control+B"
        className={rowClass}
      >
        <Icon size={18} className="shrink-0 text-ink-400" />
        <span className={rowLabel}>{label}</span>
        <ShortcutKeys keys={["mod", "B"]} className="rail:hidden" />
      </button>
    </RailTooltip>
  );
};

/** The Admin badge, a link home to the overview. */
export const AdminBadge = ({ onNavigate }: { onNavigate?: () => void }) => (
  <Link
    href="/admin"
    onClick={onNavigate}
    className="rounded-md border border-brand/30 bg-brand/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-brand uppercase transition-colors hover:bg-brand/20 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
  >
    Admin
  </Link>
);

/**
 * What the admin's sidebar holds, the same from `lg` up (a full-height
 * column) and in the phone's sheet: the logo and the Admin badge, the
 * sections (`AdminNav`, scrolling on their own when they outgrow the
 * screen), then the ⌘K palette, the way back to the site and the signed-in
 * admin (`UserMenu`, so signing out lives in one place). `onNavigate` closes
 * the sheet on any link; `onSearch`, when given, opens the palette in the
 * search button's place (the sheet closes first, so focus can't return to a
 * button that is gone).
 *
 * `collapsible` marks the desktop copy: it gains the rail toggle, and in the
 * rail (the `rail:` variant, `AdminFrame`) it keeps only icons, each named
 * in a tooltip; the logo keeps its mark, the badge steps aside (Overview is
 * the first icon). The sheet's copy sits in a portal, outside `data-rail`,
 * so it is always the full sidebar.
 */
export const AdminSidebar = ({
  onNavigate,
  onSearch,
  collapsible = false,
  className,
}: {
  onNavigate?: () => void;
  onSearch?: () => void;
  collapsible?: boolean;
  className?: string;
}) => {
  const { rail: inRail } = useAdminRail();
  const rail = collapsible && inRail;
  return (
    <div
      id={collapsible ? "admin-sidebar" : undefined}
      className={cn("flex min-h-0 flex-col", className)}
    >
      <div className="flex h-16 shrink-0 items-center gap-2 px-3 rail:px-[10px]">
        <div className="inline-flex" onClickCapture={onNavigate}>
          <Logo className="rail:[&>span]:hidden" />
        </div>
        <span className="contents rail:hidden">
          <AdminBadge onNavigate={onNavigate} />
        </span>
      </div>

      <ScrollHint axis="y" className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-1">
          <AdminNav onNavigate={onNavigate} collapsible={collapsible} />
        </div>
      </ScrollHint>

      <div className="mt-3 shrink-0 space-y-1 border-t border-ink-700 pt-3">
        {collapsible ? <RailToggle /> : null}
        <RailTooltip
          show={rail}
          label={
            <>
              Search
              <ShortcutKeys keys={["mod", "K"]} />
            </>
          }
        >
          <button
            {...searchTrigger}
            onClick={onSearch ?? searchTrigger.onClick}
            className={rowClass}
          >
            <SearchIcon size={18} className="shrink-0 text-ink-400" />
            <span className={rowLabel}>Search</span>
            <ShortcutKeys keys={["mod", "K"]} className="rail:hidden" />
          </button>
        </RailTooltip>
        <RailTooltip show={rail} label="Back to site">
          <Link href="/" onClick={onNavigate} className={rowClass}>
            <ArrowLeftIcon size={18} className="shrink-0 text-ink-400" />
            <span className={rowLabel}>Back to site</span>
          </Link>
        </RailTooltip>
        <UserMenu
          variant="row"
          className="rail:pl-1.5 rail:[&>span:last-child]:sr-only"
        />
      </div>
    </div>
  );
};
