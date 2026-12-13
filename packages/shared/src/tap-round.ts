import type { Room } from "./protocol";
export const roundMs = 15_000;
export const tapIntervalMs = 75;
export function canScore(room: Room, now: number, lastTap: number) {
  return (
    room.phase === "playing" &&
    room.endsAt !== null &&
    now < room.endsAt &&
    now - lastTap >= tapIntervalMs
  );
}
