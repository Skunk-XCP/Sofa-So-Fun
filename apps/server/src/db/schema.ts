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
