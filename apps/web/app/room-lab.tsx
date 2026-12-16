import { TrialTV, TrialPhone } from "./plateau-cast";
import l from "./lobby.module.css";
import { Icon, Roster, ShowTitle } from "./lobby";
import { Lounge } from "./lounge";
import skin from "./lounge.module.css";

import { QuizGuide } from "./quiz-guide";
import { QuizPhone } from "./quiz-phone";
import { QuizStage } from "./quiz-stage";
import { QuizReward } from "./quiz-reward";
import { ReadingSlots, QuizAnswerOptions } from "./quiz-answer-options";
import { Exchange, SabotagePanel } from "./quiz-interlude";

import { QuizMiniGame, QuizWheel } from "./quiz-mini-game";
import {
  createElement,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { io, type Socket } from "socket.io-client";
import QRCode from "qrcode";
import type {
  Privacy,
  RoomCommand,
  RoomReply,
  Snapshot,
} from "@sofa/shared/rooms";
import {
  connectCast,
  loadSender,
  pairFromLauncher,
  receiveCast,
  sendPairing,
  type Preview,
  type Trial,
} from "./room-cast";
import {
  quizId,
  quizItems,
  personalTime,
  quizStageMs,
  questionDisplayMs,
  quizPrivateView,
  quizPublicView,
  type QuizLocale,
} from "@sofa/shared/quiz";
import styles from "./app.module.css";
import lab from "./room-lab.module.css";

const messages: Record<string, string> = {
  cible_prise: "Cible déjà prise. Ton objet reste disponible.",
  cible_indisponible: "Cette cible n’est plus disponible.",
  objet_indisponible: "Ce tir n’est plus disponible.",
  acces_invalide: "Code de salon ou PIN invalide.",
  admission_indisponible: "Admission indisponible pour le moment.",
  pseudo_pris: "Ce pseudo est déjà utilisé dans le salon.",
  attendre: "Trop de tentatives. Réessayez plus tard.",
  session_invalide: "Cette session a expiré.",
  conditions_lancement:
    "Le salon a changé ou les conditions de lancement ne sont pas réunies.",
  action_interdite: "Cette action est indisponible.",
  association_invalide: "Ce lien TV est expiré ou a déjà été utilisé.",
};

function useInviteQr(link: string) {
  const [qr, setQR] = useState<{ link: string; src: string }>();
  useEffect(() => {
    let current = true;
    if (!link) return;
    void QRCode.toDataURL(link, { width: 400 }).then((data) => {
      if (current) setQR({ link, src: data });
    });
    return () => {
      current = false;
    };
  }, [link]);
  return qr?.link === link ? qr.src : undefined;
}
function formPrivacy(data: FormData): Privacy {
  const mode = data.get("privacy");
  return mode === "pin" || mode === "both"
    ? { mode, pin: String(data.get("pin") ?? "") }
    : { mode: "approval" };
}
function PrivacyFields({
  initial = "approval",
}: {
  initial?: Privacy["mode"];
}) {
  const en =
    (new URLSearchParams(location.search).get("lang") ??
      localStorage.getItem("sofa-language")) === "en";
  const [mode, setMode] = useState(initial);
  return (
    <>
      <label>
        {en ? "Privacy" : "Confidentialité"}
        <select
          name="privacy"
          value={mode}
          onChange={(e) => setMode(e.target.value as Privacy["mode"])}
        >
          <option value="approval">{en ? "Approval" : "Approbation"}</option>
          <option value="pin">PIN</option>
          <option value="both">
            {en ? "PIN and approval" : "PIN et approbation"}
          </option>
        </select>
      </label>
      {mode !== "approval" && (
        <label>
          {en ? "Room PIN" : "PIN du salon"}
          <input name="pin" inputMode="numeric" pattern="[0-9]{4}" required />
        </label>
      )}
    </>
  );
}

export default function RoomLab({ path }: { path: string }) {
  if (
    path === "/jouer" &&
    new URLSearchParams(location.search).get("guide") === "quiz"
  )
    return <QuizGuide standalone />;
  if (
    path === "/hote" &&
    new URLSearchParams(location.search).get("test") === "plateau"
  )
    return <TrialPhone />;
  return <ConnectedRoom path={path} />;
}
function ConnectedRoom({ path }: { path: string }) {
  const editor = useRef<HTMLDialogElement>(null);
  const nickname = useRef<HTMLInputElement>(null);
  const [nameError, setNameError] = useState("");
  const [savingName, setSavingName] = useState(false);
  const settings = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState<Preview | Trial>();
  const query = new URLSearchParams(location.search);
  const en =
    (query.get("lang") ?? localStorage.getItem("sofa-language")) === "en";
  const tv = path === "/tv";
  const hostPage = path === "/hote";
  const castReceiver =
    tv && new URLSearchParams(location.search).get("cast") === "1";
  const key = tv ? "sofa.tv-session" : "sofa.player-session";
  const inviteQuery = new URLSearchParams(location.search).get("invite");
  const castId = import.meta.env.VITE_CAST_RECEIVER_ID as string | undefined;
  const [state, setState] = useState<Snapshot>();
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [tvLink, setTVLink] = useState("");
  const [clock, setClock] = useState(Date.now);
  const offset = useRef(0);
  const connection = useRef<Socket | null>(null);
  const sequence = useRef(0);
  const credential = useRef<string | null>(null);
  const replaced = useRef(false);
  function clearCredential() {
    if (credential.current && localStorage.getItem(key) === credential.current)
      localStorage.removeItem(key);
    credential.current = null;
  }
  const castContext = useRef<Awaited<ReturnType<typeof loadSender>>>(undefined);
  const [castReady, setCastReady] = useState(false);

  const [dismissedQuiz, setDismissedQuiz] = useState<string>();

  function call(command: RoomCommand): Promise<RoomReply> {
    const socket = connection.current;
    if (!socket?.connected)
      return Promise.resolve({ ok: false, error: "connexion" });
    return new Promise((resolve) => {
      socket
        .timeout(4000)
        .emit(
          "room:command",
          { id: ++sequence.current, command },
          (error: Error | null, reply?: RoomReply) => {
            resolve(
              !error && reply ? reply : { ok: false, error: "connexion" },
            );
          },
        );
    });
  }
  async function send(command: RoomCommand) {
    const reply = await call(command);
    if (reply.ok) {
      if (reply.token) {
        credential.current = reply.token;
        replaced.current = false;
        localStorage.setItem(key, reply.token);
      }
      setNotice("");
    } else {
      setNotice(
        (messages[reply.error] ??
          (reply.error === "connexion"
            ? "Connexion interrompue."
            : "Demande refusée.")) +
          (reply.retryAt
            ? ` Réessayer à ${new Date(reply.retryAt).toLocaleTimeString()}.`
            : ""),
      );
    }
    return reply;
  }
  useEffect(() => {
    const bundle = import.meta.env.DEV
      ? "vite-dev"
      : new URL(import.meta.url).pathname.split("/").pop();
    const socket = io("/rooms", {
      auth: { bundle, attempt: localStorage.getItem("sofa.invite-attempt") },
    });
    connection.current = socket;
    let pendingPair = tv
      ? new URLSearchParams(location.hash.slice(1)).get("pair")
      : null;
    const clockTimer = setInterval(() => setClock(Date.now()), 250);
    const visibility = () => {
      if (!tv && credential.current)
        void call({ type: "visible", visible: !document.hidden });
    };
    socket.on("room:hello", async (attempt: string) => {
      localStorage.setItem("sofa.invite-attempt", attempt);
      socket.auth = { attempt, bundle };
      if (pendingPair) {
        const value = pendingPair;
        pendingPair = null;
        history.replaceState(null, "", location.pathname + location.search);
        clearCredential();
        await send({ type: "pair", token: value });
      } else {
        const saved = replaced.current ? null : localStorage.getItem(key);
        if (saved) {
          credential.current = saved;
          const reply = await call({ type: "restore", token: saved });
          if (!reply.ok && reply.error === "session_invalide") {
            clearCredential();
            setState(undefined);
          }
        }
      }
      setReady(true);
      visibility();
    });
    socket.on("room:snapshot", (snapshot: Snapshot) => {
      if (snapshot.kind === "tv" || snapshot.kind === "player")
        offset.current = snapshot.room.serverNow - Date.now();
      if (snapshot.kind === "ended") {
        if (snapshot.reason === "replaced") {
          replaced.current = true;
          credential.current = null;
        } else clearCredential();
      }
      setState(snapshot);
    });
    socket.on("disconnect", () => {
      setReady(false);
      setNotice("Connexion interrompue. Reconnexion en cours…");
    });
    socket.on("connect", () => setNotice(""));
    socket.on("connect_error", (error) => {
      if (error.message === "version_obsolete") {
        const url = new URL(location.href);
        if (url.searchParams.get("refresh") !== bundle && bundle) {
          url.searchParams.set("refresh", bundle);
          location.replace(url);
          return;
        }
        setNotice("Version obsolète. Actualise cette page.");
        return;
      }
      setNotice("Le laboratoire multijoueur est indisponible.");
    });
    document.addEventListener("visibilitychange", visibility);
    const cleanup = castReceiver
      ? receiveCast(
          (token) => {
            setPreview(undefined);
            if (socket.connected) void send({ type: "pair", token });
            else pendingPair = token;
          },
          () => setNotice("Récepteur Google Cast indisponible."),
          setPreview,
        )
      : undefined;
    return () => {
      cleanup?.();
      clearInterval(clockTimer);
      socket.disconnect();
      connection.current = null;
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [tv, key, castReceiver]);
  useEffect(() => {
    if (!castId || tv) return;
    let mounted = true;
    void loadSender(castId).then(
      (context) => {
        if (mounted) {
          castContext.current = context;
          setCastReady(true);
        }
      },
      () => {},
    );
    return () => {
      mounted = false;
    };
  }, [castId, tv]);

  const [launchName] = useState(() =>
    hostPage && query.get("game") === quizId
      ? sessionStorage.getItem("sofa.launch") === quizId
        ? en
          ? "Player 1"
          : "Joueur 1"
        : null
      : null,
  );
  const [launchPending, setLaunchPending] = useState(Boolean(launchName));
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!launchName || !ready || autoStarted.current) return;
    autoStarted.current = true;
    sessionStorage.removeItem("sofa.launch");
    if (credential.current || state) {
      setLaunchPending(false);
      return;
    }
    void createQuizRoom(launchName, { mode: "approval" }).finally(() =>
      setLaunchPending(false),
    );
  }, [launchName, ready, state]);
  async function createQuizRoom(name: string, privacy: Privacy) {
    const reply = await send({
      type: "create",
      name,
      privacy,
      locale: en ? "en" : "fr",
    });
    if (reply.ok && query.get("game") === quizId)
      await send({ type: "select", game: quizId });
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "");
    const pin = String(data.get("pin") ?? "");
    if (hostPage) void createQuizRoom(name, formPrivacy(data));
    else
      void send({
        type: "join",
        name,
        pin,
        ...(inviteQuery
          ? { invite: inviteQuery }
          : { code: String(data.get("code") ?? "") }),
      });
  }
  async function shareLink(url: string) {
    if (navigator.share) {
      try {
        await navigator.share({ url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement("textarea");
        const focused = document.activeElement;
        input.value = url;
        input.readOnly = true;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.append(input);
        input.select();
        try {
          if (!document.execCommand("copy")) throw new Error();
        } finally {
          input.remove();
          if (focused instanceof HTMLElement) focused.focus();
        }
      }
      setNotice("Lien copié.");
    } catch {
      setNotice("Impossible de copier le lien depuis ce navigateur.");
    }
  }

  async function pairing() {
    const reply = await send({ type: "pairing" });
    if (!reply.ok || !reply.pairing)
      throw new Error("Association indisponible.");
    return reply.pairing;
  }

  const room =
    state?.kind === "player" || state?.kind === "tv" ? state.room : undefined;
  const me = state?.kind === "player" ? state.self : undefined;
  const androidCast = /Android/i.test(navigator.userAgent);
  const isHost = Boolean(me?.host);
  useEffect(() => {
    if (!androidCast || !castReady || !isHost || !castContext.current) return;
    return pairFromLauncher(castContext.current, pairing, (error) =>
      setNotice(
        error instanceof Error ? error.message : "Association Cast impossible.",
      ),
    );
  }, [androidCast, castReady, isHost]);
  useEffect(() => {
    const context = castContext.current;
    if (
      !isHost ||
      !castReady ||
      !context?.getCurrentSession() ||
      sessionStorage.getItem("sofa.preview") !== "1"
    )
      return;
    sessionStorage.removeItem("sofa.preview");
    void sendPairing(context, pairing).catch(() =>
      setNotice("Association Cast impossible. Réessaie depuis le salon."),
    );
  }, [castReady, isHost]);
  const match = room?.match;
  const [finale, setFinale] = useState(false);
  useEffect(() => {
    if (match?.phase !== "finished") {
      setFinale(false);
      return;
    }
    const timer = setTimeout(() => setFinale(true), 3800);
    return () => clearTimeout(timer);
  }, [match?.phase, match?.id]);
  const active = match?.phase === "running" || match?.phase === "paused";
  const absentPlayers =
    room?.players.filter(({ available }) => !available) ?? [];
  const startBlockedByAbsence = absentPlayers.length > 0;
  useEffect(() => {
    if ((!tv && !active) || !room || !navigator.wakeLock) return;
    let activeEffect = true;
    let lock: WakeLockSentinel | undefined;
    let requesting = false;
    async function stayAwake() {
      if (
        !activeEffect ||
        document.hidden ||
        (lock && !lock.released) ||
        requesting
      )
        return;
      requesting = true;
      try {
        const requested = await navigator.wakeLock.request("screen");
        if (activeEffect) lock = requested;
        else await requested.release();
      } catch {
        // Availability depends on the system and the browser context.
      } finally {
        requesting = false;
      }
    }
    void stayAwake();
    document.addEventListener("visibilitychange", stayAwake);
    return () => {
      activeEffect = false;
      document.removeEventListener("visibilitychange", stayAwake);
      if (lock) void lock.release().catch(() => {});
    };
  }, [tv, active, Boolean(room)]);
  const invite = room
    ? new URL("/jouer?invite=" + room.invite, location.origin).href
    : "";
  const qr = useInviteQr(tv ? invite : "");
  if (castReceiver && preview?.scene === "trial")
    return <TrialTV sample={preview} />;
  if (castReceiver && preview && preview.scene !== "trial")
    return <Lounge preview={preview} display />;
  const seconds = (deadline: number) =>
    Math.max(0, Math.ceil((deadline - (clock + offset.current)) / 1000));

  const isQuiz = match?.game.id === quizId;
  const quiz = isQuiz ? quizPublicView.safeParse(match.view).data : undefined;
  const privateQuiz = isQuiz
    ? quizPrivateView.safeParse(me?.view).data
    : undefined;
  const scores = new Map(
    quiz?.ranking.map(({ player, score }) => [player, score]),
  );
  const matchPanel = match && (
    <div className={tv ? l.demoScore : undefined}>
      <h2>
        {
          {
            running: "Partie en cours",
            paused: "Partie en pause",
            finished: "Partie terminée",
            interrupted: "Partie interrompue",
          }[match.phase]
        }
      </h2>
      {quiz ? (
        <div className={lab.quizQuestion}>
          {match.phase !== "finished" && match.phase !== "interrupted" && (
            <>
              <p>
                {quiz.stage === "intro" ? (
                  "Regarde la TV"
                ) : (
                  <>
                    Question {quiz.number} / {quiz.total}
                  </>
                )}
              </p>
            </>
          )}
          {me && <p>Ton score : {scores.get(me.id) ?? 0}</p>}
          {quiz.stage === "question" && privateQuiz?.protected && (
            <p>Bouclier actif</p>
          )}
          {quiz.stage === "question" && privateQuiz?.used === "fifty" && (
            <p>{fiftyMessage(quiz.locale, privateQuiz.fiftyMissed)}</p>
          )}
          {privateQuiz?.inventory && (
            <p>Objet : {quizItems[privateQuiz.inventory].label}</p>
          )}
        </div>
      ) : (
        match.game.id === "demo" && (
          <p>
            Signaux reçus :{" "}
            {typeof match.view.score === "number" ? match.view.score : 0}
          </p>
        )
      )}
      {active && (
        <p>
          Temps restant :{" "}
          {match.endsAt !== null
            ? seconds(match.endsAt)
            : Math.ceil(match.remaining / 1000)}{" "}
          s
        </p>
      )}
      {match.phase === "paused" && (
        <p>
          {match.ready} joueurs prêts sur {match.required}
          {match.resumeAt !== null
            ? ` · Reprise dans ${seconds(match.resumeAt)} s`
            : ""}
        </p>
      )}
      {me && match.phase === "paused" && (
        <button
          type="button"
          onClick={() =>
            void send({
              type: "ready",
              match: match.id,
              epoch: match.epoch,
              ready: !me.ready,
            })
          }
        >
          {me.ready ? "Annuler ma confirmation" : "Reprendre"}
        </button>
      )}
      {me && match.game.id === "demo" && match.phase === "running" && (
        <button
          type="button"
          disabled={me.view?.contributed === true || !ready}
          onClick={() =>
            void send({
              type: "action",
              match: match.id,
              epoch: match.epoch,
              action: "signal",
            })
          }
        >
          Envoyer un signal
        </button>
      )}
    </div>
  );

  const endedMessage =
    state?.kind === "ended"
      ? {
          closed: "Salon fermé.",
          refused: "Admission refusée.",
          removed: "Session terminée.",
          replaced: "Cette session a été ouverte dans un autre onglet.",
        }[state.reason]
      : null;

  if (
    match &&
    quiz?.draw &&
    active &&
    (quiz.stage === "wheel" ||
      quiz.stage === "countdown" ||
      quiz.stage === "mini")
  ) {
    const remaining = Math.min(
      quizStageMs[quiz.stage],
      Math.max(
        0,
        match.endsAt === null
          ? match.remaining
          : match.endsAt - (clock + offset.current),
      ),
    );
    if (tv)
      return (
        <QuizWheel
          presenter={quiz.presenter}
          game={quiz.draw.game}
          stage={quiz.stage}
          remaining={remaining}
          paused={match.phase === "paused"}
        />
      );
    if (me && match.phase === "running")
      return (
        <QuizMiniGame
          key={`${match.id}:${quiz.number}`}
          draw={quiz.draw}
          stage={quiz.stage}
          remaining={remaining}
          savedOutcome={privateQuiz?.miniOutcome}
          onResult={(success) =>
            void send({
              type: "action",
              action: success ? "mini-win" : "mini-loss",
              match: match.id,
              epoch: match.epoch,
            })
          }
          onPause={() => void send({ type: "pause", match: match.id })}
        />
      );
  }

  if (
    match &&
    active &&
    (quiz?.stage === "exchange" ||
      quiz?.stage === "reward" ||
      quiz?.stage === "rewardReveal")
  ) {
    if (tv || match.phase === "running") {
      if (me && privateQuiz?.exchange === "pending" && privateQuiz.inventory) {
        return (
          <Exchange
            item={privateQuiz.inventory}
            ready={ready}
            seconds={
              match.endsAt === null
                ? Math.ceil(match.remaining / 1000)
                : seconds(match.endsAt)
            }
            choose={(action) =>
              send({
                type: "action",
                action,
                match: match.id,
                epoch: match.epoch,
              })
            }
          />
        );
      }
      if (me && privateQuiz?.reward) {
        return (
          <QuizReward
            key={match.id + ":" + quiz.number}
            item={privateQuiz.reward.item ?? undefined}
            canOpen={ready && quiz.stage === "reward"}
            onOpen={async () =>
              (
                await send({
                  type: "action",
                  action: "open-reward",
                  match: match.id,
                  epoch: match.epoch,
                })
              ).ok
            }
          />
        );
      }
      return (
        <main className={tv ? lab.tvQuizScreen : lab.quizScreen}>
          <div className={lab.tvQuizReveal}>
            <h1>Récompenses du mini-jeu</h1>
            <p>
              {match.phase === "paused"
                ? "En pause"
                : tv
                  ? "Les gagnants récupèrent leur objet."
                  : privateQuiz?.exchange === "keep"
                    ? "Objet conservé !"
                    : privateQuiz?.exchange === "swap"
                      ? "Échange confirmé !"
                      : "Le quiz reprend dans un instant."}
            </p>
          </div>
        </main>
      );
    }
  }

  if (room && match && quiz?.stage === "interlude" && active) {
    const time =
      match.endsAt === null
        ? Math.ceil(match.remaining / 1000)
        : seconds(match.endsAt);
    if (!tv && me && privateQuiz?.sabotage && match.phase === "running")
      return (
        <SabotagePanel
          key={`${match.id}:${quiz.number}`}
          players={room.players}
          player={me.id}
          item={privateQuiz.inventory}
          used={privateQuiz.used}
          reserved={privateQuiz.sabotage.reserved}
          seconds={time}
          notice={notice}
          onLaunch={(target) =>
            send({
              type: "sabotage",
              match: match.id,
              epoch: match.epoch,
              target,
            })
          }
        />
      );
  }

  if (tv && match && quiz && match.phase !== "interrupted") {
    const finished = match.phase === "finished";
    const duration = quizStageMs[quiz.stage];
    const remaining = Math.min(
      duration,
      Math.max(
        0,
        match.endsAt === null
          ? match.remaining
          : match.endsAt - (clock + offset.current),
      ),
    );

    return (
      <QuizStage
        finished={finished}
        finale={finale}
        key={match.id}
        quiz={quiz}
        players={room?.players ?? []}
        remaining={remaining}
        turn={(match.id.charCodeAt(0) + quiz.number - 1) % 4}
        pause={
          match.phase === "paused"
            ? match.ready +
              " joueurs prêts sur " +
              match.required +
              (match.resumeAt !== null
                ? " · Reprise dans " + seconds(match.resumeAt) + " s"
                : "")
            : null
        }
      />
    );
  }

  if (tv && room) {
    return (
      <main className={l.screen}>
        {match?.game.id === "demo" ? (
          matchPanel
        ) : (
          <h1>
            <ShowTitle game={room.game} />
          </h1>
        )}
        <div className={l.stage}>
          <section className={l.ticket}>
            <h2>
              {room.locked
                ? en
                  ? "Admissions locked"
                  : "Entrées fermées"
                : en
                  ? "Scan to join"
                  : "Scanne pour rejoindre"}
            </h2>
            {!room.locked && (
              <div className={l.qr}>
                {qr && (
                  <img
                    src={qr}
                    width={400}
                    height={400}
                    alt="QR code d’invitation"
                  />
                )}
              </div>
            )}
            <p>
              {en ? "Room code" : "Code du salon"} <strong>{room.code}</strong>
            </p>
          </section>
          <Roster room={room} en={en} />
        </div>
        <div role="status">
          {notice ||
            (isQuiz && match.phase === "interrupted"
              ? en
                ? "Game interrupted"
                : "Partie interrompue"
              : null) ||
            (room.idleAt !== null
              ? (en ? "Closing in " : "Fermeture dans ") +
                seconds(room.idleAt) +
                " s"
              : "")}
        </div>
      </main>
    );
  }
  if (tv)
    return (
      <main className={l.screen}>
        <h1>
          <ShowTitle game="demo" />
        </h1>
        <p className={l.pairStatus} role="status">
          {notice ||
            endedMessage ||
            (en
              ? "Waiting for the host to pair the screen."
              : "En attente d’association par l’hôte.")}
        </p>
      </main>
    );
  if (me && match && quiz && (me.host || dismissedQuiz !== match.id)) {
    const score = scores.get(me.id);
    if (
      match.phase === "running" &&
      privateQuiz &&
      (quiz.stage === "reading" ||
        quiz.stage === "question" ||
        quiz.stage === "intro" ||
        quiz.stage === "suspense" ||
        quiz.stage === "reveal")
    ) {
      const duration = quizStageMs[quiz.stage];
      const remaining = Math.min(
        duration,
        Math.max(
          0,
          match.endsAt === null
            ? match.remaining
            : match.endsAt - (clock + offset.current),
        ),
      );
      const asking = quiz.stage === "question";
      const reading = quiz.stage === "reading";
      const timer = personalTime(privateQuiz.effect, remaining, duration);
      const effect =
        asking && privateQuiz.protected
          ? "Bouclier actif"
          : asking && privateQuiz.used === "fifty"
            ? fiftyMessage(quiz.locale, privateQuiz.fiftyMissed)
            : asking && privateQuiz.used === "reflect"
              ? "Miroir défensif actif"
              : asking && privateQuiz.used === "double"
                ? "Points ×2"
                : null;
      return (
        <QuizPhone
          score={score ?? 0}
          number={quiz.number}
          total={quiz.total}
          item={privateQuiz.inventory}
          remaining={
            reading ? remaining + quizStageMs.question : timer.remaining
          }
          duration={
            reading
              ? questionDisplayMs
              : asking
                ? timer.duration + quizStageMs.reading
                : timer.duration
          }
          notice={notice || effect}
          onPause={
            ready
              ? () => void send({ type: "pause", match: match.id })
              : undefined
          }
          onStop={
            me.host
              ? () => {
                  if (confirm("Interrompre la partie ?"))
                    void send({
                      type: "stop",
                      match: match.id,
                      confirmed: true,
                    });
                }
              : undefined
          }
        >
          {reading ? (
            <ReadingSlots locale={quiz.locale} />
          ) : asking ? (
            <QuizAnswerOptions
              key={`${match.id}:${quiz.number}`}
              options={privateQuiz.options}
              selected={privateQuiz.selected}
              effect={privateQuiz.effect}
              disabled={!ready || timer.remaining <= 0}
              locale={quiz.locale}
              elapsed={duration - remaining}
              duration={duration}
              onAnswer={(id) =>
                send({
                  type: "action",
                  match: match.id,
                  epoch: match.epoch,
                  action: id,
                })
              }
            />
          ) : privateQuiz.gain ? (
            <div role="status" style={{ textAlign: "center" }}>
              <h2>
                {privateQuiz.gain.points
                  ? "Bonne réponse !"
                  : privateQuiz.selected
                    ? "Mauvaise réponse"
                    : "Sans réponse"}
              </h2>
              <strong
                style={{
                  fontSize: "clamp(2rem, 9vw, 4rem)",
                  color: privateQuiz.gain.points ? "#ffe577" : "inherit",
                }}
              >
                +{privateQuiz.gain.points}{" "}
                {privateQuiz.gain.points > 1 ? "points" : "point"}
              </strong>
              {privateQuiz.gain.rapid && <p>⚡ Bonus rapidité</p>}
              {privateQuiz.gain.multiplied && <p>Multiplicateur ×2</p>}
            </div>
          ) : (
            <h2>Regarde la TV</h2>
          )}
        </QuizPhone>
      );
    }
    const place = quiz.ranking.findIndex((row) => row.score === score) + 1;
    return (
      <main className={lab.quizScreen} data-final={match.phase === "finished"}>
        <section>
          <h1>
            {match.phase === "finished" ? "Classement final" : "Quiz Sabotage"}
          </h1>
          {notice && <p role="status">{notice}</p>}
          {match.phase === "finished" && score !== undefined ? (
            <div className={lab.personalScore}>
              <span>{room?.players.find((p) => p.id === me.id)?.name}</span>
              <strong>
                {place === 1 ? "1er" : place + "e"}
                {quiz.ranking.filter((row) => row.score === score).length > 1
                  ? " ex æquo"
                  : ""}
              </strong>
              <span>Ton score : {score}</span>
            </div>
          ) : (
            matchPanel
          )}
          {match.phase === "running" && (
            <button
              type="button"
              disabled={!ready}
              onClick={() => void send({ type: "pause", match: match.id })}
            >
              Mettre en pause
            </button>
          )}
          {active && me.host && (
            <button
              type="button"
              onClick={() => {
                if (confirm("Interrompre la partie ?"))
                  void send({ type: "stop", match: match.id, confirmed: true });
              }}
            >
              Interrompre la partie
            </button>
          )}
          {!active && !me.host && (
            <p>L’hôte contrôle le retour de la TV au salon.</p>
          )}
          {!active && (
            <button
              type="button"
              onClick={() => {
                if (me.host)
                  void send({ type: "returnToLobby", match: match.id });
                else setDismissedQuiz(match.id);
              }}
            >
              {me.host ? "Retour au salon" : "Quitter mon classement"}
            </button>
          )}
        </section>
      </main>
    );
  }

  const screenControls = room && (
    <div className={lab.tvPanel}>
      <h2>{en ? "TV screen" : "Écran TV"}</h2>
      <p>
        {room.tv
          ? en
            ? "Screen paired"
            : "Écran associé"
          : en
            ? "Waiting for screen"
            : "Écran en attente"}
      </p>
      {me?.host && (
        <div className={lab.tvControls}>
          {!room.tv && (
            <button
              type="button"
              onClick={() =>
                void pairing().then(
                  (token) =>
                    setTVLink(
                      new URL("/tv#pair=" + token, location.origin).href,
                    ),
                  () => {},
                )
              }
            >
              {en ? "Pair TV screen" : "Associer l’écran TV"}
            </button>
          )}
          {tvLink && !room.tv && (
            <div className={lab.tvLink}>
              <button type="button" onClick={() => void shareLink(tvLink)}>
                {en ? "Share TV link" : "Partager le lien TV"}
              </button>
              <a href={tvLink} target="_blank" rel="noreferrer">
                {en ? "Open paired screen" : "Ouvrir l’écran associé"}
              </a>
            </div>
          )}
          {!room.tv && castReady && androidCast && (
            <div className={lab.castLauncher}>
              {createElement("google-cast-launcher", {
                className: lab.castIcon,
                "aria-label": "Diffuser sur Google Cast",
              })}
              <span>{en ? "Cast to TV" : "Diffuser sur Google Cast"}</span>
            </div>
          )}
          {!room.tv && castReady && !androidCast && (
            <button
              type="button"
              onClick={() => {
                if (castContext.current)
                  void connectCast(castContext.current, pairing).catch(
                    (error: unknown) =>
                      setNotice(
                        error instanceof Error
                          ? error.message
                          : "Association Cast impossible.",
                      ),
                  );
              }}
            >
              {en ? "Cast to TV" : "Diffuser sur Google Cast"}
            </button>
          )}
          {room.tv && (
            <button
              type="button"
              onClick={() => {
                setTVLink("");
                void send({ type: "unpair" });
              }}
            >
              {en ? "Unpair TV" : "Dissocier la TV"}
            </button>
          )}
        </div>
      )}
    </div>
  );
  const administration = me?.host && room && (
    <>
      <label>
        {en ? "Game" : "Jeu"}
        <select
          value={room.game}
          disabled={active}
          onChange={(e) => void send({ type: "select", game: e.target.value })}
        >
          {me.host.games.map((game) => (
            <option key={game.id} value={game.id}>
              {game.label}
            </option>
          ))}
        </select>
      </label>
      {room.game === quizId && (
        <label>
          {en ? "Question language" : "Langue des questions"}
          <select
            value={room.locale}
            disabled={active}
            onChange={(event) =>
              void send({
                type: "locale",
                locale: event.target.value as QuizLocale,
              })
            }
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </label>
      )}
      {active && (
        <h2 className={lab.admin}>
          {en ? "Room settings" : "Administration du salon"}
        </h2>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send({
            type: "settings",
            privacy: formPrivacy(new FormData(e.currentTarget)),
          });
        }}
      >
        <PrivacyFields key={room.privacy} initial={room.privacy} />
        <button>
          {en ? "Save privacy settings" : "Appliquer la confidentialité"}
        </button>
      </form>
      <button
        type="button"
        onClick={() => void send({ type: "lock", locked: !room.locked })}
      >
        {en
          ? room.locked
            ? "Unlock admissions"
            : "Lock admissions"
          : room.locked
            ? "Déverrouiller les admissions"
            : "Verrouiller les admissions"}
      </button>
      <button
        type="button"
        onClick={() => {
          if (
            confirm(
              en
                ? "Close this room permanently?"
                : "Fermer définitivement ce salon ?",
            )
          )
            void send({ type: "close", confirmed: true });
        }}
      >
        {en ? "Close room" : "Fermer le salon"}
      </button>
    </>
  );
  const leaveButton = (
    <button
      type="button"
      onClick={() => {
        if (confirm("Ton départ peut interrompre la partie. Quitter ?"))
          void send({ type: "leave", confirmed: true });
      }}
    >
      {en ? "Leave room" : "Quitter le salon"}
    </button>
  );
  const transferAndIdle = room && (
    <>
      {room.idleAt !== null && (
        <p role="status">
          Salon inactif. Fermeture dans {seconds(room.idleAt)} s.
        </p>
      )}
      {me?.offer && (
        <button
          type="button"
          onClick={() => void send({ type: "acceptHost", offer: me.offer! })}
        >
          {en ? "Become host" : "Devenir hôte"}
        </button>
      )}
    </>
  );
  const managePlayer = (p: NonNullable<typeof room>["players"][number]) => (
    <>
      {me?.host && p.id !== me.id && (
        <>
          <button
            type="button"
            disabled={!p.available || !ready}
            onClick={() => void send({ type: "offer", player: p.id })}
          >
            {en ? "Offer host role to" : "Proposer le rôle à"} {p.name}
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm("Ce retrait peut interrompre la partie. Continuer ?"))
                void send({
                  type: "remove",
                  player: p.id,
                  confirmed: true,
                });
            }}
          >
            {en ? "Remove" : "Retirer"} {p.name}
          </button>
        </>
      )}
    </>
  );
  const requests = me?.host && me.host.pending.length > 0 && (
    <section
      className={l.requests}
      aria-label={en ? "Join requests" : "Demandes d’admission"}
    >
      <h2>{en ? "Join requests" : "Demandes d’admission"}</h2>
      {me.host.pending.map((p) => (
        <div key={p.id}>
          <strong>{p.name}</strong>
          <button
            type="button"
            onClick={() =>
              void send({
                type: "admit",
                player: p.id,
                approve: true,
              })
            }
          >
            {en ? "Accept" : "Accepter"}
            <span className={l.sr}> {p.name}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              void send({
                type: "admit",
                player: p.id,
                approve: false,
              })
            }
          >
            {en ? "Decline" : "Refuser"}
            <span className={l.sr}> {p.name}</span>
          </button>
        </div>
      ))}
    </section>
  );

  if (room && me && !active) {
    const confirmed = room.lobbyReady.includes(me.id);
    const hint = quiz
      ? en
        ? "Waiting for the host"
        : "En attente du retour de l’hôte"
      : room.players.length < 2
        ? en
          ? "Waiting for a second player"
          : "En attente d’un deuxième joueur"
        : !room.tv
          ? en
            ? "Waiting for the TV"
            : "En attente de la TV"
          : startBlockedByAbsence
            ? (en ? "Away" : "Joueurs absents") +
              " (" +
              absentPlayers.map((p) => p.name).join(", ") +
              ")"
            : en
              ? "Everyone ready? The game starts automatically."
              : "Départ automatique dès que tout le monde est prêt.";
    return (
      <main className={l.phone}>
        <div className={l.stack}>
          <header>
            <h1>
              {me.host
                ? en
                  ? "Waiting room"
                  : "Salle d’attente"
                : en
                  ? "Your room"
                  : "Ton salon"}
            </h1>
            <button
              aria-label={en ? "Room settings" : "Réglages du salon"}
              onClick={() => settings.current?.showModal()}
            >
              <Icon name="menu" />
            </button>
          </header>
          <ShowTitle game={room.game} />
          <section className={l.code}>
            <div>
              {en ? "Room code" : "Code du salon"}
              <strong>{room.code}</strong>
            </div>
            {me.host && !room.locked && (
              <button
                aria-label={
                  en ? "Share invite link" : "Partager le lien d’invitation"
                }
                onClick={() => void shareLink(invite)}
              >
                <Icon name="share" />
                {en ? "Invite" : "Inviter"}
              </button>
            )}
            {room.locked && <small>{en ? "Locked" : "Accès fermé"}</small>}
          </section>
          <div className={l.tools}>
            {room.tv ? (
              <span>
                <Icon name="tv" />
                {en ? "TV connected" : "TV connectée"}
              </span>
            ) : me.host ? (
              <button onClick={() => settings.current?.showModal()}>
                <Icon name="tv" />
                {en ? "Connect TV" : "Connecter la TV"}
              </button>
            ) : null}
            {room.game === quizId && <QuizGuide />}
          </div>
          {notice && <p role="status">{notice}</p>}
          {transferAndIdle}
          {room.idleAt !== null && (
            <button onClick={() => void send({ type: "touch" })}>
              {en ? "Keep room open" : "Maintenir le salon ouvert"}
            </button>
          )}
          {requests}
          <Roster
            room={room}
            self={me.id}
            en={en}
            actions={(p) =>
              p.id === me.id
                ? !quiz &&
                  !confirmed && (
                    <button
                      type="button"
                      className={l.editName}
                      aria-label={
                        en ? "Edit my nickname" : "Modifier mon pseudo"
                      }
                      onClick={() => {
                        if (!nickname.current) return;
                        setNameError("");
                        nickname.current.value = p.name;
                        editor.current?.showModal();
                        nickname.current.select();
                      }}
                    >
                      <Icon name="edit" />
                    </button>
                  )
                : me.host && (
                    <details className={l.manage}>
                      <summary
                        aria-label={(en ? "Manage " : "Gérer ") + p.name}
                      >
                        •••
                      </summary>
                      <div>{managePlayer(p)}</div>
                    </details>
                  )
            }
          />
          <dialog ref={editor} className={l.sheet} aria-labelledby="edit-name">
            <header>
              <h2 id="edit-name">{en ? "My nickname" : "Mon pseudo"}</h2>
              <button
                type="button"
                aria-label={en ? "Close" : "Fermer"}
                onClick={() => editor.current?.close()}
              >
                <Icon name="close" />
              </button>
            </header>
            <form
              onSubmit={async (event) => {
                event.preventDefault();
                const name = nickname.current?.value.trim();
                if (!name || savingName) return;
                setSavingName(true);
                const reply = await call({ type: "rename", name });
                setSavingName(false);
                if (reply.ok) editor.current?.close();
                else
                  setNameError(
                    reply.error === "pseudo_pris"
                      ? en
                        ? "Nickname already taken."
                        : messages.pseudo_pris
                      : en
                        ? "Cannot change nickname. Try again."
                        : "Modification impossible. Réessaie.",
                  );
              }}
            >
              <input
                ref={nickname}
                aria-labelledby="edit-name"
                autoComplete="nickname"
                required
                maxLength={24}
                pattern=".*\S.*"
              />
              {nameError && <p role="alert">{nameError}</p>}
              <button disabled={savingName || !ready}>
                {en ? "Save" : "Enregistrer"}
              </button>
            </form>
          </dialog>
          {!quiz && matchPanel}
          <footer>
            <p id="lobby-hint" role="status">
              {hint}
            </p>
            {!quiz && (
              <button
                type="button"
                aria-describedby="lobby-hint"
                aria-pressed={confirmed}
                disabled={!ready || (!confirmed && room.players.length < 2)}
                onClick={() =>
                  void send({
                    type: "lobbyReady",
                    epoch: room.lobbyEpoch,
                    ready: !confirmed,
                  })
                }
              >
                <Icon name={confirmed ? "close" : "check"} />
                {confirmed
                  ? en
                    ? "Cancel"
                    : "Annuler"
                  : en
                    ? "I'm ready"
                    : "Je suis prêt"}
              </button>
            )}
          </footer>
          <dialog
            ref={settings}
            className={l.sheet}
            aria-label={en ? "Room settings" : "Réglages du salon"}
          >
            <header>
              <h2>{en ? "Room settings" : "Réglages du salon"}</h2>
              <button
                aria-label={en ? "Close" : "Fermer"}
                onClick={() => settings.current?.close()}
              >
                <Icon name="close" />
              </button>
            </header>
            {notice && <p role="status">{notice}</p>}
            {me.host && screenControls}
            {administration}
            {leaveButton}
          </dialog>
        </div>
      </main>
    );
  }
  if (launchPending && !state) {
    return (
      <main className={skin.entry}>
        <section className={lab.roomPanel}>
          <p role="status">
            {notice || (en ? "Creating your room…" : "Création du salon…")}
          </p>
          {notice && (
            <a href={en ? "/en" : "/fr"}>
              {en ? "Back to home" : "Retour à l’accueil"}
            </a>
          )}
        </section>
      </main>
    );
  }
  return (
    <main className={tv || active ? styles.shell : skin.entry}>
      {!castReceiver && (
        <header>
          <a className={styles.brand} href="/">
            Sofa So Fun
          </a>
          <nav>
            <a href={en ? "/hote?lang=en" : "/hote"}>{en ? "Host" : "Hôte"}</a>
            <a href={en ? "/jouer?lang=en" : "/jouer"}>
              {en ? "Player" : "Joueur"}
            </a>
            <a href="/tv">{en ? "TV screen" : "Écran TV"}</a>
          </nav>
        </header>
      )}
      <section className={lab.roomPanel} key={room?.code ?? "entry"}>
        <h1>
          {room
            ? isHost
              ? en
                ? "Waiting room"
                : "Salle d’attente"
              : en
                ? "Your room"
                : "Ton salon"
            : hostPage
              ? en
                ? "Create a room"
                : "Créer un salon"
              : en
                ? "Join a room"
                : "Rejoindre un salon"}
        </h1>
        {!active && !tv && <QuizGuide />}
        {notice && <p role="status">{notice}</p>}
        {state?.kind === "ended" && (
          <p role="status">
            {
              {
                closed: "Salon fermé.",
                refused: "Admission refusée.",
                removed: "Session terminée.",
                replaced: "Cette session a été ouverte dans un autre onglet.",
              }[state.reason]
            }
          </p>
        )}
        {state?.kind === "pending" && (
          <p role="status">
            {en ? "Waiting for approval" : "En attente d’approbation"}
          </p>
        )}
        {!room &&
          state?.kind !== "pending" &&
          (tv ? (
            <p>En attente d’association par l’hôte.</p>
          ) : (
            <form onSubmit={submit}>
              <label>
                {en ? "Nickname" : "Pseudo"}
                <input
                  name="name"
                  required
                  maxLength={24}
                  defaultValue={launchName ?? ""}
                />
              </label>
              {hostPage ? (
                <PrivacyFields />
              ) : (
                <>
                  {!inviteQuery && (
                    <label>
                      {en ? "Room code" : "Code du salon"}
                      <input
                        name="code"
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        required
                      />
                    </label>
                  )}
                  <label>
                    {en ? "PIN if required" : "PIN si demandé"}
                    <input name="pin" inputMode="numeric" pattern="[0-9]{4}" />
                  </label>
                </>
              )}
              <button disabled={!ready}>
                {hostPage
                  ? en
                    ? "Create a room"
                    : "Créer un salon"
                  : en
                    ? "Join"
                    : "Rejoindre"}
              </button>
            </form>
          ))}
        {room && (
          <>
            {me && match?.phase === "running" && (
              <button
                type="button"
                className={lab.pause}
                aria-label="Mettre en pause"
                disabled={!ready}
                onClick={() => void send({ type: "pause", match: match.id })}
              >
                Ⅱ
              </button>
            )}

            <p>
              {en ? "Room code" : "Code du salon"}{" "}
              <strong className={styles.code}>{room.code}</strong>
            </p>
            {me?.host && (
              <button onClick={() => void shareLink(invite)}>
                {en ? "Share invite link" : "Partager le lien d’invitation"}
              </button>
            )}
            {requests}
            <h2>Participants</h2>
            <ul>
              {room.players.map((p) => (
                <li key={p.id}>
                  {p.name}
                  {p.host ? (en ? " · Host" : " · Hôte") : ""}
                  {!p.available ? " · Absent" : ""}
                  {managePlayer(p)}
                </li>
              ))}
            </ul>
            {screenControls}
            {transferAndIdle}
            {!quiz && matchPanel}
            {me && (
              <>
                <button onClick={() => void send({ type: "touch" })}>
                  {en ? "Keep room open" : "Maintenir le salon ouvert"}
                </button>
                {leaveButton}
              </>
            )}
            {me?.host && (
              <>
                {match && active && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Interrompre la partie ?"))
                        void send({
                          type: "stop",
                          match: match.id,
                          confirmed: true,
                        });
                    }}
                  >
                    Interrompre la partie
                  </button>
                )}
                {administration}
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}

function fiftyMessage(locale: string, missed?: boolean) {
  if (locale === "en")
    return missed ? "50/50 spent · No effect on true or false" : "50/50 active";
  return missed
    ? "50/50 consommé · Sans effet sur un vrai ou faux"
    : "50/50 actif";
}
