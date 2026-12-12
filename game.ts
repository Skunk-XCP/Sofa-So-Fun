import { z } from 'zod';

export const joinSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-F0-9]{6}$/),
  name: z.string().trim().min(1).max(24),
});
export const roundMs = 15_000;
export const tapIntervalMs = 75;

export type Player = { id: string; name: string; score: number };
export type Room = {
  code: string;
  phase: 'lobby' | 'playing' | 'finished';
  endsAt: number | null;
  players: Player[];
};
export type Reply = { ok: true; code: string } | { ok: false };
export type ClientEvents = {
  'room:create': (reply: (value: Reply) => void) => void;
  'room:join': (input: unknown, reply: (value: Reply) => void) => void;
  'round:start': () => void;
  'round:tap': () => void;
};
export type ServerEvents = {
  'room:update': (room: Room) => void;
  'room:closed': () => void;
};

export function canScore(room: Room, now: number, lastTap: number) {
  return room.phase === 'playing' && room.endsAt !== null
    && now < room.endsAt && now - lastTap >= tapIntervalMs;
}
