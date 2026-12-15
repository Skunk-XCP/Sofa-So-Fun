import { bigint, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { Player } from "@sofa/shared/protocol";
export const roundResults = pgTable("round_results", {
  id: bigint("id", { mode: "bigint" }).generatedAlwaysAsIdentity().primaryKey(),
  roomCode: text("room_code").notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  scores: jsonb("scores").$type<Player[]>().notNull(),
});

export const matchResults = pgTable("match_results", {
  matchId: text("match_id").primaryKey(),
  game: text("game").notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  scores: jsonb("scores").$type<number[]>().notNull(),
});
export const testCheckouts = pgTable("test_checkouts", {
  sessionId: text("session_id").primaryKey(),
  amount: bigint("amount", { mode: "number" }).notNull(),
  currency: text("currency").notNull(),
  paidAt: timestamp("paid_at", { withTimezone: true }).defaultNow().notNull(),
});
