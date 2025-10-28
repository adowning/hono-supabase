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
  jsonb,
  unique,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { transactionStatusEnum, transactionTypeEnum } from "./enums";
import { userTable } from "./user";
import { gameTable, operatorTable } from "./game";

export const transactionLogTable = pgTable("transactions", {
  id: text("id").primaryKey().notNull(),
  createdAt: timestamp("created_at", { precision: 3, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { precision: 3, mode: "string" })
    .defaultNow()
    .notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => userTable.id),
  relatedId: text("related_id"),
  sessionId: text("session_id"),
  tnxId: text("tnx_id"),
  type: transactionTypeEnum("type").notNull(),
  typeDescription: text("type_description"),
  status: transactionStatusEnum("status").default("COMPLETED").notNull(),
  wagerAmount: integer("wager_amount"),
  realBalanceBefore: integer("real_balance_before").notNull(),
  realBalanceAfter: integer("real_balance_after").notNull(),
  bonusBalanceBefore: integer("bonus_balance_before").notNull(),
  bonusBalanceAfter: integer("bonus_balance_after").notNull(),
  gameId: text("game_id").references(() => gameTable.id),
  gameName: text("game_name"),
  provider: text("provider"),
  category: text("category"),
  operatorId: text("operator_id").references(() => operatorTable.id),
  ggrContribution: integer("ggr_contribution"),
  jackpotContribution: integer("jackpot_contribution"),
  vipPointsAdded: integer("vip_points_added"),
  processingTime: integer("processing_time"),
  metadata: jsonb("metadata"),
  affiliateId: text("affiliate_id"),
  path: text("path").array().default([]),
  updatedBy: text("updated_by").default("system").notNull(),
  version: integer("version").default(1).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});
export const transactionsUserIdx = index("transactions_user_idx").on(transactionLogTable.userId);
export const transactionsTypeIdx = index("transactions_type_idx").on(transactionLogTable.type);
export const transactionsStatusIdx = index("transactions_status_idx").on(transactionLogTable.status);
export const transactionsGameIdx = index("transactions_game_idx").on(transactionLogTable.gameId);
export const transactionsTnxIdUnique = unique("transactions_tnx_id_unique").on(
  transactionLogTable.tnxId
);

export const TransactionLogSelectSchema =
  createSelectSchema(transactionLogTable);
export const TransactionLogInsertSchema =
  createInsertSchema(transactionLogTable);
export const TransactionLogUpdateSchema =
  createUpdateSchema(transactionLogTable);
export type TransactionLog = z.infer<typeof TransactionLogSelectSchema>;

export const depositTable = pgTable("deposits", {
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
    .references(() => userTable.id),
  transactionId: text("transaction_id"), // Will relate to transactionLogTable
  amount: integer("amount").notNull(),
  status: transactionStatusEnum("status").default("PENDING").notNull(),
  paymentMethod: text("payment_method"),
  referenceId: text("reference_id"),
  note: text("note"),
  metadata: jsonb("metadata"),
  bonusAmount: integer("bonus_amount").notNull(),
});
export const depositsUserIdx = index("deposits_user_idx").on(depositTable.userId);
export const depositsStatusIdx = index("deposits_status_idx").on(depositTable.status);
export const depositsRefIdx = index("deposits_ref_idx").on(depositTable.referenceId);
export const depositsTxIdx = uniqueIndex("deposits_tx_idx").on(depositTable.transactionId);

export const DepositSelectSchema = createSelectSchema(depositTable);
export const DepositInsertSchema = createInsertSchema(depositTable);
export const DepositUpdateSchema = createUpdateSchema(depositTable);
export type Deposit = z.infer<typeof DepositSelectSchema>;

export const withdrawalTable = pgTable("withdrawals", {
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
    .references(() => userTable.id),
  transactionId: text("transaction_id"), // Will relate to transactionLogTable
  amount: integer("amount").notNull(),
  status: transactionStatusEnum("status").default("PENDING").notNull(),
  payoutMethod: text("payout_method"),
  note: text("note"),
  metadata: jsonb("metadata"),
});
export const withdrawalsUserIdx = index("withdrawals_user_idx").on(withdrawalTable.userId);
export const withdrawalsStatusIdx = index("withdrawals_status_idx").on(withdrawalTable.status);
export const withdrawalsTxIdx = uniqueIndex("withdrawals_tx_idx").on(withdrawalTable.transactionId);

export const WithdrawalSelectSchema = createSelectSchema(withdrawalTable);
export const WithdrawalInsertSchema = createInsertSchema(withdrawalTable);
export const WithdrawalUpdateSchema = createUpdateSchema(withdrawalTable);
export type Withdrawal = z.infer<typeof WithdrawalSelectSchema>;
