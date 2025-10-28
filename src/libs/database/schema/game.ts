import {
  createSelectSchema,
  createUpdateSchema,
  createInsertSchema,
} from "drizzle-zod";
import type { z } from "zod";
import { sql } from "drizzle-orm"; // Import sql
import {
  pgTable,
  text,
  boolean,
  integer,
  real,
  jsonb,
  unique,
  index,
} from "drizzle-orm/pg-core";
import { gameCategoriesEnum, gameStatusEnum, sessionStatusEnum } from "./enums";
import { userTable } from "./user";
import { customTimestamp } from "./custom";

export const operatorTable = pgTable("operators", {
  id: text("id").primaryKey().notNull(),
  createdAt: customTimestamp("created_at", { precision: 3 }) // Updated
    .default(sql`now()`) // Updated
    .notNull(),
  updatedAt: customTimestamp("updated_at", { precision: 3 }) // Updated
    .default(sql`now()`) // Updated
    .notNull(),
  updatedBy: text("updated_by").default("system").notNull(),
  version: integer("version").default(1).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  name: text("name").notNull(),
});
export const operatorsNameUnique = unique("operators_name_unique").on(
  operatorTable.name
);

export const OperatorSelectSchema = createSelectSchema(operatorTable);
export const OperatorInsertSchema = createInsertSchema(operatorTable);
export const OperatorUpdateSchema = createUpdateSchema(operatorTable);
export type Operator = z.infer<typeof OperatorSelectSchema>;

export const gameTable = pgTable("games", {
  id: text("id").primaryKey().notNull(),
  createdAt: customTimestamp("created_at", { precision: 3 }) // Updated
    .default(sql`now()`) // Updated
    .notNull(),
  updatedAt: customTimestamp("updated_at", { precision: 3 }) // Updated
    .default(sql`now()`) // Updated
    .notNull(),
  version: integer("version").default(1).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  name: text("name").notNull(),
  title: text("title"),
  description: text("description"),
  category: gameCategoriesEnum("category").default("SLOTS").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  bannerUrl: text("banner_url"),
  developer: text("developer"),
  operatorId: text("operator_id").references(() => operatorTable.id),
  targetRtp: real("target_rtp"),
  status: gameStatusEnum("status").default("ACTIVE").notNull(),
  minBet: integer("min_bet").default(100),
  maxBet: integer("max_bet").default(100000),
  isFeatured: boolean("is_featured").default(false),
  jackpotGroup: text("jackpot_group"),
  goldsvetData: jsonb("goldsvet_data"),
});
// export const gamesCategoryIdx = index("games_category_idx").on(
//   gameTable.category
// );
// export const gamesOperatorIdx = index("games_operator_idx").on(
//   gameTable.operatorId
// );
// export const gamesStatusIdx = index("games_status_idx").on(gameTable.status);

export const GameSelectSchema = createSelectSchema(gameTable);
export const GameInsertSchema = createInsertSchema(gameTable);
export const GameUpdateSchema = createUpdateSchema(gameTable);
export type Game = z.infer<typeof GameSelectSchema>;

export const gameSessionTable = pgTable("game_sessions", {
  id: text("id").primaryKey().notNull(),
  createdAt: customTimestamp("created_at", { precision: 3 }) // Updated
    .default(sql`now()`) // Updated
    .notNull(),
  updatedAt: customTimestamp("updated_at", { precision: 3 }) // Updated
    .default(sql`now()`) // Updated
    .notNull(),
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
  expiredTime: customTimestamp("expired_time", { precision: 3 }), // Updated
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
