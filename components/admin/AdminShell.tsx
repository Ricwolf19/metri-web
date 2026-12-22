import { cookies } from "next/headers";

import { AdminFrame } from "@/components/admin/AdminFrame";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import {
  ADMIN_PAGE_FRAME,
  parseSidebarPref,
  SIDEBAR_COOKIE,
} from "@/components/admin/shell";
import { CONTENT_ID } from "@/components/layout/skip-targets";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * The admin frame around every /admin page, in place of the public header
 * (the root layout drops it here, `isChromelessPath`). From `lg` up the
 * sidebar is a column the height of the screen on its left edge, sticky,
 * its sections scrolling on their own, and collapses to a 4.5rem icon rail
 * (the toggle in its foot, ⌘B); below it a slim sticky bar opens the same
 * sidebar in a sheet. The rail's state comes from the `admin-sidebar`
 * cookie, read here (the shell renders only behind `requireAdmin`, already
 * per request), so the first paint is already right. The page column is
 * `min-w-0` and `flex-1`, so it takes whatever width the sidebar frees, a
 * wide table or heatmap scrolls inside its card, and it carries
 * `CONTENT_ID`, so the skip link passes the sidebar. One tooltip provider for
 * every ⓘ and the rail's names. `AdminShellSkeleton` mirrors this frame.
 */
export const AdminShell = async ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const pref = parseSidebarPref((await cookies()).get(SIDEBAR_COOKIE)?.value);
  return (
    <TooltipProvider>
      <AdminFrame initial={pref}>
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 self-start overflow-hidden border-r border-ink-600/60 bg-ink-900 px-3 pb-4 transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex lg:flex-col print:hidden rail:w-[4.5rem]">
          <AdminSidebar collapsible className="flex-1" />
        </aside>
        <AdminMobileNav />
        <div
          id={CONTENT_ID}
          tabIndex={-1}
          className="min-w-0 flex-1 focus:outline-none"
        >
          <div className={ADMIN_PAGE_FRAME}>{children}</div>
        </div>
      </AdminFrame>
    </TooltipProvider>
  );
};
