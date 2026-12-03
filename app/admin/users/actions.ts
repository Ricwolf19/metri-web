"use server";

import type { ListQuery, ListResult } from "listkit";
import { executeSqlList } from "listkit/sql";

import { requireAdminActor } from "@/lib/admin/actor";
import { listPool as pool } from "@/lib/lists/pool";
import type { AdminUserRow } from "@/lib/lists/user-facts";
import {
  type RawUserRow,
  toAdminUserRow,
  USER_COLUMNS,
  USER_FIELDS,
  USER_SEARCH,
  USER_SORT,
  USERS_FROM,
} from "@/lib/lists/users-sql";
import { event } from "@/lib/log/logger";

const EMPTY: ListResult<AdminUserRow> = { data: [], total: 0 };

/**
 * One page of users for the admin list: search, quick/advanced filters, sort
 * and pagination all run in SQL, and each user's sessions, sign-in methods,
 * shared IPs, activity and sign-up burst come from LATERAL aggregates in the
 * same statement (`users-sql.ts`). Every column name comes from the
 * whitelists there (filter id → column), never from the client, and a
 * non-admin caller gets an empty page rather than an error.
 */
export const listAdminUsers = async (
  query: ListQuery,
): Promise<ListResult<AdminUserRow>> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return EMPTY;
  try {
    const { data, total } = await executeSqlList<RawUserRow>({
      pool,
      table: USERS_FROM,
      query,
      columns: USER_COLUMNS,
      fields: USER_FIELDS,
      searchColumns: USER_SEARCH,
      sort: USER_SORT,
      fallbackSort: "u.created_at DESC, u.id DESC",
      tiebreak: ", u.id DESC",
      maxPageSize: 100,
      maxExport: 5000,
    });
    return { data: data.map(toAdminUserRow), total };
  } catch (error) {
    event.warn("admin.users-list-failed", { error: String(error) });
    return EMPTY;
  }
};
