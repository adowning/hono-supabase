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
  index,
  uniqueIndex,
  unique,
} from "drizzle-orm/pg-core";
import { userTable } from "./user";

export const affiliatePayoutTable = pgTable(
  "affiliate_payouts",
  {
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
    affiliateId: text("affiliate_id")
      .notNull()
      .references(() => userTable.id),
    weekStart: timestamp("week_start", {
      precision: 3,
      mode: "string",
    }).notNull(),
    weekEnd: timestamp("week_end", { precision: 3, mode: "string" }).notNull(),
    totalGgr: integer("total_ggr").notNull(),
    commissionRate: real("commission_rate").notNull(),
    commissionAmount: integer("commission_amount").notNull(),
    status: text("status").default("PENDING"),
    transactionId: text("transaction_id"),
    paidAt: timestamp("paid_at", { precision: 3, mode: "string" }),
  },
  (table) => [
    index("affiliate_payouts_week_idx").on(table.affiliateId, table.weekStart),
    index("affiliate_payouts_status_idx").on(table.status),
  ]
);
export const AffiliatePayoutSelectSchema =
  createSelectSchema(affiliatePayoutTable);
export const AffiliatePayoutInsertSchema =
  createInsertSchema(affiliatePayoutTable);
export const AffiliatePayoutUpdateSchema =
  createUpdateSchema(affiliatePayoutTable);
export type AffiliatePayout = z.infer<typeof AffiliatePayoutSelectSchema>;

export const commissionTable = pgTable(
  "commissions",
  {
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
    level: integer("level").notNull(),
    name: text("name").notNull(),
    rate: real("rate").notNull(),
  },
  (table) => [
    uniqueIndex("commissions_level_idx").on(table.level),
    unique("commissions_level_unique").on(table.level),
  ]
);

export const CommissionSelectSchema = createSelectSchema(commissionTable);
export const CommissionInsertSchema = createInsertSchema(commissionTable);
export const CommissionUpdateSchema = createUpdateSchema(commissionTable);
export type Commission = z.infer<typeof CommissionSelectSchema>;
