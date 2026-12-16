import { describe, expect, it } from "vitest";
import {
  timings,
  type RoomCommand,
  type RoomReply,
  type Snapshot,
} from "@sofa/shared/rooms";
import { quizItemIds, quizStageMs } from "@sofa/shared/quiz";
import { createRoomEngine } from "../apps/server/src/engine/rooms";

type Actor = ReturnType<ReturnType<typeof fixture>["actor"]>;
function vote(player: Actor, ready = true, epoch = player.room.lobbyEpoch) {
  return player.submit({ type: "lobbyReady", ready, epoch });
}
function startTogether(
  host: Actor,
  guests: Actor[],
  locale: "fr" | "en" = "fr",
) {
  expect(host.submit({ type: "locale", locale }).ok).toBe(true);
  for (const p of guests) expect(vote(p).ok).toBe(true);
  return vote(host);
}
it("synchronise les votes, refuse les votes TV et obsolètes et démarre une seule fois", () => {
  const { host, actor, join, pair, match } = fixture();
  const jo = actor(),
    tv = actor();
  const token = join(jo, "Jo");
  pair(tv);
  const epoch = host.room.lobbyEpoch;
  expect(vote(tv).ok).toBe(false);
  expect(vote(jo).ok).toBe(true);
  expect(vote(jo).ok).toBe(true);
  expect(tv.room.lobbyReady).toEqual([jo.self.id]);
  expect(vote(jo, false).ok).toBe(true);
  expect(vote(host).ok).toBe(true);
  expect(host.room.match).toBeNull();
  expect(jo.submit({ type: "locale", locale: "en" }).ok).toBe(false);
  host.submit({ type: "select", game: "quiz-sabotage" });
  expect(tv.room.lobbyReady).toEqual([]);
  expect(vote(jo, true, epoch).ok).toBe(false);
  vote(jo);
  jo.disconnect();
  const back = actor();
  back.submit({ type: "restore", token });
  expect(tv.room.lobbyReady).toEqual([]);
  vote(back);
  back.submit({ type: "visible", visible: false });
  back.submit({ type: "visible", visible: true });
  expect(tv.room.lobbyReady).toEqual([]);
  const current = host.room.lobbyEpoch;
  vote(host, true, current);
  vote(back, true, current);
  const id = match().id;
  expect(match().phase).toBe("running");
  expect(vote(host, true, current).ok).toBe(false);
  expect(match().id).toBe(id);
  expect(tv.room.lobbyReady).toEqual([]);
});
it("attend la TV et tous les membres admis, même arrivés après le premier vote", () => {
  const { host, actor, join, pair, match } = fixture();
  const jo = actor(),
    sam = actor();
  join(jo, "Jo");
  vote(host);
  vote(jo);
  expect(host.room.match).toBeNull();
  join(sam, "Sam");
  pair(actor());
  expect(host.room.match).toBeNull();
  vote(sam);
  expect(match().phase).toBe("running");
});
function fixture(
  testItems = false,
  directMiniGame = false,
  miniRewards = false,
) {
  let now = 1_000_000;
  const engine = createRoomEngine(() => now, undefined, {
    testItems,
    directMiniGame,
    miniRewards,
  });
  let number = 0;
  function actor(address = "lan") {
    let latest: Snapshot | undefined;
    const peer = {
      address,
      send: (snapshot: Snapshot) => {
        latest = snapshot;
      },
    };
    const attempt = "actor-" + ++number;
    return {
      submit: (command: RoomCommand) => engine.command(peer, command, attempt),
      disconnect: () => engine.disconnect(peer),
      get snapshot() {
        return latest;
      },
      get room() {
        if (latest?.kind !== "player" && latest?.kind !== "tv")
          throw Error("missing room");
        return latest.room;
      },
      get self() {
        if (latest?.kind !== "player") throw Error("missing player");
        return latest.self;
      },
    };
  }
  const jump = (ms: number) => {
    now += ms;
    engine.tick();
  };
  const get = (reply: RoomReply, key: "token" | "pairing") => {
    if (!reply.ok || !reply[key]) throw Error("missing credential");
    return reply[key];
  };
  const host = actor();
  const hostToken = get(
    host.submit({
      type: "create",
      name: "Hôte",
      privacy: { mode: "pin", pin: "0007" },
    }),
    "token",
  );
  const join = (p: ReturnType<typeof actor>, name: string) =>
    get(
      p.submit({ type: "join", code: host.room.code, pin: "0007", name }),
      "token",
    );
  const pair = (p: ReturnType<typeof actor>) => {
    const pairing = get(host.submit({ type: "pairing" }), "pairing");
    return {
      pairing,
      token: get(p.submit({ type: "pair", token: pairing }), "token"),
    };
  };
  function match() {
    const m = host.room.match;
    if (!m) throw Error("missing match");
    return m;
  }
  return { actor, jump, host, hostToken, get, join, pair, match };
}

describe("moteur multijoueur", () => {
  it("conserve douze silhouettes distinctes après reconnexion et réutilise la place libérée", () => {
    const { host, actor, join, pair } = fixture();
    const tv = actor();
    pair(tv);
    const guest = actor();
    const token = join(guest, "Ben");
    for (let i = 2; i < 12; i++) join(actor(), "Candidat " + i);
    const ids = () => tv.room.players.map((p) => p.silhouette);
    const before = ids();
    expect(host.room.players.map((p) => p.silhouette)).toEqual(before);
    expect(new Set(before).size).toBe(12);
    guest.disconnect();
    const back = actor();
    expect(back.submit({ type: "restore", token }).ok).toBe(true);
    expect(ids()).toEqual(before);
    expect(back.submit({ type: "leave", confirmed: true }).ok).toBe(true);
    join(actor(), "Sarah");
    expect(ids().at(-1)).toBe(before[1]);
    expect(new Set(ids()).size).toBe(12);
  });

  it("applique le blocage de 30 secondes au troisième échec et préserve le réseau partagé", () => {
    const { host, actor, jump } = fixture();
    const guest = actor();
    const wrong = {
      type: "join",
      code: host.room.code,
      name: "Jo",
      pin: "0001",
    } as const;
    expect(guest.submit(wrong).ok).toBe(false);
    jump(7000);
    expect(guest.submit(wrong).ok).toBe(false);
    const blocked = guest.submit(wrong);
    expect(blocked).toMatchObject({ ok: false, retryAt: 1_037_000 });
    const correct = { ...wrong, pin: "0007" };
    expect(actor().submit({ ...correct, name: "Zoé" }).ok).toBe(true);
    jump(timings.pinBlock - 1);
    expect(guest.submit(correct).ok).toBe(false);
    jump(1);
    expect(guest.submit(correct).ok).toBe(true);
  });

  it("isole l’admission, le PIN, les capacités et les projections entre salons", () => {
    const { actor, host, pair } = fixture();
    host.submit({ type: "settings", privacy: { mode: "both", pin: "0007" } });
    const outsider = actor(),
      candidate = actor(),
      tv = actor();
    outsider.submit({
      type: "create",
      name: "Autre hôte",
      privacy: { mode: "approval" },
    });
    const { pairing } = pair(tv);
    expect(actor().submit({ type: "pair", token: pairing }).ok).toBe(false);
    candidate.submit({
      type: "join",
      invite: host.room.invite,
      pin: "0007",
      name: "Jo",
    });
    expect(candidate.snapshot).toEqual({ kind: "pending" });
    const approval = host.self.host!.pending[0];
    expect(
      outsider.submit({ type: "admit", player: approval.id, approve: true }).ok,
    ).toBe(false);
    expect(
      tv.submit({ type: "admit", player: approval.id, approve: true }).ok,
    ).toBe(false);
    expect(JSON.stringify(tv.snapshot)).not.toMatch(/0007|pending|contributed/);
    expect(
      host.submit({ type: "admit", player: approval.id, approve: true }).ok,
    ).toBe(true);
    expect(candidate.self.host).toBeUndefined();
    expect(
      actor().submit({
        type: "join",
        code: host.room.code,
        pin: "0007",
        name: "  ＪＯ  ",
      }).ok,
    ).toBe(false);
    expect(host.submit({ type: "close", confirmed: true }).ok).toBe(true);
    expect(candidate.snapshot).toEqual({ kind: "ended", reason: "closed" });
    expect(tv.snapshot).toEqual({ kind: "ended", reason: "closed" });
    expect(outsider.room.players).toHaveLength(1);
  });

  it("gèle le temps, annule le compte à rebours, restaure l’identité et rejette les actions obsolètes", () => {
    const { actor, host, pair, join, jump, match } = fixture();
    const p = actor(),
      tv = actor();
    const session = join(p, "Jo");
    const id = p.self.id;
    const { token: tvToken } = pair(tv);
    expect(startTogether(host, [p]).ok).toBe(true);
    const original = match();
    expect(
      p.submit({
        type: "action",
        match: original.id,
        epoch: original.epoch,
        action: "signal",
      }).ok,
    ).toBe(true);
    expect(host.self.view?.contributed).toBe(false);
    expect(tv.room.match?.view.score).toBe(1);
    expect(JSON.stringify(tv.snapshot)).not.toContain("contributed");
    jump(12_000);
    p.disconnect();
    const paused = match();
    expect(paused).toMatchObject({ phase: "paused", remaining: 48_000 });
    host.submit({ type: "lock", locked: true });
    const next = actor();
    expect(next.submit({ type: "restore", token: session }).ok).toBe(true);
    expect(next.self.id).toBe(id);
    expect(next.self.view?.contributed).toBe(true);
    const confirm = (ready: boolean) =>
      ({
        type: "ready",
        match: paused.id,
        epoch: paused.epoch,
        ready,
      }) as const;
    host.submit(confirm(true));
    next.submit(confirm(true));
    jump(timings.resume - 1);
    expect(match().phase).toBe("paused");
    next.submit(confirm(false));
    jump(1);
    expect(match().resumeAt).toBeNull();
    tv.disconnect();
    next.submit(confirm(true));
    expect(match().resumeAt).toBeNull();
    const newTV = actor();
    newTV.submit({ type: "restore", token: tvToken });
    jump(timings.resume);
    expect(match().phase).toBe("running");
    expect(
      next.submit({
        type: "action",
        match: original.id,
        epoch: original.epoch,
        action: "signal",
      }).ok,
    ).toBe(false);
    jump(47_999);
    expect(match().phase).toBe("running");
    jump(1);
    expect(match().phase).toBe("finished");
    expect(startTogether(host, [next]).ok).toBe(true);
    expect(match().id).not.toBe(original.id);
  });

  it("assure un transfert atomique après trois minutes et le retour de l’ancien hôte", () => {
    const { actor, host, hostToken, join, jump } = fixture();
    const p = actor(),
      q = actor();
    join(p, "Jo");
    join(q, "Sam");
    host.disconnect();
    jump(timings.hostRecovery - 1);
    expect(p.self.offer).toBeUndefined();
    jump(1);
    const offer = p.self.offer!;
    expect(p.submit({ type: "acceptHost", offer }).ok).toBe(true);
    expect(q.submit({ type: "acceptHost", offer }).ok).toBe(false);
    const old = actor();
    old.submit({ type: "restore", token: hostToken });
    expect(old.self.host).toBeUndefined();
    p.submit({ type: "offer", player: old.self.id });
    expect(old.submit({ type: "acceptHost", offer: old.self.offer! }).ok).toBe(
      true,
    );
    expect(old.room.players.filter((x) => x.host)).toHaveLength(1);
    expect(p.self.host).toBeUndefined();
  });

  it("avertit à dix minutes, réinitialise au maintien et ferme quinze minutes après la dernière connexion", () => {
    const { actor, host, join, jump } = fixture();
    const p = actor();
    join(p, "Jo");
    const invite = host.room.invite;
    jump(timings.idleWarning - 1);
    expect(p.room.idleAt).toBeNull();
    jump(1);
    expect(p.room.idleAt).not.toBeNull();
    p.submit({ type: "touch" });
    expect(p.room.idleAt).toBeNull();
    jump(timings.idleWarning);
    expect(p.room.idleAt).not.toBeNull();
    host.disconnect();
    p.disconnect();
    jump(timings.idleClose - 1);
    expect(
      actor().submit({ type: "join", invite, pin: "0007", name: "Sam" }).ok,
    ).toBe(true);
  });

  it("ferme à quinze minutes et ne ferme pas une partie en pause avec des joueurs connectés", () => {
    const { actor, host, join, pair, jump, match } = fixture();
    const p = actor(),
      tv = actor();
    join(p, "Jo");
    pair(tv);
    startTogether(host, [p]);
    p.submit({ type: "pause", match: match().id });
    jump(timings.idleClose * 2);
    expect(match().phase).toBe("paused");
    host.submit({ type: "stop", match: match().id, confirmed: true });
    jump(timings.idleClose - 1);
    expect(p.room.idleAt).not.toBeNull();
    jump(1);
    expect(p.snapshot).toEqual({ kind: "ended", reason: "closed" });
  });
  it("révoque le contrôleur précédent et les jetons à la fermeture", () => {
    const { actor, host, join, pair, jump } = fixture();
    const guest = actor(),
      duplicate = actor(),
      tv = actor();
    const session = join(guest, "Jo");
    const id = guest.self.id;
    const invitation = host.room.invite;
    const { token } = pair(tv);
    expect(duplicate.submit({ type: "restore", token: session }).ok).toBe(true);
    expect(duplicate.self.id).toBe(id);
    expect(guest.snapshot).toEqual({ kind: "ended", reason: "replaced" });
    expect(guest.submit({ type: "touch" }).ok).toBe(false);
    guest.disconnect();
    expect(duplicate.room.players.find((p) => p.id === id)?.available).toBe(
      true,
    );
    host.disconnect();
    duplicate.disconnect();
    tv.disconnect();
    jump(timings.idleClose);
    expect(actor().submit({ type: "restore", token: session }).ok).toBe(false);
    expect(actor().submit({ type: "restore", token }).ok).toBe(false);
    expect(
      actor().submit({
        type: "join",
        invite: invitation,
        pin: "0007",
        name: "Sam",
      }).ok,
    ).toBe(false);
  });

  it("révoque une demande refusée et limite les nouvelles demandes", () => {
    const { actor, host, get, jump } = fixture();
    host.submit({ type: "settings", privacy: { mode: "approval" } });
    const p = actor();
    const request = { type: "join", code: host.room.code, name: "Jo" } as const;
    const token = get(p.submit(request), "token");
    const id = host.self.host!.pending[0].id;
    host.submit({ type: "admit", player: id, approve: false });
    expect(p.snapshot).toEqual({ kind: "ended", reason: "refused" });
    expect(actor().submit({ type: "restore", token }).ok).toBe(false);
    expect(p.submit(request).ok).toBe(false);
    jump(timings.pinBlock);
    expect(p.submit(request).ok).toBe(true);
  });

  it("transfère un écran Cast connecté vers un autre salon avec un jeton neuf", () => {
    const { actor, host, get, pair } = fixture();
    const tv = actor();
    const otherHost = actor();
    const original = pair(tv);
    otherHost.submit({
      type: "create",
      name: "Autre hôte",
      privacy: { mode: "approval" },
    });
    const newPair = get(otherHost.submit({ type: "pairing" }), "pairing");
    expect(host.submit({ type: "pair", token: newPair }).ok).toBe(false);
    expect(tv.submit({ type: "pair", token: original.pairing }).ok).toBe(false);
    expect(host.room.tv).toBe(true);
    expect(tv.submit({ type: "pair", token: newPair }).ok).toBe(true);
    expect(host.room.tv).toBe(false);
    expect(otherHost.room.tv).toBe(true);
    expect(tv.room.code).toBe(otherHost.room.code);
    expect(actor().submit({ type: "restore", token: original.token }).ok).toBe(
      false,
    );
  });

  it("arbitre les questions du quiz, préserve le chrono et révèle le score une seule fois", () => {
    const { actor, host, join, pair, jump, match } = fixture();
    const player = actor();
    const tv = actor();
    const playerToken = join(player, "Jo Quiz");
    pair(tv);
    expect(host.submit({ type: "select", game: "quiz-sabotage" }).ok).toBe(
      true,
    );
    expect(startTogether(host, [player], "en").ok).toBe(true);

    const introduction = match();
    expect(introduction.view).toMatchObject({ stage: "intro", question: "" });
    expect(host.self.view?.options).toEqual([]);
    expect(
      player.submit({
        type: "action",
        match: introduction.id,
        epoch: introduction.epoch,
        action: "wd-geo-Q1490:1",
      }).ok,
    ).toBe(false);
    jump(quizStageMs.intro);
    jump(quizStageMs.reading);
    const first = match();
    const presenter = first.view.presenter;
    expect(["Vince Volt", "Jojo Boom"]).toContain(presenter);
    expect(tv.room.match?.view.presenter).toBe(presenter);
    const returnToLobby = { type: "returnToLobby", match: first.id } as const;
    expect(host.submit(returnToLobby).ok).toBe(false);
    const answer = {
      type: "action",
      match: first.id,
      epoch: first.epoch,
      action: "wd-geo-Q1490:1",
    } as const;
    expect(first.view).toMatchObject({
      locale: "en",
      stage: "question",
      number: 1,
    });
    expect(tv.room.match?.view).not.toHaveProperty("correct");
    expect(tv.room.match?.view).not.toHaveProperty("options");
    expect(host.self.view?.selected).toBeNull();
    expect(player.submit({ ...answer, action: "wd-geo-Q1490:99" }).ok).toBe(
      false,
    );
    expect(player.submit(answer).ok).toBe(true);
    expect(player.submit({ ...answer, action: "wd-geo-Q1490:0" }).ok).toBe(
      false,
    );
    expect(host.self.view?.selected).toBeNull();
    expect(player.self.view?.selected).toBe("wd-geo-Q1490:1");
    expect(tv.submit(answer).ok).toBe(false);

    jump(5_000);
    player.disconnect();
    expect(match()).toMatchObject({ phase: "paused", remaining: 15_000 });
    jump(90_000);
    const returning = actor();
    expect(returning.submit({ type: "restore", token: playerToken }).ok).toBe(
      true,
    );
    expect(returning.room.match?.view.presenter).toBe(presenter);
    expect(returning.self.view?.selected).toBe("wd-geo-Q1490:1");
    const ready = {
      type: "ready",
      match: first.id,
      epoch: match().epoch,
      ready: true,
    } as const;
    host.submit(ready);
    returning.submit(ready);
    jump(timings.resume + 14_999);
    expect(match().view).not.toHaveProperty("correct");
    jump(1);
    expect(match().view.stage).toBe("suspense");
    expect(match().view).not.toHaveProperty("correct");
    jump(quizStageMs.suspense);
    expect(match().view).toMatchObject({
      stage: "reveal",
      correct: { label: "Japan" },
      ranking: [
        { player: returning.self.id, score: 2 },
        { player: host.self.id, score: 0 },
      ],
    });
    expect(returning.self.view?.gain).toEqual({
      points: 2,
      rapid: true,
      multiplied: false,
    });
    expect(host.self.view?.gain).toMatchObject({ points: 0 });
    expect(tv.room.match?.view).not.toHaveProperty("gain");
    expect(host.submit({ ...answer, epoch: match().epoch }).ok).toBe(false);

    jump(quizStageMs.reveal);
    jump(quizStageMs.reading);
    expect(match().view.presenter).toBe(presenter);
    expect(match().view).toMatchObject({ stage: "question", number: 2 });
    expect(match().view).not.toHaveProperty("correct");
    expect(host.submit(answer).ok).toBe(false);
    expect(returning.self.view?.selected).toBeNull();
    expect(returning.self.view).not.toHaveProperty("gain");
    jump(20_000);
    jump(quizStageMs.suspense);
    expect(match().view).toMatchObject({ stage: "reveal", number: 2 });
    jump(quizStageMs.reveal);
    jump(quizStageMs.reading);
    jump(20_000);
    jump(quizStageMs.suspense);
    expect(match().view).toMatchObject({ stage: "reveal", number: 3 });
    jump(quizStageMs.reveal - 1);
    expect(match().view).not.toHaveProperty("draw");
    jump(1);
    expect(match().view).toMatchObject({ stage: "wheel", number: 3 });
    const draw = match().view.draw;
    expect(draw).toEqual({
      game: expect.any(String),
      seed: expect.any(Number),
    });
    expect(tv.room.match?.view.draw).toEqual(draw);
    expect(returning.room.match?.view.draw).toEqual(draw);
    expect(match().view).not.toHaveProperty("correct");
    jump(quizStageMs.wheel - 1);
    expect(match().view.stage).toBe("wheel");
    jump(1);
    expect(match().view).toMatchObject({ stage: "countdown", draw });
    jump(2_999);
    expect(match().view.stage).toBe("countdown");
    jump(1);
    expect(match().view).toMatchObject({ stage: "mini", draw });
    jump(8_000);
    expect(host.submit({ type: "pause", match: first.id }).ok).toBe(true);
    const restart = { ...ready, epoch: match().epoch };
    host.submit(restart);
    returning.submit(restart);
    jump(timings.resume);
    expect(match()).toMatchObject({
      phase: "running",
      remaining: 18_000,
      view: { stage: "mini", draw },
    });
    jump(18_000);
    expect(match().view).toMatchObject({ stage: "interlude" });
    expect(host.self.view?.sabotage).toMatchObject({ held: false });
    jump(5_000);
    jump(quizStageMs.reading);
    expect(match().view).toMatchObject({ stage: "question", number: 4 });
    expect(match().view).not.toHaveProperty("draw");
    jump(20_000);
    jump(quizStageMs.suspense);
    expect(match().view).toMatchObject({ stage: "reveal", number: 4 });
    jump(quizStageMs.reveal);
    expect(match()).toMatchObject({
      phase: "finished",
      view: { ranking: [{ score: 2 }, { score: 0 }] },
    });
    expect(returning.submit(returnToLobby).ok).toBe(false);
    expect(host.submit(returnToLobby).ok).toBe(true);
    expect(tv.room.match).toBeNull();
    expect(returning.room.match).toBeNull();
    expect(tv.room.tv).toBe(true);
  });
  it("réserve la cible atomiquement et applique le Perturbateur à la question suivante", () => {
    const { actor, host, join, pair, jump, match } = fixture(true);
    const target = actor();
    const rival = actor();
    const tv = actor();
    join(target, "Cible");
    join(rival, "Concurrent");
    pair(tv);
    host.submit({ type: "select", game: "quiz-sabotage" });
    expect(startTogether(host, [target, rival], "en").ok).toBe(true);
    const fire = () =>
      ({
        type: "sabotage",
        match: match().id,
        epoch: match().epoch,
        target: target.self.id,
      }) as const;
    expect(host.submit(fire()).ok).toBe(false);
    for (const ms of [
      quizStageMs.intro,
      ...Array(3)
        .fill([
          quizStageMs.reading,
          quizStageMs.question,
          quizStageMs.suspense,
          quizStageMs.reveal,
        ])
        .flat(),
      quizStageMs.wheel,
      3_000,
      18_000,
    ])
      jump(ms);
    expect(match()).toMatchObject({
      remaining: 5_000,
      view: { stage: "interlude" },
    });
    expect(tv.submit(fire()).ok).toBe(false);
    expect(target.submit(fire()).ok).toBe(false);
    expect(host.submit(fire()).ok).toBe(true);
    expect(rival.submit(fire())).toMatchObject({
      ok: false,
      error: "cible_prise",
    });
    expect(rival.self.view?.sabotage).toEqual({
      held: true,
      reserved: [target.self.id],
    });
    expect(host.self.view?.sabotage).toEqual({
      held: false,
      reserved: [],
    });
    expect(tv.room.match?.view).not.toHaveProperty("sabotage");
    const rejectedAtDeadline = { ...fire(), target: host.self.id };
    jump(5_000);
    expect(rival.submit(rejectedAtDeadline).ok).toBe(false);
    expect(match().view.stage).toBe("reading");
    expect(target.self.view?.options).toEqual([]);
    expect(target.self.view?.effect).toBeUndefined();
    jump(quizStageMs.reading);
    expect(match()).toMatchObject({
      remaining: 20_000,
      view: { stage: "question", number: 4 },
    });
    expect(target.self.view?.effect).toBe("disrupt");
    expect(target.self.view?.options).toEqual(host.self.view?.options);
    expect(Array.isArray(target.self.view?.options)).toBe(true);
    expect(rival.self.view?.options).toEqual(host.self.view?.options);
    expect(
      target.submit({
        type: "action",
        match: match().id,
        epoch: match().epoch,
        action: "wd-geo-Q1930:1",
      }).ok,
    ).toBe(true);
  });
  it("attribue une seule récompense privée par victoire, au toucher ou après trois secondes", () => {
    const { actor, host, join, pair, jump, match } = fixture(false, true, true);
    const auto = actor();
    const loser = actor();
    const tv = actor();
    join(auto, "Automatique");
    join(loser, "Échec");
    pair(tv);
    host.submit({ type: "select", game: "quiz-sabotage" });
    expect(startTogether(host, [auto, loser]).ok).toBe(true);
    function play(player: ReturnType<typeof actor>, action: string) {
      return player.submit({
        type: "action",
        match: match().id,
        epoch: match().epoch,
        action,
      }).ok;
    }
    expect(match().view.stage).toBe("countdown");
    jump(quizStageMs.countdown - 1);
    expect(play(host, "mini-win")).toBe(false);
    jump(1);
    expect(play(host, "open-reward")).toBe(false);
    expect(play(host, "mini-win")).toBe(true);
    expect(play(auto, "mini-win")).toBe(true);
    jump(8000);
    expect(match().view.stage).toBe("mini");
    const epoch = match().epoch;
    expect(play(loser, "mini-loss")).toBe(true);
    expect(match().epoch).toBe(epoch + 1);
    expect(play(loser, "mini-win")).toBe(false);

    expect(match().view.stage).toBe("reward");
    expect(host.self.view?.reward).toEqual({ item: null });
    expect(loser.self.view?.reward).toBeUndefined();
    expect(play(loser, "open-reward")).toBe(false);
    expect(play(tv, "open-reward")).toBe(false);
    expect(play(host, "open-reward")).toBe(true);
    const drawn = host.self.view?.inventory;
    expect(quizItemIds).toContain(drawn);
    expect(play(host, "open-reward")).toBe(true);
    expect(host.self.view?.inventory).toBe(drawn);
    expect(tv.room.match?.view).not.toHaveProperty("reward");

    jump(2_999);
    expect(auto.self.view?.inventory).toBeUndefined();
    jump(1);
    expect(match().view.stage).toBe("rewardReveal");
    expect(quizItemIds).toContain(auto.self.view?.inventory);
    expect(host.self.view?.inventory).toBe(drawn);
    expect(loser.self.view?.inventory).toBeUndefined();
    jump(quizStageMs.rewardReveal - 1);
    expect(match().view.stage).toBe("rewardReveal");
    jump(1);
    expect(match().view.stage).toBe("interlude");
    expect(auto.self.view?.reward).toBeUndefined();
    expect(quizItemIds).toContain(auto.self.view?.inventory);
    expect(play(auto, "open-reward")).toBe(false);
  });

  it.each([true, false])(
    "enchaîne dès le dernier résultat et le dernier toucher (%s)",
    (win) => {
      const { actor, host, join, pair, match, jump } = fixture(
        false,
        true,
        true,
      );
      const other = actor();
      join(other, "Autre");
      pair(actor());
      host.submit({ type: "select", game: "quiz-sabotage" });
      startTogether(host, [other]);
      jump(quizStageMs.countdown);
      const play = (p: typeof host, action: string) =>
        p.submit({
          type: "action",
          match: match().id,
          epoch: match().epoch,
          action,
        });
      expect(play(host, win ? "mini-win" : "mini-loss").ok).toBe(true);
      expect(match().view.stage).toBe("mini");
      expect(play(other, "mini-loss").ok).toBe(true);
      if (win) {
        expect(match().view.stage).toBe("reward");
        expect(play(host, "open-reward").ok).toBe(true);
        expect(match().view.stage).toBe("rewardReveal");
        jump(quizStageMs.rewardReveal);
      }
      expect(match().view.stage).toBe("interlude");
    },
  );
  it("démarre la recette au mini-jeu puis conserve les quatre choix sur la question suivante", () => {
    const { actor, host, join, pair, jump, match } = fixture(true, true);
    const target = actor();
    const tv = actor();
    join(target, "Cible");
    pair(tv);
    host.submit({ type: "select", game: "quiz-sabotage" });
    expect(startTogether(host, [target], "en").ok).toBe(true);
    expect(match()).toMatchObject({
      remaining: 3000,
      view: { stage: "countdown", number: 3 },
    });
    expect(tv.room.match?.view.stage).toBe("countdown");
    jump(quizStageMs.countdown);
    expect(match()).toMatchObject({
      remaining: 18_000,
      view: { stage: "mini", number: 3 },
    });
    jump(18_000);
    expect(
      host.submit({
        type: "sabotage",
        match: match().id,
        epoch: match().epoch,
        target: target.self.id,
      }).ok,
    ).toBe(true);
    jump(5_000);
    expect(match().view.stage).toBe("reading");
    expect(target.self.view?.options).toEqual([]);
    expect(target.self.view?.effect).toBeUndefined();
    jump(quizStageMs.reading);
    expect(match()).toMatchObject({
      remaining: 20_000,
      view: { stage: "question", number: 4 },
    });
    expect(target.self.view?.options).toEqual(
      expect.arrayContaining(
        ["Armenia", "Canada", "Algeria", "North Korea"].map((label) =>
          expect.objectContaining({ label }),
        ),
      ),
    );
    expect(target.self.view?.effect).toBe("disrupt");
    expect(tv.room.match?.view).not.toHaveProperty("effect");
  });
});

it("masque les choix pendant 4 s et mesure le bonus uniquement après ouverture", () => {
  const { host, actor, join, pair, jump, match } = fixture();
  const jo = actor(),
    tv = actor();
  join(jo, "Jo");
  pair(tv);
  host.submit({ type: "select", game: "quiz-sabotage" });
  startTogether(host, [jo]);
  jump(quizStageMs.intro);
  expect(tv.room.match?.view).toMatchObject({
    stage: "reading",
    question: "Quel pays a pour capitale Tokyo ?",
  });
  const send = (p: typeof host, epoch = match().epoch) =>
    p.submit({
      type: "action",
      match: match().id,
      epoch,
      action: "wd-geo-Q1490:1",
    }).ok;
  const old = match().epoch;
  jump(3999);
  expect(jo.self.view?.options).toEqual([]);
  expect(send(jo)).toBe(false);
  jump(1);
  expect(match().remaining).toBe(20000);
  expect(host.self.view?.options).toHaveLength(4);
  expect(send(jo, old)).toBe(false);
  jump(1999);
  expect(send(jo)).toBe(true);
  jump(1);
  expect(send(host)).toBe(true);
  jump(18000);
  jump(quizStageMs.suspense);
  expect(jo.self.view?.gain).toMatchObject({ points: 2, rapid: true });
  expect(host.self.view?.gain).toMatchObject({ points: 1, rapid: false });
});

it("suspend la lecture sans exposer les réponses pendant la reprise", () => {
  const { host, actor, join, pair, jump, match } = fixture();
  const jo = actor();
  join(jo, "Jo");
  pair(actor());
  host.submit({ type: "select", game: "quiz-sabotage" });
  startTogether(host, [jo]);
  jump(quizStageMs.intro);
  jump(1500);
  host.submit({ type: "pause", match: match().id });
  expect(match().remaining).toBe(2500);
  jump(30000);
  for (const player of [host, jo])
    player.submit({
      type: "ready",
      match: match().id,
      epoch: match().epoch,
      ready: true,
    });
  jump(timings.resume);
  jump(2499);
  expect(match().view.stage).toBe("reading");
  expect(jo.self.view?.options).toEqual([]);
  jump(1);
  expect(match().view.stage).toBe("question");
  expect(match().remaining).toBe(20000);
  expect(jo.self.view?.options).toHaveLength(4);
});

it("réserve le changement de pseudo au joueur avant son vote et le synchronise sans changer son identité", () => {
  const { host, actor, join, pair } = fixture();
  const jo = actor(),
    tv = actor();
  join(jo, "Jo");
  pair(tv);
  const id = host.self.id;
  expect(tv.submit({ type: "rename", name: "TV" }).ok).toBe(false);
  expect(host.submit({ type: "rename", name: "ＪＯ" })).toMatchObject({
    ok: false,
    error: "pseudo_pris",
  });
  expect(host.submit({ type: "rename", name: "Skunk" }).ok).toBe(true);
  expect(host.self.id).toBe(id);
  expect(host.self.host).toBeDefined();
  for (const peer of [jo, tv])
    expect(peer.room.players.find((p) => p.id === id)).toMatchObject({
      name: "Skunk",
      host: true,
    });
  expect(vote(host).ok).toBe(true);
  expect(host.submit({ type: "rename", name: "Autre" }).ok).toBe(false);
  expect(vote(jo).ok).toBe(true);
  expect(jo.submit({ type: "rename", name: "En jeu" }).ok).toBe(false);
});

it("réserve à l’hôte le choix du public et réinitialise les votes quand il change", () => {
  const { host, actor, join } = fixture();
  const jo = actor();
  join(jo, "Jo");
  const us = { type: "locale", locale: "en", market: "US" } as const;
  expect(jo.submit(us).ok).toBe(false);
  expect(host.submit({ ...us, locale: "fr" }).ok).toBe(false);
  expect(host.submit(us).ok).toBe(true);
  expect(jo.room.market).toBe("US");
  vote(jo);
  expect(host.submit({ ...us, market: "GB" }).ok).toBe(true);
  expect(jo.room.lobbyReady).toEqual([]);
  expect(jo.room.market).toBe("GB");
  expect(host.submit({ type: "locale", locale: "en" }).ok).toBe(true);
  expect(jo.room.market).toBeUndefined();
});
