import type { Room } from "@sofa/shared/protocol";
import { canScore } from "@sofa/shared/tap-round";

export function resetScores(room: Room) {
  for (const player of room.players) player.score = 0;
}

export function scoreTap(
  room: Room,
  playerId: string,
  now: number,
  lastTap: number,
) {
  if (!canScore(room, now, lastTap)) return false;
  const player = room.players.find(({ id }) => id === playerId);
  if (!player) return false;
  player.score += 1;
  return true;
}
