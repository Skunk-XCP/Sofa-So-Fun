import type { Namespace } from "socket.io";
import { z } from "zod";
import { roomCommand, secret, type RoomReply } from "@sofa/shared/rooms";
import { randomBytes } from "node:crypto";
import { createRoomEngine } from "./rooms";
import type { GameRecipe } from "./games";
import type { Peer } from "./state";

const packet = z.object({
  id: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
  command: roomCommand,
});

export function attachRoomEngine(
  namespace: Namespace,
  enabled: boolean,
  recipe: GameRecipe = {},
  roomBundle?: string,
  onResult?: Parameters<typeof createRoomEngine>[3],
) {
  const engine = createRoomEngine(
    undefined,
    undefined,
    enabled ? { ...recipe, miniRewards: true } : {},
    onResult,
  );
  namespace.use((socket, next) => {
    if (!enabled) return next(new Error("laboratoire_desactive"));
    const bundle = socket.handshake.auth.bundle;
    if (bundle !== "vite-dev" && (!roomBundle || bundle !== roomBundle))
      return next(new Error("version_obsolete"));
    const origin = socket.handshake.headers.origin;
    if (origin) {
      try {
        if (new URL(origin).host !== socket.handshake.headers.host)
          return next(new Error("origine_invalide"));
      } catch {
        return next(new Error("origine_invalide"));
      }
    }
    next();
  });
  namespace.on("connection", (socket) => {
    const prior = secret.safeParse(socket.handshake.auth.attempt);
    const attempt = prior.success
      ? prior.data
      : randomBytes(32).toString("base64url");
    const peer: Peer = {
      address: socket.handshake.address,
      send: (snapshot) => socket.emit("room:snapshot", snapshot),
    };
    let lastId = 0;
    let lastReply: RoomReply | undefined;
    let windowStart = Date.now();
    let count = 0;
    socket.on("room:command", (input: unknown, ack: unknown) => {
      if (typeof ack !== "function") return;
      const now = Date.now();
      if (now - windowStart >= 1000) {
        windowStart = now;
        count = 0;
      }
      if (++count > 30) {
        ack({ ok: false, error: "attendre" });
        return;
      }
      const p = packet.safeParse(input);
      if (!p.success) {
        ack({ ok: false, error: "demande_invalide" });
        return;
      }
      if (p.data.id === lastId) {
        ack(lastReply);
        return;
      }
      if (p.data.id < lastId) {
        ack({ ok: false, error: "demande_obsolete" });
        return;
      }
      lastId = p.data.id;
      lastReply = engine.command(peer, p.data.command, attempt);
      ack(lastReply);
    });
    socket.on("disconnect", () => engine.disconnect(peer));
    socket.emit("room:hello", attempt);
  });
  const timer = setInterval(() => engine.tick(), 250);
  timer.unref();
  return () => clearInterval(timer);
}
