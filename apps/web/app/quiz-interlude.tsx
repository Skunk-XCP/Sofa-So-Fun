import { ItemIcon, ItemSlot } from "./quiz-phone";
import { quizItems, isSabotage, type QuizItem } from "@sofa/shared/quiz";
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
  const offensive = isSabotage(item);
  const target = offensive ? selected : player;
  const targets = offensive ? players.filter(({ id }) => id !== player) : [];
  const active = seconds > 0;
  const canLaunch =
    held &&
    active &&
    !pending &&
    (!offensive ||
      targets.some(
        ({ id, available }) =>
          id === target && available && !reserved.includes(id),
      ));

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
        <p>{quizItems[item].description}</p>
      ) : (
        <p>
          {used
            ? quizItems[used].label + " activé pour la prochaine question."
            : "En attente de la prochaine question."}
        </p>
      )}
      {offensive && (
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
                  <span>{name}</span>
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
          aria-label={
            offensive
              ? "Envoyer " +
                quizItems[item].label +
                (canLaunch
                  ? " à " + players.find((p) => p.id === target)?.name
                  : "")
              : item === "shield"
                ? "Activer mon bouclier"
                : "Activer " + quizItems[item].label
          }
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
          <ItemIcon item={item} />
        </button>
      )}
      {held && (
        <p className={styles.hint}>
          {offensive && !canLaunch
            ? "Choisis un adversaire, puis touche ton objet."
            : "Touche ton objet pour l’utiliser."}
          <small>Sans action, tu gardes ton objet.</small>
        </p>
      )}
      <p role="status">{notice}</p>
    </main>
  );
}

export function Exchange({
  item,
  seconds,
  ready,
  choose,
}: {
  item: QuizItem;
  seconds: number;
  ready: boolean;
  choose: (choice: "keep-item" | "swap-item") => Promise<RoomReply>;
}) {
  const [pending, setPending] = useState(false);
  const decide = async (choice: "keep-item" | "swap-item") => {
    if (pending || !ready || seconds <= 0) return;
    setPending(true);
    try {
      await choose(choice);
    } finally {
      setPending(false);
    }
  };
  return (
    <main className={styles.controller}>
      <section className={styles.exchange}>
        <b>VICTOIRE · {seconds} s</b>
        <h1>Tu gardes ton objet ?</h1>
        <ItemSlot item={item} />
        <p>{quizItems[item].description}</p>
        <button
          disabled={pending || !ready || seconds <= 0}
          onClick={() => void decide("keep-item")}
        >
          Conserver
        </button>
        <button
          disabled={pending || !ready || seconds <= 0}
          onClick={() => void decide("swap-item")}
        >
          Échanger
        </button>
        <small>
          Échanger abandonne ton objet pour un tirage mystère. Sans choix, tu le
          conserves.
        </small>
      </section>
    </main>
  );
}
