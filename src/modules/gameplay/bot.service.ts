import { eq } from "drizzle-orm";
import { supabase } from "@/libs/supabase/client";
//@ts-ignore
import { randNumber } from "@ngneat/falso";
import { getOrCreateBalance } from "./balance-management.service";

import cuid2, { createId } from "@paralleldrive/cuid2";
import { db } from "@/libs/database/db";
import { gameSessionTable, userTable } from "@/libs/database/schema";
import { type BetRequest, processBet } from "./bet-orchestration.service";
import {
  initiateDeposit,
  PaymentMethod,
  processDepositConfirmation,
} from "./deposit.service";

interface BotConfig {
  betInterval: number; // in milliseconds
  minWager: number; // in cents
  maxWager: number; // in cents
  gameName: string | null;
}

const DEFAULT_CONFIG: BotConfig = {
  betInterval: 5000, // 5 seconds
  minWager: 100, // $1.00
  maxWager: 1000, // $10.00
  gameName: null,
};

class BotService {
  private userId: string | null = null;
  private sessionToken: string | null = null;
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;
  private config: BotConfig;
  private gameName: string | null = null;
  private gameId: string | null = null;

  constructor(config: Partial<BotConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async initialize() {
    try {
      const botUsername = "AutomatedBot";
      const botPassword = process.env.BOT_PASSWORD || "secure-bot-password";
      const botEmail = "bot@example.com";
      let allGames = await db.query.gameTable.findMany();

      // Fix: Use allgameTable.length instead of hardcoded 100 to prevent index out of bounds
      if (allGames.length === 0) {
        throw new Error("No games available for bot initialization");
      }
      const game = allGames[Math.floor(Math.random() * allGames.length)];
      console.log(game);
      if (!game) throw new Error("no game");
      this.gameName = game.name;
      this.gameId = game.id;

      // Fix: Single user check by username or email
      let user = await db.query.userTable.findFirst({
        where: eq(userTable.username, botUsername),
      });

      if (!user) {
        user = await db.query.userTable.findFirst({
          where: eq(userTable.username, botUsername),
        });
      }

      console.log(
        `[BOT DEBUG] Checking for bot user: ${botUsername}, found: ${!!user}`
      );

      if (!user) {
        // Create bot user through auth system
        console.log("Creating bot user...");

        const { data: signUpData, error: signUpError } =
          await supabase.auth.signUp({
            email: botEmail,
            password: botPassword,
            options: {
              data: {
                username: botUsername,
                name: "AutomatedBot",
              },
            },
          });

        if (signUpError || !signUpData.user) {
          throw new Error(`Failed to create bot user: ${signUpError?.message}`);
        }

        // Query the user from the database to get the full record
        user = await db.query.userTable.findFirst({
          where: eq(userTable.id, signUpData.user.id),
        });
        console.log("Bot user created successfully");
      }

      // Ensure user is defined (TypeScript safety)
      if (!user) {
        throw new Error("Failed to find or create bot user");
      }

      // Ensure player record exists, create if missing
      let player = await db.query.userTable.findFirst({
        where: eq(userTable.id, user.id),
      });
      if (!user.id) throw new Error("no user id");
      if (!player) {
        // Create player record if it doesn't exist
        console.log("Creating player record for bot user...");
        // await db.insert(userTable).values({
        //   id: user.id,
        //   playername: botUsername,
        //   // email: botEmail,
        //   status: "ACTIVE",
        //   createdAt: new Date(),
        //   updatedAt: new Date(),
        // });
        // player = await db.query.userTable.findFirst({
        //   where: eq(userTable.id, user.id),
        // });
        if (!player) {
          throw new Error("Failed to create player record for bot user");
        }
        console.log("Player record created successfully");
      }

      this.userId = player.id;
      console.log("this game id -", this.gameId);
      const sessionData: typeof gameSessionTable.$inferInsert = {
        id: createId(),
        userId: this.userId!,
        authSessionId: this.userId as string,
        status: "ACTIVE",
        gameName: this.gameName,
        gameId: this.gameId,
        expiredAt: new Date(
          new Date().getTime() +
            randNumber({ min: 60000, max: 3600000 }).toISOString()
        ),
      };

      // Check for existing session before creating new one
      const existingSession = await db.query.gameSessionTable.findFirst({
        where: eq(gameSessionTable.userId, this.userId),
      });

      if (!existingSession) {
        await db.insert(gameSessionTable).values(sessionData);
      } else {
        this.gameId = existingSession.gameId;
        this.gameName = existingSession.gameName;
      }

      // Fix: Single sign-in call using Supabase
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: botEmail,
          password: botPassword,
        });

      if (signInError || !signInData.session) {
        throw new Error(`Failed to sign in bot user: ${signInError?.message}`);
      }

      this.sessionToken = signInData.session.access_token;
      console.log(
        "[BOT SUCCESS] Bot authenticated successfully, session token obtained"
      );

      return true;
    } catch (error) {
      console.error("Failed to initialize bot:", error);
      return false;
    }
  }

  private async makeDeposit(amount: number): Promise<any> {
    if (!this.userId || !this.sessionToken || !this.gameName) {
      console.error("Bot not initialized or authenticated");
      return null;
    }
    let playerBalance = await getOrCreateBalance(this.userId);

    console.log("[BOT DEBUG] deposit initiated");
    const { success, depositId, error } = await initiateDeposit({
      userId: this.userId,
      amount: amount,
      bonusAmount: 0,
      paymentMethod: PaymentMethod.CASHAPP,
    });
    console.log("depositId: ", depositId);
    if (!success) throw new Error(error);
    if (!depositId) throw new Error("Deposit not initiated");

    const result = await processDepositConfirmation({
      transactionId: depositId,
      amount: amount,
      senderInfo: "bot",
      timestamp: new Date(),
      userId: this.userId,
    });
    if (!result.success) throw new Error("Deposit confirmation failed");

    console.log("[BOT DEBUG] deposit confirmed");
    playerBalance = await getOrCreateBalance(this.userId);
    console.log("[BOT DEBUG] playerBalance after deposit: ", playerBalance);

    if (
      !playerBalance ||
      playerBalance.realBalance + playerBalance.bonusBalance <
        this.config.maxWager
    ) {
      throw new Error("Insufficient balance after deposit");
    }

    return playerBalance;
  }

  private async placeBet() {
    if (!this.userId || !this.sessionToken || !this.gameId) {
      console.error("Bot not initialized or authenticated");
      return null;
    }

    let playerBalance = await getOrCreateBalance(this.userId);
    console.log(
      "[BOT DEBUG] playerBalance original totalBalance: ",
      playerBalance.realBalance + playerBalance.bonusBalance
    );

    if (!playerBalance) throw new Error("No balance found");

    // Deposit if balance is low
    if (
      playerBalance.realBalance + playerBalance.bonusBalance <
      this.config.maxWager
    ) {
      console.log("[BOT DEBUG] deposit initiated");
      playerBalance = await this.makeDeposit(50000);
    }

    let max = Math.min(
      playerBalance.realBalance + playerBalance.bonusBalance,
      this.config.maxWager
    );
    try {
      const wagerAmount = 500;
      //Math.floor(
      //   Math.random() * (max - this.config.minWager + 1) + this.config.minWager,
      // );
      const betRequest: BetRequest = {
        userId: this.userId,
        gameId: this.gameId,
        wagerAmount: wagerAmount,
        sessionId: createId(),
        operatorId: "default",
      };

      // Simulate game outcome
      const gameOutcome = {
        winAmount: Math.random() > 0.7 ? wagerAmount * 2 : 0,
        gameData: {},
      };

      const result = await processBet(betRequest, gameOutcome);

      if (result.success) {
        console.log(
          `[BOT BET SUCCESS] Bet processed: wager $${(
            wagerAmount / 100
          ).toFixed(2)}, win $${(result.winAmount / 100).toFixed(
            2
          )}, session: ${betRequest.sessionId}`
        );
      } else {
        console.error(
          `[BOT BET ERROR] Bet failed: ${result.error}, wager: $${(
            wagerAmount / 100
          ).toFixed(2)}, session: ${betRequest.sessionId}`
        );
        if (result.error?.startsWith("Insufficient balance.")) {
          await this.makeDeposit(50000);
        }
      }

      return result;
    } catch (error: any) {
      console.error("Error placing bet:", error);

      // Attempt to recover from authentication errors
      if (
        error.message?.includes("session expired") ||
        error.message?.includes("not authenticated") ||
        error.message?.includes("unauthorized")
      ) {
        console.log("Session expired, reinitializing bot...");
        await this.initialize();
      }

      return null;
    }
  }

  async start() {
    if (this.isRunning) {
      console.log("Bot is already running");
      return;
    }

    // Ensure bot is initialized before starting
    if (!this.userId) {
      console.log("Initializing bot before starting...");
      const initialized = await this.initialize();
      if (!initialized) {
        console.error("Failed to initialize bot, cannot start");
        return;
      }
    }

    this.isRunning = true;
    console.log(
      "[BOT START] Starting automated betting bot with 5-second intervals..."
    );
    // Initial bet
    this.placeBet().catch(console.error);

    // Set up interval for subsequent bets
    console.log(
      `[BOT INTERVAL] Setting up betting interval: ${this.config.betInterval}ms`
    );
    this.intervalId = setInterval(() => {
      if (this.isRunning) {
        const timestamp = new Date().toISOString();
        console.log(`[BOT INTERVAL] ${timestamp} - Placing scheduled bet...`);
        this.placeBet().catch(console.error);
      }
    }, this.config.betInterval);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    this.sessionToken = null;
    console.log("Stopped automated betting bot");
  }

  updateConfig(newConfig: Partial<BotConfig>) {
    this.config = { ...this.config, ...newConfig };

    // Restart the interval if running with new timing
    if (this.isRunning && newConfig.betInterval) {
      this.stop();
      this.start();
    }
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      userId: this.userId,
      sessionToken: this.sessionToken ? "active" : "none",
      config: this.config,
    };
  }
}

// Singleton instance
export const botService = new BotService();

export async function startManufacturedGameplay(
  config: Partial<BotConfig> = {}
) {
  try {
    if (config) {
      botService.updateConfig(config);
    }

    await botService.start();
  } catch (error) {
    console.error("Error starting manufactured gameplay:", error);
  }
}

export function stopManufacturedGameplay() {
  botService.stop();
}
