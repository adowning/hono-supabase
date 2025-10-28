import { timestampColumns } from "./custom-types";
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
  index,
} from "drizzle-orm/pg-core";
import { sessionStatusEnum } from "./enums";
import { gameTable } from "./game";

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
  banExpires: timestampColumns.createdAt,
  phone: text("phone"),
  createdAt: timestampColumns.createdAt,
  updatedAt: timestampColumns.updatedAt,
});

export const UserSelectSchema = createSelectSchema(userTable);
export const UserInsertSchema = createInsertSchema(userTable);
export const UserUpdateSchema = createUpdateSchema(userTable);
export type User = z.infer<typeof UserSelectSchema>;
export type UserInsert = typeof userTable.$inferInsert;
export type UserSelect = typeof userTable.$inferSelect & User;

export const sessionTable = pgTable("session", {
  id: text("id").primaryKey().notNull(),
  expiresAt: timestampColumns.createdAt,
  token: text("token").notNull(),
  createdAt: timestampColumns.createdAt,
  updatedAt: timestampColumns.updatedAt,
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
  createdAt: timestampColumns.createdAt,
  updatedAt: timestampColumns.updatedAt,
});

export const UserBalanceSelectSchema = createSelectSchema(userBalanceTable);
export const UserBalanceInsertSchema = createInsertSchema(userBalanceTable);
export const UserBalanceUpdateSchema = createUpdateSchema(userBalanceTable);
export type UserBalance = z.infer<typeof UserBalanceSelectSchema>;
export type UserBalanceInsert = typeof userBalanceTable.$inferInsert;
export type UserBalanceSelect = typeof userBalanceTable.$inferSelect &
  UserBalance;

export const gameSessionTable = pgTable("game_sessions", {
  id: text("id").primaryKey().notNull(),
  createdAt: timestampColumns.createdAt,
  updatedAt: timestampColumns.updatedAt,
  version: integer("version").default(1).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  authSessionId: text("auth_session_id"), // Will relate to sessionTable
  userId: text("user_id")
    .notNull()
    .references(() => userTable.id),
  gameId: text("game_id").references(() => gameTable.id),
  gameName: text("game_name"),
  status: sessionStatusEnum("status").default("ACTIVE").notNull(),
  totalWagered: integer("total_wagered").default(0),
  totalWon: integer("total_won").default(0),
  startingBalance: integer("starting_balance"),
  endingBalance: integer("ending_balance"),
  duration: integer("duration").default(0),
  expiredAt: timestampColumns.updatedAt,
});

// export const gameSessionsUserIdx = index("game_sessions_user_idx").on(
//   gameSessionTable.userId
// );
// export const gameSessionsStatusIdx = index("game_sessions_status_idx").on(
//   gameSessionTable.status
// );
// export const gameSessionsAuthSessionIdx = index(
//   "game_sessions_auth_session_idx"
// ).on(gameSessionTable.authSessionId);

export const GameSessionSelectSchema = createSelectSchema(gameSessionTable);
export const GameSessionInsertSchema = createInsertSchema(gameSessionTable);
export const GameSessionUpdateSchema = createUpdateSchema(gameSessionTable);
export type GameSession = z.infer<typeof GameSessionSelectSchema>;
