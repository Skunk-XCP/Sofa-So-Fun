import { z } from "zod";
import { quizLocale, quizMarket } from "./quiz";

export const timings = {
  pinBlock: 30_000,
  hostRecovery: 180_000,
  idleWarning: 600_000,
  idleClose: 900_000,
  resume: 3_000,
  pairing: 120_000,
} as const;
export const secret = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const code = z.string().min(1).max(16);
const name = z
  .string()
  .trim()
  .min(1)
  .max(24)
  .regex(/^[^\p{Cc}\p{Cf}]+$/u);
const target = z.string().uuid();
const privacy = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("approval") }),
  z.object({ mode: z.enum(["pin", "both"]), pin: z.string().regex(/^\d{4}$/) }),
]);
export const roomCommand = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("create"),
    name,
    privacy,
    locale: quizLocale.optional(),
  }),
  z
    .object({
      type: z.literal("join"),
      name,
      code: code.optional(),
      invite: secret.optional(),
      pin: z.string().max(4).optional(),
    })
    .refine((value) => Boolean(value.code) !== Boolean(value.invite)),
  z.object({ type: z.literal("restore"), token: secret }),
  z.object({ type: z.literal("pair"), token: secret }),
  z.object({ type: z.literal("settings"), privacy }),
  z.object({ type: z.literal("lock"), locked: z.boolean() }),
  z.object({ type: z.literal("admit"), player: target, approve: z.boolean() }),
  z.object({ type: z.literal("offer"), player: target }),
  z.object({ type: z.literal("acceptHost"), offer: target }),
  z.object({ type: z.literal("rename"), name }).strict(),
  z.object({ type: z.literal("pairing") }),
  z.object({ type: z.literal("unpair") }),
  z.object({ type: z.literal("select"), game: z.string().min(1).max(48) }),
  z.object({
    type: z.literal("lobbyReady"),
    epoch: z.number().int().nonnegative(),
    ready: z.boolean(),
  }),
  z.object({
    type: z.literal("locale"),
    locale: quizLocale,
    market: quizMarket.optional(),
  }),
  z.object({ type: z.literal("pause"), match: target }),
  z.object({
    type: z.literal("ready"),
    match: target,
    epoch: z.number().int().nonnegative(),
    ready: z.boolean(),
  }),
  z.object({ type: z.literal("visible"), visible: z.boolean() }),
  z.object({
    type: z.literal("action"),
    match: target,
    epoch: z.number().int().nonnegative(),
    action: z.string().min(1).max(48),
  }),
  z.object({
    type: z.literal("sabotage"),
    match: target,
    epoch: z.number().int().nonnegative(),
    target,
  }),
  z.object({ type: z.literal("touch") }),
  z.object({
    type: z.literal("remove"),
    player: target,
    confirmed: z.literal(true),
  }),
  z.object({ type: z.literal("leave"), confirmed: z.literal(true) }),
  z.object({
    type: z.literal("stop"),
    confirmed: z.literal(true),
    match: target,
  }),
  z.object({ type: z.literal("returnToLobby"), match: target }),
  z.object({ type: z.literal("close"), confirmed: z.literal(true) }),
]);
export type RoomCommand = z.infer<typeof roomCommand>;
export type Privacy = z.infer<typeof privacy>;
export type GameValue =
  string | number | boolean | null | GameValue[] | GameData;
export type GameData = { [key: string]: GameValue };
export const silhouetteCount = 12;
export type PublicRoom = {
  code: string;
  invite: string;
  revision: number;
  lobbyEpoch: number;
  lobbyReady: string[];
  locale: z.infer<typeof quizLocale>;
  market?: z.infer<typeof quizMarket>;
  serverNow: number;
  players: Array<{
    id: string;
    name: string;
    silhouette: number;
    available: boolean;
    host: boolean;
  }>;
  tv: boolean;
  locked: boolean;
  privacy: Privacy["mode"];
  game: string;
  idleAt: number | null;
  match: null | {
    id: string;
    phase: "running" | "paused" | "finished" | "interrupted";
    epoch: number;
    remaining: number;
    endsAt: number | null;
    resumeAt: number | null;
    ready: number;
    required: number;
    game: { id: string; version: number };
    view: GameData;
  };
};
export type Snapshot =
  | { kind: "pending" }
  | { kind: "ended"; reason: "closed" | "refused" | "removed" | "replaced" }
  | { kind: "tv"; room: PublicRoom }
  | {
      kind: "player";
      room: PublicRoom;
      self: {
        id: string;
        ready: boolean;
        offer?: string;
        view?: GameData;
        host?: {
          pending: Array<{ id: string; name: string }>;
          games: Array<{ id: string; label: string }>;
        };
      };
    };
export type RoomReply =
  | { ok: true; token?: string; pairing?: string }
  | { ok: false; error: string; retryAt?: number };
