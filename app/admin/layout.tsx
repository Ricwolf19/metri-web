import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { AdminShellSkeleton } from "@/components/skeletons/AdminSkeleton";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const FRAME = "mx-auto w-full max-w-6xl px-6 py-8 lg:py-10";

/**
 * Admin gate for the shell: requireAdmin() before the sidebar renders. It is
 * not the only gate: a client navigation between admin pages fetches just the
 * page segment, so this layout doesn't run for it, and every page checks
 * requireAdmin() again where it reads data (held by `admin-gate.test.ts`).
 * It frames children in the admin shell: the sidebar (`components/admin/nav.ts`)
 * beside the page. The site header stays the public one, lean (no locale
 * switch: the admin is English only).
 *
 * Split from `AdminLayout` so the session read (which touches `headers()`) sits
 * inside a Suspense boundary; a layout awaiting runtime data would otherwise
 * block every route below it from prerendering under Cache Components. The
 * shell renders only once the gate passes, so the admin's map never reaches
 * someone who isn't an admin; until then its place is grey.
 */
const AdminGate = async ({ children }: { children: React.ReactNode }) => {
  await requireAdmin();
  return <AdminShell>{children}</AdminShell>;
};

const AdminLayout = ({ children }: { children: React.ReactNode }) => (
  <div className={FRAME}>
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  </div>
);

export default AdminLayout;
