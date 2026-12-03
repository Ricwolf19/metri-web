import { defineListConfig } from "listkit/server";

import { listAdminUsers } from "@/app/admin/users/actions";

import { UserRowActions } from "@/components/admin/UserRowActions";
import { JoinedCell, LastSeenCell } from "@/components/admin/users/cells";
import { SignalChips } from "@/components/admin/users/SignalChips";
import {
  ActivitySummary,
  ClientChips,
  MethodPills,
  Tag,
  VerifiedState,
} from "@/components/admin/users/tags";
import { UserCard } from "@/components/admin/users/UserCard";
import { UserIdentity } from "@/components/admin/users/UserIdentity";
import { UsersIcon } from "@/components/icons";
import {
  USER_EXPORT_FIELDS,
  USER_EXPORT_GROUPS,
} from "@/lib/lists/user-export";
import {
  activityItems,
  type AdminUserRow,
  METHOD_LABEL,
  SIGN_IN_METHODS,
  SIGNAL_IDS,
  SIGNAL_NAMES,
} from "@/lib/lists/user-facts";
import { metriListTheme, metriListTones } from "@/lib/lists/theme";

export type { AdminUserRow } from "@/lib/lists/user-facts";

/** Rows an "export all" asks the action for in one go (its `maxExport`). */
const EXPORT_PAGE = 5000;

/**
 * The admin users list: who each account is, how it signs in, when it came
 * and was last seen, its clients, what it has used and the signals worth a
 * second look (hints, never verdicts). Filter ids are the keys
 * `USER_FIELDS` whitelists into SQL (`users-sql.ts`) and sortable fields the
 * keys of `USER_SORT`, so the sidebar and the query share one declaration.
 * Built with the `/server` twin of `defineListConfig` so the page can derive
 * the first query from the URL and the client list can hydrate from it.
 * Below `lg` listkit shows cards (`UserCard`); the table pins who the row is
 * on the left and its controls on the right while the middle scrolls.
 */
export const usersListConfig = defineListConfig<AdminUserRow>({
  id: "admin-users",
  pageSize: 25,
  colorTheme: metriListTheme,
  tones: metriListTones,
  search: true,
  searchPlaceholder: "Search by email, name or IP…",
  getItemKey: (u) => u.id,
  defaultSort: { field: "createdAt", dir: "desc" },
  filtersTitle: "Filter users",
  filters: [
    {
      id: "account",
      title: "Account",
      filters: [
        {
          id: "plan",
          field: "plan",
          label: "Plan",
          type: "select",
          options: [
            { value: "free", label: "Free" },
            { value: "premium", label: "Premium" },
          ],
          quick: true,
          pinned: true,
          pinnedValue: "premium",
        },
        {
          id: "role",
          field: "role",
          label: "Role",
          type: "select",
          options: [
            { value: "user", label: "User" },
            { value: "admin", label: "Admin" },
          ],
        },
        {
          id: "verified",
          field: "emailVerified",
          label: "Email verified",
          type: "boolean",
          quick: true,
        },
        {
          id: "method",
          field: "methods",
          label: "Sign-in method",
          description: "Accounts with any of these linked.",
          type: "multi-select",
          options: SIGN_IN_METHODS.map((m) => ({
            value: m,
            label: METHOD_LABEL[m],
          })),
          quick: true,
        },
        {
          id: "joined",
          field: "createdAt",
          label: "Joined",
          type: "date-range",
          quick: true,
        },
        {
          id: "seen",
          field: "lastSeenAt",
          label: "Last seen",
          type: "date-range",
        },
      ],
    },
    {
      id: "use",
      title: "Use and signals",
      filters: [
        {
          id: "activity",
          field: "activity",
          label: "Has activity",
          description:
            "A profile, a calculation, a quiz, a roadmap, a favorite or synced data.",
          type: "boolean",
          trueLabel: "Yes",
          falseLabel: "No",
          quick: true,
        },
        {
          id: "signals",
          field: "signals",
          label: "Has signals",
          description: "Hints worth a second look, never a verdict.",
          type: "boolean",
          trueLabel: "Yes",
          falseLabel: "No",
          pinned: true,
          pinnedValue: true,
        },
        {
          id: "signal",
          field: "signals.id",
          label: "Signal",
          description: "Accounts raising any of these.",
          type: "multi-select",
          options: SIGNAL_IDS.map((id) => ({
            value: id,
            label: SIGNAL_NAMES[id],
          })),
        },
      ],
    },
  ],
  table: {
    columns: [
      {
        key: "name",
        header: "User",
        sortable: true,
        sticky: "left",
        width: "16rem",
        truncate: false,
        render: (u) => <UserIdentity user={u} />,
        tooltip: (u) => `${u.name} · ${u.email}`,
      },
      {
        key: "methods",
        header: "Sign-in",
        width: "9rem",
        truncate: false,
        render: (u) => <MethodPills methods={u.methods} />,
      },
      {
        key: "emailVerified",
        header: "Email",
        width: "6.5rem",
        render: (u) => <VerifiedState verified={u.emailVerified} />,
      },
      {
        key: "createdAt",
        header: "Joined",
        sortable: true,
        width: "10.5rem",
        truncate: false,
        render: (u) => <JoinedCell user={u} />,
      },
      {
        key: "lastSeenAt",
        header: "Last seen",
        sortable: true,
        width: "9.5rem",
        truncate: false,
        render: (u) => <LastSeenCell user={u} />,
      },
      {
        key: "clients",
        header: "Clients",
        // In the cards and on the user's page; one click away here.
        defaultHidden: true,
        width: "10rem",
        truncate: false,
        render: (u) => <ClientChips clients={u.clients} />,
      },
      {
        key: "activity",
        header: "Activity",
        sortable: true,
        width: "11rem",
        truncate: 2,
        render: (u) => <ActivitySummary activity={u.activity} />,
        tooltip: (u) => activityItems(u.activity).join(" · ") || "None",
      },
      {
        key: "signals",
        header: "Signals",
        sortable: true,
        width: "13rem",
        truncate: false,
        render: (u) => <SignalChips signals={u.signals} />,
      },
      {
        key: "sessions",
        header: "Sessions",
        sortable: true,
        defaultHidden: true,
        width: "7rem",
        align: "right",
        render: (u) => (
          <span className="font-mono text-ink-200">{u.sessions}</span>
        ),
      },
      {
        key: "role",
        header: "Role",
        defaultHidden: true,
        width: "7rem",
        render: (u) =>
          u.role === "admin" ? (
            <Tag>Admin</Tag>
          ) : (
            <span className="text-ink-400">User</span>
          ),
      },
      {
        key: "plan",
        header: "Plan",
        defaultHidden: true,
        width: "7rem",
        render: (u) =>
          u.plan === "premium" ? (
            <Tag tone="brand">Premium</Tag>
          ) : (
            <span className="text-ink-400">Free</span>
          ),
      },
      {
        key: "actions",
        header: "",
        overlay: true,
        width: "10rem",
        render: (u) => <UserRowActions user={u} />,
      },
    ],
  },
  card: (u) => <UserCard user={u} />,
  bareCard: true,
  gridCols: "grid-cols-1 md:grid-cols-2",
  export: {
    fileName: "metri-users",
    fields: USER_EXPORT_FIELDS,
    groups: USER_EXPORT_GROUPS,
    dateFormat: "datetime",
    // "Export all" needs a bulk fetch; an oversized pageSize is the
    // action's export path (capped by its `maxExport`).
    fetchAll: async (q) =>
      (await listAdminUsers({ ...q, page: 1, pageSize: EXPORT_PAGE })).data,
  },
  empty: {
    title: "No users match",
    message: "Loosen the search or clear a filter.",
    icon: <UsersIcon size={36} />,
  },
});
