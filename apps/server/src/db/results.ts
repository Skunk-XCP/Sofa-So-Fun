import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import type { Room } from "@sofa/shared/protocol";
import { roundResults, matchResults, testCheckouts } from "./schema";
import type { FastifyBaseLogger } from "fastify";

export async function connectResults(
  connectionString: string | undefined,
  log: FastifyBaseLogger,
) {
  if (!connectionString) return null;
  const pool = new pg.Pool({ connectionString });
  pool.on("error", (err) => log.error({ err }, "PostgreSQL"));
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS match_results (
match_id text PRIMARY KEY, game text NOT NULL, finished_at timestamptz NOT NULL DEFAULT now(), scores jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS test_checkouts (
session_id text PRIMARY KEY, amount bigint NOT NULL, currency text NOT NULL,paid_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS round_results (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        room_code text NOT NULL,
        finished_at timestamptz NOT NULL DEFAULT now(),
        scores jsonb NOT NULL
      )
    `);
  } catch (error) {
    await pool.end();
    throw error;
  }
  const db = drizzle(pool);
  return {
    health: () =>
      pool.query("SELECT 1").then(
        () => true,
        () => false,
      ),
    save: async (room: Room) => {
      await db
        .insert(roundResults)
        .values({ roomCode: room.code, scores: room.players });
    },
    saveMatch: async (matchId: string, game: string, scores: number[]) => {
      await db
        .insert(matchResults)
        .values({ matchId, game, scores })
        .onConflictDoNothing();
    },
    saveTestCheckout: async (
      sessionId: string,
      amount: number,
      currency: string,
    ) => {
      await db
        .insert(testCheckouts)
        .values({ sessionId, amount, currency })
        .onConflictDoNothing();
    },
    close: () => pool.end(),
  };
}
