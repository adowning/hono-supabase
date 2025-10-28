import { relations } from "drizzle-orm";
import {
  userTable,
  sessionTable,
  operatorTable,
  transactionLogTable,
  affiliatePayoutTable,
  bonusTable,
  commissionTable,
  userBonusTable,
  platformSettingTable,
  depositTable,
  gameTable,
  gameSessionTable,
  jackpotContributionTable,
  jackpotTable,
  withdrawalTable,
  userBalanceTable,
  jackpotWinTable,
} from "./schema/index"; // Updated import path

// User Relations (One-to-Many)
export const userRelations = relations(userTable, ({ one, many }) => ({
  sessions: many(sessionTable),
  transactions: many(transactionLogTable),
  affiliatePayouts: many(affiliatePayoutTable),
  userBonuses: many(userBonusTable),
  deposits: many(depositTable),
  gameSessions: many(gameSessionTable),
  jackpotContributions: many(jackpotContributionTable),
  jackpotsWonBy: many(jackpotTable), // Tracks jackpots where this user was the last winner
  jackpotWins: many(jackpotWinTable), // Tracks all jackpot wins
  withdrawals: many(withdrawalTable),
  balance: one(userBalanceTable, {
    fields: [userTable.id],
    references: [userBalanceTable.userId],
  }),
}));

// Session Relations (Many-to-One)
export const sessionRelations = relations(sessionTable, ({ one, many }) => ({
  user: one(userTable, {
    fields: [sessionTable.userId],
    references: [userTable.id],
  }),
  gameSessions: many(gameSessionTable),
}));

// Operator Relations (One-to-Many)
export const operatorRelations = relations(operatorTable, ({ many }) => ({
  transactions: many(transactionLogTable),
  games: many(gameTable),
}));

// Transaction Relations (Many-to-One/One-to-One)
export const transactionRelations = relations(transactionLogTable, ({ one }) => ({
  user: one(userTable, {
    fields: [transactionLogTable.userId],
    references: [userTable.id],
  }),
  game: one(gameTable, {
    fields: [transactionLogTable.gameId],
    references: [gameTable.id],
  }),
  operator: one(operatorTable, {
    fields: [transactionLogTable.operatorId],
    references: [operatorTable.id],
  }),
  jackpotContribution: one(jackpotContributionTable, {
    fields: [transactionLogTable.id],
    references: [jackpotContributionTable.betTransactionId],
  }),
  jackpotWin: one(jackpotWinTable, {
    fields: [transactionLogTable.id],
    references: [jackpotWinTable.winTransactionId],
  }),
  deposit: one(depositTable, {
    fields: [transactionLogTable.id],
    references: [depositTable.transactionId],
  }),
  withdrawal: one(withdrawalTable, {
    fields: [transactionLogTable.id],
    references: [withdrawalTable.transactionId],
  }),
}));

// Affiliate Payout Relations (Many-to-One)
export const affiliatePayoutRelations = relations(
  affiliatePayoutTable,
  ({ one }) => ({
    affiliate: one(userTable, {
      fields: [affiliatePayoutTable.affiliateId],
      references: [userTable.id],
    }),
  })
);

// Bonus Relations (One-to-Many)
export const bonusRelations = relations(bonusTable, ({ many }) => ({
  userBonuses: many(userBonusTable),
}));

// UserBonus Relations (Many-to-One)
export const userBonusRelations = relations(userBonusTable, ({ one }) => ({
  user: one(userTable, {
    fields: [userBonusTable.userId],
    references: [userTable.id],
  }),
  bonus: one(bonusTable, {
    fields: [userBonusTable.bonusId],
    references: [bonusTable.id],
  }),
}));

// Deposit Relations (Many-to-One & One-to-One)
export const depositRelations = relations(depositTable, ({ one }) => ({
  user: one(userTable, {
    fields: [depositTable.userId],
    references: [userTable.id],
  }),
  transaction: one(transactionLogTable, {
    fields: [depositTable.transactionId],
    references: [transactionLogTable.id],
  }),
}));

// Game Relations (Many-to-One & One-to-Many)
export const gameRelations = relations(gameTable, ({ one, many }) => ({
  operator: one(operatorTable, {
    fields: [gameTable.operatorId],
    references: [operatorTable.id],
  }),
  transactions: many(transactionLogTable),
  gameSessions: many(gameSessionTable),
  jackpotContributions: many(jackpotContributionTable),
  jackpotWins: many(jackpotWinTable),
}));

// Game Session Relations (Many-to-One & One-to-Many)
export const gameSessionRelations = relations(gameSessionTable, ({ one, many }) => ({
  user: one(userTable, {
    fields: [gameSessionTable.userId],
    references: [userTable.id],
  }),
  game: one(gameTable, {
    fields: [gameSessionTable.gameId],
    references: [gameTable.id],
  }),
  authSession: one(sessionTable, {
    fields: [gameSessionTable.authSessionId],
    references: [sessionTable.id],
  }),
  jackpotWins: many(jackpotWinTable),
}));

// Jackpot Contribution Relations (Many-to-One)
export const jackpotContributionRelations = relations(
  jackpotContributionTable,
  ({ one }) => ({
    user: one(userTable, {
      fields: [jackpotContributionTable.userId],
      references: [userTable.id],
    }),
    game: one(gameTable, {
      fields: [jackpotContributionTable.gameId],
      references: [gameTable.id],
    }),
    betTransaction: one(transactionLogTable, {
      fields: [jackpotContributionTable.betTransactionId],
      references: [transactionLogTable.id],
    }),
    jackpot: one(jackpotTable, {
      fields: [jackpotContributionTable.jackpotGroup],
      references: [jackpotTable.group],
    }),
  })
);

// Jackpot Win Relations (Many-to-One)
export const jackpotWinRelations = relations(jackpotWinTable, ({ one }) => ({
  winner: one(userTable, {
    fields: [jackpotWinTable.winnerId],
    references: [userTable.id],
  }),
  game: one(gameTable, {
    fields: [jackpotWinTable.gameId],
    references: [gameTable.id],
  }),
  gameSession: one(gameSessionTable, {
    fields: [jackpotWinTable.gameSessionId],
    references: [gameSessionTable.id],
  }),
  winTransaction: one(transactionLogTable, {
    fields: [jackpotWinTable.winTransactionId],
    references: [transactionLogTable.id],
  }),
  jackpot: one(jackpotTable, {
    fields: [jackpotWinTable.jackpotGroup],
    references: [jackpotTable.group],
  }),
}));

// Jackpot Relations (Many-to-One & One-to-Many)
export const jackpotRelations = relations(jackpotTable, ({ one, many }) => ({
  lastWonBy: one(userTable, {
    fields: [jackpotTable.lastWonByUserId],
    references: [userTable.id],
  }),
  contributions: many(jackpotContributionTable, {
    fields: [jackpotTable.group],
    references: [jackpotContributionTable.jackpotGroup],
  }),
  wins: many(jackpotWinTable, {
    fields: [jackpotTable.group],
    references: [jackpotWinTable.jackpotGroup],
  }),
}));

// Withdrawal Relations (Many-to-One & One-to-One)
export const withdrawalRelations = relations(withdrawalTable, ({ one }) => ({
  user: one(userTable, {
    fields: [withdrawalTable.userId],
    references: [userTable.id],
  }),
  transaction: one(transactionLogTable, {
    fields: [withdrawalTable.transactionId],
    references: [transactionLogTable.id],
  }),
}));

// User Balance Relations (One-to-One)
export const userBalanceRelations = relations(userBalanceTable, ({ one }) => ({
  user: one(userTable, {
    fields: [userBalanceTable.userId],
    references: [userTable.id],
  }),
}));

// Relations for tables without explicit foreign keys in other files
export const commissionRelations = relations(commissionTable, () => ({
  // Define relations if any
}));

export const platformSettingRelations = relations(platformSettingTable, () => ({
  // Define relations if any
}));
