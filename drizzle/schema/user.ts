import { sql } from "drizzle-orm";
import {
  createSelectSchema,
  createUpdateSchema,
  createInsertSchema,
} from "drizzle-zod";
import type { z } from "zod";
import { pgCuid2 } from "drizzle-cuid2";
import {
  pgTable,
  text,
  boolean,
  timestamp,
  integer,
} from "drizzle-orm/pg-core";
import { sessionStatusEnum } from "./enums";

export const userTable = pgTable("user", {
  id: pgCuid2("id").defaultRandom().primaryKey().notNull(),
  username: text("username").notNull(),
  avatarUrl: text("avatar_url")
    .notNull()
    .default(
      "https://crqbazcsrncvbnapuxcp.supabase.co/storage/v1/object/public/avatars/avatar-6.webp"
    ),
  role: text("role"),
  banned: boolean("banned"),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires", { precision: 3, mode: "string" }),
  phone: text("phone"),
  createdAt: timestamp("created_at", { mode: "string" })
    .notNull()
    .default(sql`now()`),
  updatedAt: timestamp("updated_at", { mode: "string" })
    .notNull()
    .default(sql`now()`),
});

export const UserSelectSchema = createSelectSchema(userTable);
export const UserInsertSchema = createInsertSchema(userTable);
export const UserUpdateSchema = createUpdateSchema(userTable);
export type User = z.infer<typeof UserSelectSchema>;
export type UserInsert = typeof userTable.$inferInsert;
export type UserSelect = typeof userTable.$inferSelect & User;

export const sessionTable = pgTable("session", {
  id: text("id").primaryKey().notNull(),
  expiresAt: timestamp("expires_at", {
    precision: 3,
    mode: "string",
  }).notNull(),
  token: text("token").notNull(),
  createdAt: timestamp("created_at", {
    precision: 3,
    mode: "string",
  }).notNull(),
  updatedAt: timestamp("updated_at", {
    precision: 3,
    mode: "string",
  }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => userTable.id),
  activeOrganizationId: text("active_organization_id"),
  impersonatedBy: text("impersonated_by"),
});

export const SessionSelectSchema = createSelectSchema(sessionTable);
export const SessionInsertSchema = createInsertSchema(sessionTable);
export const SessionUpdateSchema = createUpdateSchema(sessionTable);
export type Session = z.infer<typeof SessionSelectSchema>;
export type SessionInsert = typeof sessionTable.$inferInsert;
export type SessionSelect = typeof sessionTable.$inferSelect & Session;

export const userBalanceTable = pgTable("user_balances", {
  userId: text("user_id")
    .primaryKey()
    .notNull()
    .references(() => userTable.id),
  realBalance: integer("real_balance").default(0).notNull(),
  bonusBalance: integer("bonus_balance").default(0).notNull(),
  freeSpinsRemaining: integer("free_spins_remaining").default(0).notNull(),
  depositWrRemaining: integer("deposit_wr_remaining").default(0).notNull(),
  bonusWrRemaining: integer("bonus_wr_remaining").default(0).notNull(),
  totalDeposited: integer("total_deposited").default(0).notNull(),
  totalWithdrawn: integer("total_withdrawn").default(0).notNull(),
  totalWagered: integer("total_wagered").default(0).notNull(),
  totalWon: integer("total_won").default(0).notNull(),
  totalBonusGranted: integer("total_bonus_granted").default(0).notNull(),
  totalFreeSpinWins: integer("total_free_spin_wins").default(0).notNull(),
  createdAt: timestamp("created_at", { mode: "string" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "string" }).defaultNow().notNull(),
});

export const UserBalanceSelectSchema = createSelectSchema(userBalanceTable);
export const UserBalanceInsertSchema = createInsertSchema(userBalanceTable);
export const UserBalanceUpdateSchema = createUpdateSchema(userBalanceTable);
export type UserBalance = z.infer<typeof UserBalanceSelectSchema>;
export type UserBalanceInsert = typeof userBalanceTable.$inferInsert;
export type UserBalanceSelect = typeof userBalanceTable.$inferSelect &
  UserBalance;
