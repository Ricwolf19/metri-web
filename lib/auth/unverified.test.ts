import { getTableName, is } from "drizzle-orm";
import { getTableConfig, PgTable } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";

import * as schema from "@/lib/db/schema";

import { OWNED_DATA, unverifiedCutoff } from "./unverified";

describe("OWNED_DATA", () => {
  it("names every table keyed to a user, so the purge never takes someone's data", () => {
    const keyed = (Object.values(schema) as unknown[])
      .filter((table): table is PgTable => is(table, PgTable))
      .flatMap((table) =>
        getTableConfig(table)
          .foreignKeys.filter(
            (fk) => getTableName(fk.reference().foreignTable) === "user",
          )
          .map(
            (fk) => `${getTableName(table)}.${fk.reference().columns[0].name}`,
          ),
      )
      .filter(
        (key) => !key.startsWith("account.") && !key.startsWith("session."),
      )
      .sort();
    const covered = OWNED_DATA.map(
      (column) => `${getTableName(column.table)}.${column.name}`,
    ).sort();
    expect(covered).toEqual(keyed);
  });
});

describe("unverifiedCutoff", () => {
  it("is a week before now", () => {
    expect(
      unverifiedCutoff(new Date("2026-12-01T04:00:00Z")).toISOString(),
    ).toBe("2026-11-24T04:00:00.000Z");
  });
});
