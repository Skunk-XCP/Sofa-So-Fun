import type { Privacy, Snapshot } from "@sofa/shared/rooms";
import type { GameInstance } from "./games";
export type Peer = { send: (snapshot: Snapshot) => void; address: string };
export type Player = {
  id: string;
  silhouette?: number;
  token: string;
  name: string;
  status: "pending" | "member";
  peer?: Peer;
  visible: boolean;
  attempt: string;
};
export type Match = {
  id: string;
  game: GameInstance;
  definition: { id: string; version: number };
  phase: "running" | "paused" | "finished" | "interrupted";
  endsAt: number | null;
  remaining: number;
  epoch: number;
  resumeAt: number | null;
  ready: Set<string>;
};
export type Room = {
  code: string;
  invite: string;
  players: Map<string, Player>;
  host: string;
  hostAt: number | null;
  offer?: { id: string; player?: string };
  privacy: Privacy;
  locked: boolean;
  pairing?: { token: string; expires: number };
  tv?: { token: string; peer?: Peer };
  game: string;
  match: Match | null;
  revision: number;
  lobbyEpoch: number;
  lobbyReady: Set<string>;
  market?: import("@sofa/shared/quiz").QuizMarket;
  locale: import("@sofa/shared/quiz").QuizLocale;
  idleSince: number | null;
  offlineSince: number | null;
  warning: boolean;
};
export const available = (player?: Player) =>
  Boolean(player?.peer && player.visible);
export const members = (room: Room) =>
  [...room.players.values()].filter((p) => p.status === "member");
export function readyToResume(room: Room) {
  const match = room.match;
  return Boolean(
    match &&
    room.tv?.peer &&
    (match.game.canContinue?.() ?? true) &&
    available(room.players.get(room.host)) &&
    match.game
      .required()
      .every((id) => match.ready.has(id) && available(room.players.get(id))),
  );
}
export function pause(match: Match, now: number) {
  if (match.phase !== "running") return;
  match.remaining = Math.max(0, (match.endsAt ?? now) - now);
  match.endsAt = null;
  match.phase = "paused";
  match.epoch++;
  match.ready.clear();
}
export function finish(match: Match, phase: "finished" | "interrupted") {
  match.phase = phase;
  match.endsAt = null;
  match.remaining = 0;
  match.resumeAt = null;
  match.ready.clear();
  match.epoch++;
}
