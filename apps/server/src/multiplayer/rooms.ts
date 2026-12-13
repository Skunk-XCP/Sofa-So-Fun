import { randomBytes } from "node:crypto";
import type { Server } from "socket.io";
import { joinSchema } from "@sofa/shared/protocol";
import type { ClientEvents, Room, ServerEvents } from "@sofa/shared/protocol";

export function attachMultiplayer(
  io: Server<ClientEvents, ServerEvents>,
  game: {
    roundMs: number;
    resetScores: (room: Room) => void;
    scoreTap: (
      room: Room,
      playerId: string,
      now: number,
      lastTap: number,
    ) => boolean;
  },
  onFinished: (room: Room) => void,
) {
  type ActiveRoom = {
    host: string;
    state: Room;
    timer?: ReturnType<typeof setTimeout>;
  };
  const rooms = new Map<string, ActiveRoom>();
  const publish = (room: ActiveRoom) =>
    io.to(room.state.code).emit("room:update", room.state);

  io.on("connection", (socket) => {
    let membership: string | undefined;
    let lastTap = 0;
    const getRoom = () => (membership ? rooms.get(membership) : undefined);

    socket.on("room:create", (reply) => {
      if (typeof reply !== "function") return;
      if (getRoom()) return reply({ ok: false });

      let code: string;
      do {
        code = randomBytes(3).toString("hex").toUpperCase();
      } while (rooms.has(code));

      const room: ActiveRoom = {
        host: socket.id,
        state: { code, phase: "lobby", players: [], endsAt: null },
      };
      rooms.set(code, room);
      membership = code;
      void socket.join(code);
      reply({ ok: true, code });
      publish(room);
    });

    socket.on("room:join", (input, reply) => {
      if (typeof reply !== "function") return;
      const parsed = joinSchema.safeParse(input);
      if (!parsed.success || getRoom()) return reply({ ok: false });

      const { code, name } = parsed.data;
      const room = rooms.get(code);
      if (
        !room ||
        room.state.phase !== "lobby" ||
        room.state.players.length >= 12
      ) {
        return reply({ ok: false });
      }
      membership = code;
      room.state.players.push({ id: socket.id, name, score: 0 });
      void socket.join(code);
      reply({ ok: true, code });
      publish(room);
    });

    socket.on("round:start", () => {
      const room = getRoom();
      if (
        !room ||
        room.host !== socket.id ||
        room.state.phase === "playing" ||
        !room.state.players.length
      )
        return;

      game.resetScores(room.state);
      room.state.phase = "playing";
      room.state.endsAt = Date.now() + game.roundMs;
      room.timer = setTimeout(() => {
        room.state.phase = "finished";
        room.state.endsAt = null;
        publish(room);
        onFinished(room.state);
      }, game.roundMs);
      publish(room);
    });

    socket.on("round:tap", () => {
      const room = getRoom();
      const now = Date.now();
      if (!room || !game.scoreTap(room.state, socket.id, now, lastTap)) return;
      lastTap = now;
      publish(room);
    });

    socket.on("disconnect", () => {
      const room = getRoom();
      if (!room) return;
      if (room.host === socket.id) {
        clearTimeout(room.timer);
        rooms.delete(room.state.code);
        io.to(room.state.code).emit("room:closed");
        io.in(room.state.code).socketsLeave(room.state.code);
      } else {
        room.state.players = room.state.players.filter(
          ({ id }) => id !== socket.id,
        );
        publish(room);
      }
    });
  });

  return () => {
    for (const room of rooms.values()) clearTimeout(room.timer);
    rooms.clear();
  };
}
