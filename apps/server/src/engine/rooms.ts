import { marketLanguage } from "@sofa/shared/quiz";
import {
  randomBytes,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";
import {
  timings,
  silhouetteCount,
  type PublicRoom,
  type RoomCommand,
  type RoomReply,
} from "@sofa/shared/rooms";
import { games, type GameRecipe } from "./games";
import {
  available,
  finish,
  members,
  pause,
  readyToResume,
  type Peer,
  type Player,
  type Room,
} from "./state";

const token = () => randomBytes(32).toString("base64url");
const normalize = (name: string) =>
  name.normalize("NFKC").replace(/\s+/gu, " ").trim().toLowerCase();
const success: RoomReply = { ok: true };
const fail = (error: string, retryAt?: number): RoomReply => ({
  ok: false,
  error,
  retryAt,
});
const playerOnly = fail("action_interdite");

export function createRoomEngine(
  clock = Date.now,
  registry = games,
  recipe: GameRecipe = {},
  onResult?: (
    id: string,
    game: string,
    view: import("@sofa/shared/rooms").GameData,
  ) => void,
) {
  const rooms = new Map<string, Room>();
  const invites = new Map<string, Room>();
  const bindings = new Map<Peer, { room: Room; player?: Player }>();
  const sessions = new Map<string, { room: Room; player?: Player }>();
  const pairs = new Map<string, Room>();
  const attempts = new Map<string, { count: number; until: number }>();
  const admittedRequests = new Map<string, { count: number; until: number }>();

  function publish(room: Room, now: number) {
    room.revision++;
    const match = room.match;
    const projected: PublicRoom = {
      code: room.code,
      invite: room.invite,
      revision: room.revision,
      lobbyEpoch: room.lobbyEpoch,
      lobbyReady: [...room.lobbyReady],
      locale: room.locale,
      market: room.market,
      serverNow: now,
      players: members(room).map((p) => ({
        id: p.id,
        name: p.name,
        silhouette: (p.silhouette ??= drawSilhouette(room)),
        available: available(p),
        host: p.id === room.host,
      })),
      tv: Boolean(room.tv?.peer),
      locked: room.locked,
      privacy: room.privacy.mode,
      game: room.game,
      idleAt:
        room.idleSince !== null && now >= room.idleSince + timings.idleWarning
          ? room.idleSince + timings.idleClose
          : null,
      match: match && {
        id: match.id,
        phase: match.phase,
        epoch: match.epoch,
        remaining: match.remaining,
        endsAt: match.endsAt,
        resumeAt: match.resumeAt,
        ready: match.ready.size,
        required: match.game.required().length,
        game: match.definition,
        view: match.game.publicView(),
      },
    };
    room.tv?.peer?.send({ kind: "tv", room: projected });
    for (const p of room.players.values()) {
      if (!p.peer) continue;
      if (p.status === "pending") {
        p.peer.send({ kind: "pending" });
        continue;
      }
      p.peer.send({
        kind: "player",
        room: projected,
        self: {
          id: p.id,
          ready: match?.ready.has(p.id) ?? false,
          view: match?.game.privateView(p.id),
          offer:
            room.offer &&
            p.id !== room.host &&
            available(p) &&
            (!room.offer.player || room.offer.player === p.id)
              ? room.offer.id
              : undefined,
          host:
            p.id === room.host
              ? {
                  pending: [...room.players.values()]
                    .filter((candidate) => candidate.status === "pending")
                    .map(({ id, name }) => ({ id, name })),
                  games: [...registry.values()].map(({ id, label }) => ({
                    id,
                    label,
                  })),
                }
              : undefined,
        },
      });
    }
  }

  function retire(
    peer: Peer | undefined,
    reason: "closed" | "refused" | "removed" | "replaced",
  ) {
    if (!peer) return;
    bindings.delete(peer);
    peer.send({ kind: "ended", reason });
  }
  function forgetPair(room: Room) {
    if (room.pairing) pairs.delete(room.pairing.token);
    room.pairing = undefined;
  }
  function forgetTV(room: Room) {
    if (!room.tv) return;
    sessions.delete(room.tv.token);
    retire(room.tv.peer, "removed");
    room.tv = undefined;
  }
  function close(room: Room) {
    rooms.delete(room.code);
    invites.delete(room.invite);
    forgetPair(room);
    if (room.tv) {
      sessions.delete(room.tv.token);
      retire(room.tv.peer, "closed");
    }
    for (const p of room.players.values()) {
      sessions.delete(p.token);
      retire(p.peer, "closed");
    }
  }
  function settle(room: Room, now: number) {
    const match = room.match;
    const connected = members(room).some((p) => p.peer);
    const allOffline = !connected && !room.tv?.peer;
    room.offlineSince = allOffline ? (room.offlineSince ?? now) : null;
    const eligible =
      (!match || match.phase === "finished" || match.phase === "interrupted") &&
      !allOffline;
    room.idleSince = eligible ? (room.idleSince ?? now) : null;
    if (
      (room.offlineSince !== null &&
        now >= room.offlineSince + timings.idleClose) ||
      (room.idleSince !== null && now >= room.idleSince + timings.idleClose)
    ) {
      close(room);
      return false;
    }
    if (room.pairing && now >= room.pairing.expires) forgetPair(room);
    if (room.hostAt !== null && now >= room.hostAt && !room.offer?.player)
      room.offer ??= { id: randomUUID() };
    if (!match) return true;
    if (match.phase === "running") {
      if (
        (match.endsAt !== null && now >= match.endsAt) ||
        match.game.stageComplete?.()
      ) {
        const duration = match.game.onDeadline?.() ?? null;
        if (duration === null) {
          finish(match, "finished");
          onResult?.(match.id, match.definition.id, match.game.publicView());
          room.idleSince = now;
        } else {
          match.remaining = duration;
          match.endsAt = now + duration;
          match.epoch++;
        }
      }
      if (
        match.phase === "running" &&
        (!room.tv?.peer ||
          !available(room.players.get(room.host)) ||
          match.game.required().some((id) => !available(room.players.get(id))))
      )
        pause(match, now);
    }
    if (match.phase === "paused") {
      if (!readyToResume(room)) match.resumeAt = null;
      else if (match.resumeAt === null) match.resumeAt = now + timings.resume;
      else if (now >= match.resumeAt) {
        match.phase = "running";
        const resetDuration = match.game.onResume?.();
        match.remaining = resetDuration ?? match.remaining;
        match.endsAt =
          (resetDuration === undefined ? match.resumeAt : now) +
          match.remaining;
        match.resumeAt = null;
        match.ready.clear();
        match.epoch++;
      }
    }
    return true;
  }
  function advance(room: Room, now: number) {
    const phase = room.match?.phase;
    const epoch = room.match?.epoch;
    const countdown = room.match?.resumeAt;
    const offer = room.offer?.id;
    if (!settle(room, now)) return false;
    const warning =
      room.idleSince !== null && now >= room.idleSince + timings.idleWarning;
    if (
      phase !== room.match?.phase ||
      epoch !== room.match?.epoch ||
      countdown !== room.match?.resumeAt ||
      offer !== room.offer?.id ||
      room.warning !== warning
    )
      publish(room, now);
    room.warning = warning;
    return true;
  }
  // One epoch per configuration, independent of concurrent players' votes.
  function resetLobby(room: Room) {
    room.lobbyReady.clear();
    room.lobbyEpoch++;
  }
  function startIfReady(room: Room, now: number) {
    if (!room.tv?.peer || ongoing(room) || !room.lobbyReady.has(room.host))
      return;
    const game = registry.get(room.game);
    const players = members(room);
    if (
      !game ||
      players.length < game.min ||
      players.length > game.max ||
      !players.every((p) => available(p) && room.lobbyReady.has(p.id))
    )
      return;
    const instance = game.create(
      players.map(({ id }) => id),
      room.locale,
      recipe,
      room.market,
    );
    const duration = instance.initialDuration ?? game.duration;
    room.match = {
      id: randomUUID(),
      game: instance,
      definition: { id: game.id, version: game.version },
      phase: "running",
      endsAt: now + duration,
      remaining: duration,
      epoch: 0,
      resumeAt: null,
      ready: new Set(),
    };

    resetLobby(room);
  }
  function sync(room: Room, now: number) {
    startIfReady(room, now);
    if (settle(room, now)) {
      room.warning =
        room.idleSince !== null && now >= room.idleSince + timings.idleWarning;
      publish(room, now);
    }
  }

  function bind(room: Room, peer: Peer, player?: Player) {
    const old = player ? player.peer : room.tv?.peer;
    if (old !== peer) retire(old, "replaced");
    if (player) {
      if (old !== peer && room.match?.phase === "paused")
        room.match.ready.delete(player.id);
      if (old !== peer) room.lobbyReady.delete(player.id);
      player.peer = peer;
      player.visible = true;
      if (player.id === room.host) {
        room.hostAt = null;
        if (!room.offer?.player) room.offer = undefined;
      }
    } else if (room.tv) room.tv.peer = peer;
    bindings.set(peer, { room, player });
  }
  function ongoing(room: Room) {
    return room.match &&
      (room.match.phase === "running" || room.match.phase === "paused")
      ? room.match
      : null;
  }

  // Only admitted members draw a silhouette. The session survives a lost socket.
  function drawSilhouette(room: Room) {
    const used = new Set(members(room).map((p) => p.silhouette));
    const pool = Array.from({ length: silhouetteCount }, (_, i) => i).filter(
      (i) => !used.has(i),
    );
    return pool[randomInt(pool.length)];
  }
  function addPlayer(
    room: Room,
    peer: Peer,
    name: string,
    status: Player["status"],
    attempt: string,
  ) {
    const p: Player = {
      id: randomUUID(),
      token: token(),
      name,
      status,
      visible: true,
      attempt,
    };
    room.players.set(p.id, p);
    if (p.status === "member") ongoing(room)?.game.lateEntry?.add(p.id);
    sessions.set(p.token, { room, player: p });
    bind(room, peer, p);
    return p;
  }
  function remove(
    room: Room,
    p: Player,
    now: number,
    reason: "removed" | "refused",
  ) {
    retire(p.peer, reason);
    sessions.delete(p.token);
    room.players.delete(p.id);
    room.lobbyReady.delete(p.id);
    if (p.id === room.host) {
      room.hostAt = now + timings.hostRecovery;
      room.offer = undefined;
    }
    if (room.offer?.player === p.id) room.offer = undefined;
    const match = room.match;
    if (
      match &&
      (match.phase === "paused" || match.phase === "running") &&
      p.status === "member"
    ) {
      if (!match.game.onLeave(p.id)) finish(match, "interrupted");
      else {
        pause(match, now);
        match.ready.clear();
        match.resumeAt = null;
        match.epoch++;
      }
    }
  }
  function limited(
    store: Map<string, { count: number; until: number }>,
    key: string,
    now: number,
    max: number,
  ) {
    const row = store.get(key);
    return row && row.until > now && row.count >= max ? row.until : undefined;
  }
  function bump(
    store: Map<string, { count: number; until: number }>,
    key: string,
    now: number,
    window: number,
  ) {
    const row = store.get(key);
    if (row && row.until > now) row.count++;
    else if (store.size < 20_000)
      store.set(key, { count: 1, until: now + window });
  }

  function command(peer: Peer, c: RoomCommand, attempt: string): RoomReply {
    const now = clock();
    const bound = bindings.get(peer);
    if (bound && !advance(bound.room, now)) return fail("salon_ferme");
    if (c.type === "restore") {
      const entry = sessions.get(c.token);
      if (
        !entry ||
        !advance(entry.room, now) ||
        (bound && (bound.room !== entry.room || bound.player !== entry.player))
      )
        return fail("session_invalide");
      const old =
        entry.player?.peer ?? (!entry.player ? entry.room.tv?.peer : undefined);
      const match = entry.room.match;
      if (
        old &&
        old !== peer &&
        match?.phase === "running" &&
        (!entry.player ||
          entry.player.id === entry.room.host ||
          match.game.required().includes(entry.player.id))
      )
        pause(match, now);
      bind(entry.room, peer, entry.player);
      sync(entry.room, now);
      return success;
    }
    if (c.type === "pair") {
      const room = pairs.get(c.token);
      if (
        bound?.player ||
        !room ||
        !advance(room, now) ||
        room.pairing?.token !== c.token
      )
        return fail("association_invalide");
      if (bound && bound.room !== room) {
        forgetTV(bound.room);
        sync(bound.room, now);
      }
      forgetPair(room);
      forgetTV(room);
      if (room.match?.phase === "running") pause(room.match, now);
      const tvToken = token();
      room.tv = { token: tvToken };
      sessions.set(tvToken, { room });
      bind(room, peer);
      sync(room, now);
      return { ok: true, token: tvToken };
    }
    if (c.type === "create") {
      if (
        bound ||
        rooms.size >= 100 ||
        limited(admittedRequests, "create:" + peer.address, now, 10)
      )
        return playerOnly;
      bump(admittedRequests, "create:" + peer.address, now, 60_000);
      let code: string;
      do {
        code = String(randomInt(1_000_000)).padStart(6, "0");
      } while (rooms.has(code));
      const room: Room = {
        code,
        invite: token(),
        players: new Map(),
        host: "",
        hostAt: null,
        privacy: c.privacy,
        locked: false,
        game: "demo",
        match: null,
        revision: 0,
        lobbyEpoch: 0,
        lobbyReady: new Set(),
        locale: c.locale ?? "fr",
        idleSince: null,
        offlineSince: null,
        warning: false,
      };
      rooms.set(code, room);
      invites.set(room.invite, room);
      const p = addPlayer(room, peer, c.name, "member", attempt);
      room.host = p.id;
      sync(room, now);
      return { ok: true, token: p.token };
    }
    if (c.type === "join") {
      if (bound) return playerOnly;
      const guest = "guest:" + attempt;
      const network = "net:" + peer.address;
      const retry =
        limited(attempts, guest, now, 3) ?? limited(attempts, network, now, 30);
      if (retry) return fail("attendre", retry);
      const room = c.code ? rooms.get(c.code) : invites.get(c.invite!);
      const permittedPin =
        room?.privacy.mode === "approval" ||
        (c.pin?.length === 4 &&
          /^\d{4}$/.test(c.pin) &&
          room?.privacy.mode !== undefined &&
          timingSafeEqual(Buffer.from(c.pin), Buffer.from(room.privacy.pin)));
      if (!room || !advance(room, now) || !permittedPin) {
        bump(attempts, guest, now, timings.pinBlock);
        const row = attempts.get(guest);
        if (row?.count === 3) row.until = now + timings.pinBlock;
        bump(attempts, network, now, timings.pinBlock);
        return fail(
          "acces_invalide",
          limited(attempts, guest, now, 3) ??
            limited(attempts, network, now, 30),
        );
      }
      const key = "admit:" + room.invite + ":" + attempt;
      const pending = [...room.players.values()].some(
        (p) => p.attempt === attempt,
      );
      if (
        room.locked ||
        pending ||
        members(room).length >= (registry.get(room.game)?.max ?? 12) ||
        room.players.size >= 24 ||
        (ongoing(room) && !ongoing(room)?.game.lateEntry?.available()) ||
        limited(admittedRequests, key, now, 1)
      )
        return fail("admission_indisponible");
      if (
        [...room.players.values()].some(
          (p) => normalize(p.name) === normalize(c.name),
        )
      )
        return fail("pseudo_pris");
      attempts.delete(guest);
      bump(admittedRequests, key, now, timings.pinBlock);
      const p = addPlayer(
        room,
        peer,
        c.name,
        room.privacy.mode === "pin" ? "member" : "pending",
        attempt,
      );
      sync(room, now);
      return { ok: true, token: p.token };
    }
    const room = bound?.room;
    const p = bound?.player;
    if (!room || !p || p.status !== "member" || p.peer !== peer)
      return playerOnly;
    const host = p.id === room.host;
    const match = room.match;
    let reply: RoomReply = success;
    switch (c.type) {
      case "rename":
        if (!available(p) || ongoing(room) || room.lobbyReady.has(p.id))
          return playerOnly;
        if (
          [...room.players.values()].some(
            (other) =>
              other.id !== p.id && normalize(other.name) === normalize(c.name),
          )
        )
          return fail("pseudo_pris");
        p.name = c.name;
        break;
      case "lobbyReady":
        if (!available(p) || c.epoch !== room.lobbyEpoch || ongoing(room))
          return playerOnly;
        if (c.ready) room.lobbyReady.add(p.id);
        else room.lobbyReady.delete(p.id);
        break;
      case "visible":
        p.visible = c.visible;
        if (!c.visible) {
          room.lobbyReady.delete(p.id);
          match?.ready.delete(p.id);
          if (
            match?.phase === "running" &&
            (host || match.game.required().includes(p.id))
          )
            pause(match, now);
        }
        break;
      case "acceptHost":
        if (
          !available(p) ||
          host ||
          room.offer?.id !== c.offer ||
          (room.offer.player !== undefined && room.offer.player !== p.id)
        )
          return playerOnly;
        room.host = p.id;
        room.hostAt = null;
        room.offer = undefined;
        break;
      case "pause":
        if (match?.id !== c.match || match.phase !== "running")
          return playerOnly;
        pause(match, now);
        break;
      case "ready":
        if (
          match?.id !== c.match ||
          match.epoch !== c.epoch ||
          match.phase !== "paused" ||
          !available(p) ||
          !match.game.required().includes(p.id)
        )
          return playerOnly;
        if (c.ready) match.ready.add(p.id);
        else match.ready.delete(p.id);
        break;
      case "sabotage": {
        if (
          match?.id !== c.match ||
          match.epoch !== c.epoch ||
          match.phase !== "running" ||
          !available(p)
        )
          return playerOnly;
        if (!available(room.players.get(c.target)))
          return fail("cible_indisponible");
        const result = match.game.sabotage?.(p.id, c.target);
        if (!result) return playerOnly;
        if (result !== "ok") return fail(result);
        break;
      }
      case "action":
        if (
          match?.id !== c.match ||
          match.epoch !== c.epoch ||
          match.phase !== "running" ||
          !available(p) ||
          !match.game.action(p.id, c.action, (match.endsAt ?? now) - now)
        )
          return playerOnly;
        break;
      case "touch":
        break;
      case "leave":
        remove(room, p, now, "removed");
        break;
      default:
        if (!host || !available(p)) return playerOnly;
        switch (c.type) {
          case "admit": {
            const candidate = room.players.get(c.player);
            if (candidate?.status !== "pending") return playerOnly;
            if (!c.approve) {
              admittedRequests.set(
                "admit:" + room.invite + ":" + candidate.attempt,
                { count: 1, until: now + timings.pinBlock },
              );
              remove(room, candidate, now, "refused");
              break;
            }
            if (
              room.locked ||
              members(room).length >= (registry.get(room.game)?.max ?? 12) ||
              (ongoing(room) && !ongoing(room)?.game.lateEntry?.available())
            )
              return playerOnly;
            candidate.status = "member";
            ongoing(room)?.game.lateEntry?.add(candidate.id);
            break;
          }
          case "settings":
            for (const candidate of room.players.values())
              if (candidate.status === "pending")
                remove(room, candidate, now, "refused");
            room.privacy = c.privacy;
            break;
          case "lock":
            room.locked = c.locked;
            break;
          case "offer": {
            const candidate = room.players.get(c.player);
            if (
              candidate?.status !== "member" ||
              candidate === p ||
              !available(candidate)
            )
              return playerOnly;
            room.offer = { id: randomUUID(), player: candidate.id };
            break;
          }
          case "pairing": {
            forgetPair(room);
            const pairing = token();
            room.pairing = { token: pairing, expires: now + timings.pairing };
            pairs.set(pairing, room);
            reply = { ok: true, pairing };
            break;
          }
          case "unpair":
            forgetPair(room);
            forgetTV(room);
            break;
          case "select":
            if (
              !registry.has(c.game) ||
              (ongoing(room) && !ongoing(room)?.game.lateEntry?.available())
            )
              return playerOnly;
            if (room.game !== c.game) resetLobby(room);
            room.game = c.game;
            break;
          case "locale":
            if (ongoing(room)) return playerOnly;
            if (c.market && marketLanguage[c.market] !== c.locale)
              return playerOnly;
            if (room.locale !== c.locale || room.market !== c.market)
              resetLobby(room);
            room.market = c.market;
            room.locale = c.locale;
            break;
          case "remove": {
            const candidate = room.players.get(c.player);
            if (!candidate || candidate === p) return playerOnly;
            remove(
              room,
              candidate,
              now,
              candidate.status === "pending" ? "refused" : "removed",
            );
            break;
          }
          case "stop":
            if (
              match?.id !== c.match ||
              (match.phase !== "running" && match.phase !== "paused")
            )
              return playerOnly;
            finish(match, "interrupted");
            break;
          case "returnToLobby":
            if (
              match?.id !== c.match ||
              (match.phase !== "finished" && match.phase !== "interrupted")
            )
              return playerOnly;
            room.match = null;
            resetLobby(room);
            break;
          case "close":
            close(room);
            return success;
        }
    }
    if (c.type !== "visible" && room.idleSince !== null) room.idleSince = now;
    sync(room, now);
    return reply;
  }
  return {
    command,
    disconnect(peer: Peer) {
      const bound = bindings.get(peer);
      if (!bound) return;
      bindings.delete(peer);
      const { room, player: p } = bound;
      const now = clock();
      if (p) {
        p.peer = undefined;
        room.lobbyReady.delete(p.id);
        p.visible = false;
        room.match?.ready.delete(p.id);
        if (p.id === room.host) {
          room.hostAt = now + timings.hostRecovery;
          room.offer = undefined;
        } else if (room.offer?.player === p.id) room.offer = undefined;
      } else if (room.tv) room.tv.peer = undefined;
      sync(room, now);
    },
    tick() {
      const now = clock();
      for (const store of [attempts, admittedRequests])
        for (const [key, value] of store)
          if (value.until <= now) store.delete(key);
      for (const room of rooms.values()) advance(room, now);
    },
  };
}
