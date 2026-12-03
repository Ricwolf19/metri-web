import Link from "next/link";

import { ArrowLeftIcon } from "@/components/icons";

/** Back to the list, above a user's page header (and its loader's). */
export const BackToUsers = () => (
  <Link
    href="/admin/users"
    className="mb-4 inline-flex items-center gap-1.5 rounded-sm font-mono text-xs tracking-wide text-ink-400 uppercase transition-colors hover:text-ink-100 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
  >
    <ArrowLeftIcon size={14} aria-hidden />
    All users
  </Link>
);
