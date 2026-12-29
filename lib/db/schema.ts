import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const user = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    role: text("role").default("user").notNull(),
    // Denormalized entitlement cache, recomputed from `subscription` on every
    // change so it rides on the Better Auth session (fast client read). The
    // client never writes it (additionalFields `input: false`).
    plan: text("plan").default("free").notNull(),
    // Release announcement emails, on by default. Cleared by the email's
    // unsubscribe link/header or `releaseEmails` on `/api/profile`.
    releaseEmails: boolean("release_emails").default(true).notNull(),
    // Monthly report emails, opt-in because they carry body data: null = never
    // answered (the account pages prompt once), false = declined or
    // unsubscribed, true = on.
    monthlyReportEmails: boolean("monthly_report_emails"),
    // News from Metri (the admin's messages, `lib/messages`), opt-in: null =
    // never answered, false = declined or unsubscribed, true = on.
    newsEmails: boolean("news_emails"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  // The admin list sorts and buckets by sign-up time.
  (t) => [index("user_created_idx").on(t.createdAt)],
);

/**
 * Billing source-of-truth (Stripe-shaped). Today rows are created by the admin
 * "manual" grant; a future Stripe/RevenueCat webhook updates the same shape and
 * recomputes `user.plan`. Feature access is derived via `lib/entitlements.ts`,
 * never by reading `plan` directly.
 */
export const subscription = pgTable("subscription", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  plan: text("plan").default("free").notNull(), // 'free' | 'premium'
  status: text("status").default("active").notNull(), // active|canceled|past_due|trialing|expired
  provider: text("provider").default("manual").notNull(), // 'manual' | 'stripe' | ...
  providerCustomerId: text("provider_customer_id"),
  providerSubscriptionId: text("provider_subscription_id"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false).notNull(),
  grantedBy: text("granted_by"), // admin.id for manual grants (audit)
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  // The admin list joins sessions by user and by shared IP.
  (t) => [
    index("session_user_idx").on(t.userId),
    index("session_ip_idx").on(t.ipAddress),
  ],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userProfile = pgTable("user_profile", {
  id: text("id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  username: text("username").unique(),
  displayName: text("display_name"),
  bio: text("bio"),
  unitsPreference: text("units_preference").default("kg").notNull(),
  bodyWeightKg: real("body_weight_kg"),
  bodyHeightCm: real("body_height_cm"),
  sex: text("sex"),
  // Account-level profile the mobile app restores after a reinstall (free
  // feature — this is who the account is, not premium training sync).
  age: integer("age"),
  bodyFatPct: real("body_fat_pct"),
  activityLevel: text("activity_level"),
  latestBmr: real("latest_bmr"),
  latestTdee: real("latest_tdee"),
  bmrFormula: text("bmr_formula"),
  locale: text("locale"),
  clockFormat: text("clock_format"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const calculationLog = pgTable(
  "calculation_log",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    calculatorType: text("calculator_type").notNull(),
    inputs: jsonb("inputs").notNull(),
    results: jsonb("results").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  // A person's history, newest first, and the admin counts.
  (t) => [index("calculation_log_user_idx").on(t.userId, t.createdAt)],
);

export const favorite = pgTable(
  "favorite",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    itemType: text("item_type").notNull(),
    itemId: text("item_id").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("favorite_user_item_unique").on(t.userId, t.itemType, t.itemId),
  ],
);

/**
 * Generic per-user row mirror for the premium SQLite↔Neon sync (training data,
 * adherence, custom programs/exercises). Each device pushes its changed rows as
 * opaque JSON; the server stores them keyed by (user, table, row) and hands them
 * back to the user's other devices on pull. `updatedAt` is the client content
 * time (Last-Write-Wins); `serverUpdatedAt` is the pull cursor. `deleted` rows
 * are tombstones (data cleared) so removals propagate. Kept opaque on purpose —
 * the mobile client owns the schema; add relational mirrors later only if the
 * web needs to render training natively.
 */
export const syncRow = pgTable(
  "sync_row",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    tableName: text("table_name").notNull(),
    rowId: text("row_id").notNull(),
    data: jsonb("data"),
    deleted: boolean("deleted").default(false).notNull(),
    /** Device that wrote this version (null for legacy rows) — lets the pull
     * exclude a device's own writes (echo suppression). */
    origin: text("origin"),
    /** Client content-modified time — the LWW comparison key. */
    updatedAt: timestamp("updated_at").notNull(),
    /** Server write time — the delta-pull cursor. Always written with
     * `clock_timestamp()`, never this default (`lib/sync/store.ts` says why). */
    serverUpdatedAt: timestamp("server_updated_at").defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.tableName, t.rowId] }),
    index("sync_row_pull_idx").on(t.userId, t.serverUpdatedAt),
  ],
);

/**
 * One row per mobile release, written by `POST /api/releases/notify` from the
 * release's `release.json` on GitHub (never the webhook body). `notifiedAt` is
 * stamped only after every batch went out — a replay then emails nobody;
 * until then `notifyCursor` lets a replay resume where the last one stopped.
 * An OTA release links an earlier release's APK (`apkTag`).
 */
export const appRelease = pgTable("app_release", {
  id: text("id").primaryKey(),
  version: text("version").notNull().unique(),
  tag: text("tag").notNull().unique(),
  runtimeVersion: text("runtime_version").notNull(),
  apkUrl: text("apk_url").notNull(),
  sha256: text("sha256").notNull(),
  sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
  notes: text("notes").notNull().default(""), // release-please markdown, verbatim
  releaseUrl: text("release_url").notNull(),
  // `release.json`'s `kind` ("apk" | "ota") and `apkTag` (the release whose
  // APK `apkUrl` is; null = this one). Rows from before both are APK releases.
  kind: text("kind").notNull().default("apk"),
  apkTag: text("apk_tag"),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
  notifiedAt: timestamp("notified_at", { withTimezone: true }),
  notifyCursor: text("notify_cursor"), // last user id of an accepted batch
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * Knowledge-check attempts (any signed-in account keeps history; visitors
 * keep the last result in the browser, like the app keeps it on the phone). `scores` is
 * the app's shape, `Record<QuizArea, 0..4>`; `asked` is how many questions the
 * adaptive run took (4..16+).
 */
export const quizAttempt = pgTable(
  "quiz_attempt",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    scores: jsonb("scores").notNull(),
    /** Missed cells `{ area, level, variant }[]`, advisory. */
    misses: jsonb("misses"),
    asked: integer("asked").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("quiz_attempt_user_idx").on(t.userId, t.createdAt)],
);

/**
 * An account's roadmap (`lib/roadmap`): the diagnostic answers the plan is
 * derived from, when it started, the steps ticked (`{ stepId: iso }`) and the
 * plans before it. One row per account; visitors keep the same shape in the
 * browser. Every column is parsed by `parseRoadmap` on the way in and out.
 */
export const roadmap = pgTable("roadmap", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  answers: jsonb("answers").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  done: jsonb("done").notNull(),
  history: jsonb("history").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * One row per account per month that was emailed: what makes the monthly job
 * safe to repeat. Vercel Cron can miss or duplicate a run, so the schedule runs
 * on several days and each run skips whoever already has a row.
 */
export const monthlyReport = pgTable(
  "monthly_report",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** The month reported on, `YYYY-MM`. */
    period: text("period").notNull(),
    /** Which edition went out: 'report' | 'tips'. */
    kind: text("kind").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.period] })],
);

/**
 * An email the admin writes to the accounts that want Metri's news
 * (`lib/messages`): its words per language, who gets it and what sets it off.
 * `status` is draft → active (due, or waiting for its day) → sent; a yearly or
 * after-sign-up message stays active until it is stopped.
 */
export const message = pgTable("message", {
  id: text("id").primaryKey(),
  /** `Record<Locale, MessageContent>`. */
  content: jsonb("content").notNull(),
  /** `MessageAudience`. */
  audience: jsonb("audience").notNull(),
  trigger: text("trigger").notNull(), // now | date | yearly | signup
  /** The day it goes out, `YYYY-MM-DD` on the operator's clock. */
  sendOn: text("send_on"),
  /** Days after sign-up. */
  delayDays: integer("delay_days"),
  status: text("status").default("draft").notNull(),
  activatedAt: timestamp("activated_at", { withTimezone: true }),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * One row per account per message per period: what keeps anyone from getting
 * a message twice. Claimed before the send (`sentAt` null) and stamped once
 * Resend accepted its batch; `batch` is that send's idempotency key, so a run
 * that died in between is retried without a second email.
 */
export const messageDelivery = pgTable(
  "message_delivery",
  {
    messageId: text("message_id")
      .notNull()
      .references(() => message.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** "once", or the year of a yearly message. */
    period: text("period").notNull(),
    batch: text("batch").notNull(),
    claimedAt: timestamp("claimed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.messageId, t.userId, t.period] }),
    index("message_delivery_user_idx").on(t.userId),
  ],
);

/**
 * Auth rate-limit counters shared by every serverless instance: Better Auth's
 * `rateLimit` model, field for field, written by `lib/auth/rate-limit.ts`.
 * `key` is `<ip>|<path>`, `lastRequest` epoch milliseconds. Rows older than the
 * longest window are pruned as new windows open.
 */
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});
