/**
 * Purge bot-created users from the Neon DB.
 *
 *   # Dry-run (default) — lists candidates, deletes NOTHING:
 *   DATABASE_URL='<url>' bun run bots:preview
 *
 *   # Real delete:
 *   DATABASE_URL='<url>' bun run bots:purge
 *
 * A candidate is an email sign-up nobody ever opened (`unconfirmedUser` and
 * `neverUsed` in `lib/auth/unverified.ts`, the monthly purge's own
 * criteria: role 'user', address unconfirmed, no Google/GitHub, no session,
 * no data of any kind), created in the last 30 days, that also looks like a
 * bot (any one):
 *   1. nanoid-style name (no spaces, >= 12 chars, internal lower→UPPER transition or 3+ capital run)
 *   2. dot-separated email like a.b.c.d@gmail.com
 *   3. known throwaway / generator domain
 *
 * The monthly cron (`/api/cron/purge-unverified`) deletes every such account
 * once it is a week old; this script is for clearing a bot wave sooner.
 *
 * Cascade: the schema's `onDelete: "cascade"` takes each deleted user's
 * password `account` row with it. Their uploaded photos go from the B2 bucket
 * too when the `B2_*` variables are set (`.env`), best-effort: an account
 * never signed in can't have one, but a deletion always takes the photo.
 */
import { neon } from "@neondatabase/serverless";
import { and, desc, gt, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";

import { neverUsed, unconfirmedUser } from "@/lib/auth/unverified";
import { user } from "@/lib/db/schema";
import { avatarPublicBase, removeAvatars } from "@/lib/storage/avatar";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error(
    "✗ DATABASE_URL is not set.\n  Inject it inline, e.g.:\n  DATABASE_URL='<prod url>' bun run bots:preview",
  );
  process.exit(1);
}

const run = process.argv.includes("--run") || process.argv.includes("--commit");
const db = drizzle(neon(url));

const LOOKS_LIKE_A_BOT = sql.raw(`(
  -- nanoid-style display name: no spaces, long enough, and carrying a shape real names don't — internal lower→UPPER transition ("zatRxFGH…") or 3+ capitals ("SNBTQN…"). Catches the 16–17-char ids the old length>=18 rule missed; "test", "admin-metri" and "Alejandro Aguirre" stay safe (short / has a space).
  (
    "user"."name" !~ '\\s'
    AND length("user"."name") >= 12
    AND ("user"."name" ~ '[a-z][A-Z]' OR "user"."name" ~ '[A-Z]{3,}')
  )
  -- dot-separated letter clusters like a.b.c.d@gmail.com
  OR "user"."email" ~ '^([a-z0-9]\\.){2,}[a-z0-9]+@'
  -- known throwaway / generator domains
  OR "user"."email" ~* '@(mailinator|guerrillamail|10minutemail|trashmail|throwaway|tempmail|fakeinbox|yopmail|dispostable|korper\\.)'
)`);

// Shared by preview + delete — single source of truth for the bot heuristic.
const WHERE = and(
  unconfirmedUser,
  neverUsed,
  gt(user.createdAt, sql`now() - interval '30 days'`),
  LOOKS_LIKE_A_BOT,
);

const main = async () => {
  // Always preview first, in both modes.
  const rows = await db
    .select({ name: user.name, email: user.email, createdAt: user.createdAt })
    .from(user)
    .where(WHERE)
    .orderBy(desc(user.createdAt));

  console.log(`\n${rows.length} bot candidate(s) matched:\n`);
  if (rows.length) {
    console.table(
      rows.map((r) => ({
        name: r.name,
        email: r.email,
        created: r.createdAt.toISOString().slice(0, 10),
      })),
    );
  }

  if (!run) {
    console.log(
      "\nDRY RUN — nothing deleted. Re-run with `bun run bots:purge` (or --run) to delete.\n",
    );
    return;
  }

  if (!rows.length) {
    console.log("\nNothing to delete.\n");
    return;
  }

  const deleted = await db.delete(user).where(WHERE).returning({ id: user.id });
  console.log(
    `\n✓ Deleted ${deleted.length} user(s) (cascade cleaned their related rows).\n`,
  );

  if (!avatarPublicBase()) {
    console.log("B2_* unset: no uploaded photos to remove.\n");
    return;
  }
  const { failed } = await removeAvatars(deleted.map((row) => row.id));
  console.log(
    failed
      ? `✗ ${failed} photo(s) could not be removed from the bucket (logged above).\n`
      : "✓ Removed their uploaded photos, if any.\n",
  );
};

main().catch((err) => {
  console.error("✗ purge failed:", err);
  process.exit(1);
});
