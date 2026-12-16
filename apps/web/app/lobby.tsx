import type { PublicRoom } from "@sofa/shared/rooms";
import { quizId } from "@sofa/shared/quiz";
import type { ReactNode } from "react";
import s from "./lobby.module.css";

const paths = {
  edit: "M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4",
  share: "M12 16V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2",
  menu: "M4 6h16M4 12h16M4 18h16",
  tv: "M2 4h20v14H2zM8 21h8",
  close: "M6 6l12 12M18 6 6 18",
  check: "M4 13l5 5L20 6",
  crown: "M2 6l5 4 5-7 5 7 5-4-3 12H5zM6 21h12",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={name === "crown" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function ShowTitle({ game }: { game: string }) {
  return (
    <div className={s.title}>
      {game === quizId ? (
        <>
          Quiz <span>Sabotage</span>
        </>
      ) : (
        <>
          Sofa <span>So Fun</span>
        </>
      )}
    </div>
  );
}
export function Roster({
  room,
  en,
  self,
  actions,
}: {
  room: PublicRoom;
  en: boolean;
  self?: string;
  actions?: (p: PublicRoom["players"][number]) => ReactNode;
}) {
  const count = room.players.length;
  const playing =
    room.match?.phase === "running" || room.match?.phase === "paused";
  return (
    <section
      className={s.roster}
      data-size={count > 8 ? "crowd" : count > 4 ? "group" : "party"}
    >
      <h2>
        {playing ? (en ? "Players" : "Joueurs") : en ? "Ready" : "Prêts"}{" "}
        <span aria-live="polite">
          {playing ? count : room.lobbyReady.length + " / " + count}
        </span>
      </h2>
      <ul>
        {room.players.map((p) => (
          <li key={p.id} data-away={!p.available}>
            <span
              aria-hidden="true"
              className={s.avatar}
              data-tone={p.silhouette % 5}
            >
              {Array.from(p.name)[0]}
            </span>
            <span className={s.name} data-long={Array.from(p.name).length > 12}>
              {p.name}
            </span>
            {self === p.id && !p.host && <small>{en ? "You" : "Toi"}</small>}
            {p.host && (
              <small className={s.host}>
                <Icon name="crown" />
                {en ? "Host" : "Hôte"}
              </small>
            )}
            {!playing && p.available && (
              <span
                className={s.vote}
                data-ready={room.lobbyReady.includes(p.id)}
                role="img"
                aria-label={
                  room.lobbyReady.includes(p.id)
                    ? en
                      ? "Ready"
                      : "Prêt"
                    : en
                      ? "Waiting"
                      : "En attente"
                }
              >
                {room.lobbyReady.includes(p.id) && <Icon name="check" />}
              </span>
            )}
            {!p.available && <small>{en ? "Away" : "Absent"}</small>}
            {actions?.(p)}
          </li>
        ))}
      </ul>
    </section>
  );
}
