import { AdminMobileNav } from "@/components/admin/AdminMobileNav";
import { AdminNav } from "@/components/admin/AdminNav";
import { StickyColumn } from "@/components/shared/StickyColumn";
import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * The admin frame around every /admin page: the sidebar in a sticky column
 * from `lg` up, a menu button above the page below it. The page column is
 * `min-w-0`, so a wide table or heatmap scrolls inside its card instead of
 * pushing the page past a phone's edge. One tooltip provider for every ⓘ.
 * `AdminShellSkeleton` mirrors this grid.
 */
export const AdminShell = ({ children }: { children: React.ReactNode }) => (
  <TooltipProvider>
    <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
      <aside className="hidden lg:block">
        <StickyColumn>
          <AdminNav />
        </StickyColumn>
      </aside>
      <div className="min-w-0">
        <AdminMobileNav />
        {children}
      </div>
    </div>
  </TooltipProvider>
);
