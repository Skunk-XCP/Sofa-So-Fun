import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import i18n from "./i18n";
import { roundMs } from "@sofa/shared/tap-round";
import type { ClientEvents, Room, ServerEvents } from "@sofa/shared/protocol";
import styles from "./app.module.css";

function RoundClock({ endsAt }: { endsAt: number }) {
  const { t } = useTranslation();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [seconds, setSeconds] = useState(() =>
    Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)),
  );
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    let frame: number;
    function draw() {
      const remaining = Math.max(0, endsAt - Date.now());
      const ratio = Math.min(1, remaining / roundMs);
      setSeconds(Math.ceil(remaining / 1000));
      if (context) {
        context.fillStyle = "#302b43";
        context.fillRect(0, 0, 600, 16);
        context.fillStyle = "#d9fb71";
        context.fillRect(0, 0, 600 * ratio, 16);
      }
      if (remaining > 0) frame = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(frame);
  }, [endsAt]);

  return (
    <div>
      <p>
        {t("seconds")} · {seconds}s
      </p>
      <canvas ref={canvas} width="600" height="16" aria-hidden="true" />
    </div>
  );
}

function Status() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<
    { database: boolean | null } | "offline"
  >();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/status", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("HTTP " + response.status);
        setStatus(await response.json());
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("offline");
      });
    return () => controller.abort();
  }, []);
  return (
    <section>
      <h2>{t("status")}</h2>
      <p>
        Socket.IO / HTTP ·{" "}
        {t(!status ? "checking" : status === "offline" ? "offline" : "ready")}
      </p>
      <p>
        PostgreSQL ·{" "}
        {t(
          !status
            ? "checking"
            : status === "offline"
              ? "offline"
              : status.database === null
                ? "disabled"
                : status.database
                  ? "ready"
                  : "offline",
        )}
      </p>
    </section>
  );
}

function Game({
  host,
  dedicatedHost,
}: {
  host: boolean;
  dedicatedHost: boolean;
}) {
  const { t } = useTranslation();
  const socket = useRef<Socket<ServerEvents, ClientEvents> | null>(null);
  const [room, setRoom] = useState<Room>();
  const [connected, setConnected] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const connection: Socket<ServerEvents, ClientEvents> = io();
    socket.current = connection;
    connection.on("connect", () => {
      setConnected(true);
      setNotice("");
    });
    connection.on("connect_error", () => setNotice("disconnected"));
    connection.on("disconnect", () => {
      setConnected(false);
      setRoom(undefined);
      setNotice("disconnected");
    });
    connection.on("room:update", setRoom);
    connection.on("room:closed", () => {
      setRoom(undefined);
      setNotice("closed");
    });
    return () => {
      connection.disconnect();
      socket.current = null;
    };
  }, []);

  function settle(error: Error | null, reply?: { ok: boolean }) {
    setPending(false);
    setNotice(error || !reply?.ok ? "unavailable" : "");
  }

  return (
    <section>
      <h2>{t(dedicatedHost ? "host" : host ? "tv" : "phone")}</h2>
      {notice && <p role="status">{t(notice)}</p>}
      {!room &&
        (host ? (
          <button
            disabled={!connected || pending}
            onClick={() => {
              setPending(true);
              socket.current?.timeout(3000).emit("room:create", settle);
            }}
          >
            {t("create")}
          </button>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const fields = new FormData(event.currentTarget);
              setPending(true);
              socket.current?.timeout(3000).emit(
                "room:join",
                {
                  code: fields.get("code"),
                  name: fields.get("name"),
                },
                settle,
              );
            }}
          >
            <label>
              {t("name")}
              <input name="name" required maxLength={24} />
            </label>
            <label>
              {t("code")}
              <input
                name="code"
                required
                autoCapitalize="characters"
                maxLength={6}
              />
            </label>
            <button disabled={!connected || pending}>{t("join")}</button>
          </form>
        ))}
      {room && (
        <>
          <p>
            {t("code")} <strong className={styles.code}>{room.code}</strong>
          </p>
          {host && room.phase === "lobby" && (
            <p>
              {t("share")} <strong>{location.origin}/jouer</strong>
            </p>
          )}
          {room.endsAt && <RoundClock endsAt={room.endsAt} />}
          {room.phase === "finished" && <h3>{t("finished")}</h3>}
          <h3>{t("players")}</h3>
          {room.players.length === 0 && <p>{t("empty")}</p>}
          <ol>
            {[...room.players]
              .sort((a, b) => b.score - a.score)
              .map((player) => (
                <li key={player.id}>
                  <span>{player.name}</span>
                  <strong>{player.score}</strong>
                </li>
              ))}
          </ol>
          {host && room.phase !== "playing" && (
            <button
              disabled={!room.players.length}
              onClick={() => socket.current?.emit("round:start")}
            >
              {t(room.phase === "lobby" ? "start" : "replay")}
            </button>
          )}
          {!host && room.phase === "lobby" && <p>{t("wait")}</p>}
          {!host && room.phase === "playing" && (
            <button
              className={styles.tap}
              onClick={() => socket.current?.emit("round:tap")}
            >
              {t("tap")}
            </button>
          )}
        </>
      )}
    </section>
  );
}

export default function Prototype({ path }: { path: string }) {
  const { t } = useTranslation();
  function changeLanguage(language: string) {
    localStorage.setItem("sofa-language", language);
    document.documentElement.lang = language;
    void i18n.changeLanguage(language);
  }

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage ?? "fr";
  }, []);

  return (
    <main className={styles.shell}>
      <header>
        <a className={styles.brand} href="/">
          Sofa so fun
        </a>
        <nav>
          <a href="/tv">{t("tv")}</a>
          <a href="/jouer">{t("phone")}</a>
          <a href="/hote">{t("host")}</a>
          <a href="/admin">{t("admin")}</a>
        </nav>
        <select
          aria-label="Langue / Language"
          value={i18n.language}
          onChange={(event) => changeLanguage(event.target.value)}
        >
          <option value="fr">FR</option>
          <option value="en">EN</option>
        </select>
      </header>
      {path === "/admin" ? (
        <Status />
      ) : path === "/tv" || path === "/jouer" || path === "/hote" ? (
        <Game host={path !== "/jouer"} dedicatedHost={path === "/hote"} />
      ) : (
        <section>
          <h1>{t("welcome")}</h1>
          <div className={styles.actions}>
            <a className={styles.primary} href="/tv">
              {t("tv")}
            </a>
            <a href="/jouer">{t("phone")}</a>
          </div>
        </section>
      )}
    </main>
  );
}
