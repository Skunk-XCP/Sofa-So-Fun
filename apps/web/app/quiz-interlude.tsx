import { quizItems, type QuizItem } from "@sofa/shared/quiz";
import { useState } from "react";
import type { PublicRoom, RoomReply } from "@sofa/shared/rooms";
import styles from "./quiz-interlude.module.css";

export function SabotagePanel({
  players,
  player,
  item,
  used,
  reserved,
  seconds,
  notice,
  onLaunch,
}: {
  players: PublicRoom["players"];
  player: string;
  item?: QuizItem;
  used?: QuizItem;
  reserved: string[];
  seconds: number;
  notice: string;
  onLaunch: (target: string) => Promise<RoomReply>;
}) {
  const [selected, setSelected] = useState<string>();
  const [pending, setPending] = useState(false);
  const held = !!item;
  const target = item === "fifty" ? player : selected;
  const active = seconds > 0;
  const targets = players.filter(
    ({ id }) =>
      item === "shield" ||
      (item === "fifty" && id === player) ||
      (item === "disrupt" && id !== player),
  );
  const canLaunch =
    held &&
    active &&
    !pending &&
    targets.some(
      ({ id, available }) =>
        id === target && available && !reserved.includes(id),
    );

  return (
    <main className={styles.controller}>
      <header>
        <h1>
          {item
            ? quizItems[item].label
            : used
              ? "Objet activé"
              : "À vos objets !"}
        </h1>
        <p aria-label="Temps pour jouer">{seconds} s</p>
      </header>
      {held ? (
        <p>
          {item === "shield"
            ? "Protège-toi ou protège un autre joueur du Perturbateur."
            : item === "fifty"
              ? "Élimine deux mauvaises réponses à la prochaine question."
              : "Choisis un joueur pour mélanger ses réponses."}
        </p>
      ) : (
        <p>
          {used
            ? quizItems[used].label + " activé pour la prochaine question."
            : "En attente de la prochaine question."}
        </p>
      )}
      {item && item !== "fifty" && (
        <ul className={styles.targets} aria-label="Cibles">
          {targets.map(({ id, name, available }) => {
            const taken = reserved.includes(id);
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={selected === id && !taken}
                  aria-label={name}
                  disabled={!held || !active || pending || taken || !available}
                  onClick={() => setSelected(id)}
                >
                  <span>{id === player ? "Moi" : name}</span>
                  {taken && <small>Cible déjà prise</small>}
                  {!available && !taken && <small>Absent</small>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {held && (
        <button
          type="button"
          className={styles.launch}
          disabled={!canLaunch}
          onClick={async () => {
            if (!canLaunch || !target) return;
            setPending(true);
            try {
              const reply = await onLaunch(target);
              if (!reply.ok) setSelected(undefined);
            } finally {
              setPending(false);
            }
          }}
        >
          {item === "shield"
            ? "Protéger"
            : item === "fifty"
              ? "Activer le 50/50"
              : "Lancer"}
        </button>
      )}
      {held && <p>Sans action, tu gardes ton objet.</p>}
      <p role="status">{notice}</p>
    </main>
  );
}
