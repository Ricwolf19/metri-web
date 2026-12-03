import type { ExportField, ExportFieldGroup } from "listkit";

import { type AdminUserRow, METHOD_LABEL } from "@/lib/lists/user-facts";

/**
 * What the users list's CSV can hold: every fact the list shows, as plain
 * cells (counts as numbers, flags as yes/no, lists joined with "; "), in
 * groups the export dialog lists. Pure, so `user-export.test.ts` runs it
 * through listkit's own CSV writer.
 */

export const USER_EXPORT_GROUPS: ExportFieldGroup[] = [
  { id: "account", label: "Account" },
  { id: "signin", label: "Sign-in" },
  { id: "activity", label: "Activity" },
  { id: "signals", label: "Signals" },
];

type Field = ExportField<AdminUserRow>;

const field = (
  group: string,
  key: string,
  label: string,
  value?: Field["value"],
  defaultSelected = true,
): Field => ({ group, key, label, value, defaultSelected });

export const USER_EXPORT_FIELDS: Field[] = [
  field("account", "id", "Id", undefined, false),
  field("account", "name", "Name"),
  field("account", "email", "Email"),
  field("account", "role", "Role"),
  field("account", "plan", "Plan"),
  field("account", "emailVerified", "Email verified"),
  field("account", "createdAt", "Joined"),
  field("signin", "methods", "Sign-in methods", (u) =>
    u.methods.map((m) => METHOD_LABEL[m]),
  ),
  field("signin", "firstSignInAt", "First sign-in"),
  field("signin", "minutesToSignIn", "Minutes to first sign-in"),
  field("signin", "lastSeenAt", "Last seen"),
  field("signin", "sessions", "Sessions"),
  field("signin", "ips", "IPs"),
  field("signin", "sharedIpAccounts", "Accounts sharing an IP"),
  field("signin", "clients", "Clients", (u) => u.clients.map((c) => c.label)),
  field("activity", "profile", "Profile set", (u) => u.activity.profile),
  field(
    "activity",
    "calculations",
    "Calculations",
    (u) => u.activity.calculations,
  ),
  field("activity", "quizzes", "Quizzes", (u) => u.activity.quizzes),
  field("activity", "roadmap", "Roadmap", (u) => u.activity.roadmap),
  field("activity", "favorites", "Favorites", (u) => u.activity.favorites),
  field("activity", "syncedRows", "Synced rows", (u) => u.activity.syncedRows),
  field("signals", "signals", "Signals", (u) => u.signals.map((s) => s.label)),
  field(
    "signals",
    "signalIds",
    "Signal ids",
    (u) => u.signals.map((s) => s.id),
    false,
  ),
];
