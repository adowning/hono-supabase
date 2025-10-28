import {
  createSelectSchema,
  createUpdateSchema,
  createInsertSchema,
} from "drizzle-zod";
import type { z } from "zod";
import {
  pgTable,
  text,
  boolean,
  timestamp,
  integer,
  real,
  uniqueIndex,
  index,
  unique,
} from "drizzle-orm/pg-core";
import { bonusStatusEnum } from "./enums";
import { userTable } from "./user";

export const bonusTable = pgTable("bonuses", {
  id: text("id").primaryKey().notNull(),
  createdAt: timestamp("created_at", { precision: 3, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { precision: 3, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedBy: text("updated_by").default("system").notNull(),
  version: integer("version").default(1).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  name: text("name").notNull().unique(),
  type: text("type").notNull(),
  description: text("description"),
  amount: integer("amount"),
  percentage: real("percentage"),
  maxAmount: integer("max_amount"),
  wageringMultiplier: real("wagering_multiplier").notNull(),
  expiryDays: integer("expiry_days"),
  maxBet: integer("max_bet"),
  allowedGameTypes: text("allowed_game_types").array(),
  excludedGameIds: text("excluded_game_ids").array(),
  slot: boolean("slot").default(true),
  casino: boolean("casino").default(true),
  contributionPercentage: real("contribution_percentage").default(100),
  vipPointsMultiplier: real("vip_points_multiplier").default(1),
});

export const BonusSelectSchema = createSelectSchema(bonusTable);
export const BonusInsertSchema = createInsertSchema(bonusTable);
export const BonusUpdateSchema = createUpdateSchema(bonusTable);
export type Bonus = z.infer<typeof BonusSelectSchema>;

export const userBonusTable = pgTable("user_bonuses", {
  id: text("id").primaryKey().notNull(),
  createdAt: timestamp("created_at", { precision: 3, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { precision: 3, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedBy: text("updated_by").default("system").notNull(),
  version: integer("version").default(1).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => userTable.id, { onDelete: "cascade" }),
  bonusId: text("bonus_id")
    .notNull()
    .references(() => bonusTable.id),
  status: bonusStatusEnum("status").default("ACTIVE").notNull(),
  awardedAmount: integer("awarded_amount").notNull(),
  wageringRequired: integer("wagering_required").notNull(),
  wageringProgress: integer("wagering_progress").default(0).notNull(),
  expiresAt: timestamp("expires_at", { precision: 3, mode: "string" }),
  activatedAt: timestamp("activated_at", { precision: 3, mode: "string" }),
  completedAt: timestamp("completed_at", { precision: 3, mode: "string" }),
});
export const userBonusesUserBonusIdx = index("user_bonus_user_bonus_idx").on(
  userBonusTable.bonusId,
  userBonusTable.userId
);
export const userBonusesStatusIdx = index("user_bonuses_status_idx").on(
  userBonusTable.status
);
export const userBonusesExpiresIdx = index("user_bonuses_expires_idx").on(
  userBonusTable.expiresAt
);

export const UserBonusSelectSchema = createSelectSchema(userBonusTable);
export const UserBonusInsertSchema = createInsertSchema(userBonusTable);
export const UserBonusUpdateSchema = createUpdateSchema(userBonusTable);
export type UserBonus = z.infer<typeof UserBonusSelectSchema>;
