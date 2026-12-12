import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import express from 'express';
import pg from 'pg';
import { Server } from 'socket.io';
import { canScore, joinSchema, roundMs } from './game';
import type { ClientEvents, Room, ServerEvents } from './game';

const app = express();
const server = createServer(app);
const io = new Server<ClientEvents, ServerEvents>(server);
const database = process.env.DATABASE_URL
  ? new pg.Pool({ connectionString: process.env.DATABASE_URL })
  : null;

database?.on('error', (error) => console.error('PostgreSQL', error.message));
await database?.query(`
  CREATE TABLE IF NOT EXISTS round_results (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room_code text NOT NULL,
    finished_at timestamptz NOT NULL DEFAULT now(),
    scores jsonb NOT NULL
  )
`);

type ActiveRoom = {
  host: string;
  state: Room;
  timer?: ReturnType<typeof setTimeout>;
};
const rooms = new Map<string, ActiveRoom>();
const publish = (room: ActiveRoom) => io.to(room.state.code).emit('room:update', room.state);

app.get('/api/status', async (_request, response) => {
  const available = database ? await database.query('SELECT 1').then(() => true, () => false) : null;
  response.json({ database: available });
});

io.on('connection', (socket) => {
  let membership: string | undefined;
  let lastTap = 0;
  const getRoom = () => membership ? rooms.get(membership) : undefined;

  socket.on('room:create', (reply) => {
    if (typeof reply !== 'function') return;
    if (getRoom()) return reply({ ok: false });

    let code: string;
    do {
      code = randomBytes(3).toString('hex').toUpperCase();
    } while (rooms.has(code));

    const room: ActiveRoom = {
      host: socket.id,
      state: { code, phase: 'lobby', players: [], endsAt: null },
    };
    rooms.set(code, room);
    membership = code;
    void socket.join(code);
    reply({ ok: true, code });
    publish(room);
  });

  socket.on('room:join', (input, reply) => {
    if (typeof reply !== 'function') return;
    const parsed = joinSchema.safeParse(input);
    if (!parsed.success || getRoom()) return reply({ ok: false });

    const { code, name } = parsed.data;
    const room = rooms.get(code);
    if (!room || room.state.phase !== 'lobby' || room.state.players.length >= 12) {
      return reply({ ok: false });
    }
    membership = code;
    room.state.players.push({ id: socket.id, name, score: 0 });
    void socket.join(code);
    reply({ ok: true, code });
    publish(room);
  });

  socket.on('round:start', () => {
    const room = getRoom();
    if (!room || room.host !== socket.id || room.state.phase === 'playing' || !room.state.players.length) return;

    room.state.players.forEach((player) => { player.score = 0; });
    room.state.phase = 'playing';
    room.state.endsAt = Date.now() + roundMs;
    room.timer = setTimeout(() => {
      room.state.phase = 'finished';
      room.state.endsAt = null;
      publish(room);
      database?.query(
        'INSERT INTO round_results (room_code, scores) VALUES ($1, $2)',
        [room.state.code, JSON.stringify(room.state.players)],
      ).catch((error: Error) => console.error('Sauvegarde de la manche', error.message));
    }, roundMs);
    publish(room);
  });

  socket.on('round:tap', () => {
    const room = getRoom();
    const now = Date.now();
    if (!room || !canScore(room.state, now, lastTap)) return;
    const player = room.state.players.find(({ id }) => id === socket.id);
    if (!player) return;
    lastTap = now;
    player.score += 1;
    publish(room);
  });

  socket.on('disconnect', () => {
    const room = getRoom();
    if (!room) return;
    if (room.host === socket.id) {
      clearTimeout(room.timer);
      rooms.delete(room.state.code);
      io.to(room.state.code).emit('room:closed');
      io.in(room.state.code).socketsLeave(room.state.code);
    } else {
      room.state.players = room.state.players.filter(({ id }) => id !== socket.id);
      publish(room);
    }
  });
});

app.use(express.static(resolve('dist')));
app.get(['/', '/tv', '/jouer', '/admin'], (_request, response) => {
  response.sendFile(resolve('dist/index.html'));
});

server.listen(3001, '0.0.0.0', () => console.log('Sofa so fun · http://localhost:3001'));
