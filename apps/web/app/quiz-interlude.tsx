import { useState } from "react";
import type { PublicRoom, RoomReply } from "@sofa/shared/rooms";
import styles from "./quiz-interlude.module.css";

export function SabotagePanel({
  players,
  player,
  held,
  reserved,
  seconds,
  notice,
  onLaunch,
}: {
  players: PublicRoom["players"];
  player: string;
  held: boolean;
  reserved: string[];
  seconds: number;
  notice: string;
  onLaunch: (target: string) => Promise<RoomReply>;
}) {
  const [selected, setSelected] = useState<string>();
  const [pending, setPending] = useState(false);
  const [launched, setLaunched] = useState(false);
  const active = seconds > 0;
  const targets = players.filter(({ id }) => id !== player);
  const canLaunch =
    held &&
    active &&
    !pending &&
    !launched &&
    targets.some(
      ({ id, available }) =>
        id === selected && available && !reserved.includes(id),
    );

  return (
    <main className={styles.controller}>
      <header>
        <h1>Perturbateur</h1>
        <p aria-label="Temps pour attaquer">{seconds} s</p>
      </header>
      {held ? (
        <p>
          Choisis un joueur pour mélanger ses choix à la prochaine question.
        </p>
      ) : (
        <p>
          {launched
            ? "Perturbateur lancé."
            : "En attente de la prochaine question."}
        </p>
      )}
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
      {held && (
        <button
          type="button"
          className={styles.launch}
          disabled={!canLaunch}
          onClick={async () => {
            if (!canLaunch || !selected) return;
            setPending(true);
            try {
              const reply = await onLaunch(selected);
              if (reply.ok) setLaunched(true);
              else setSelected(undefined);
            } finally {
              setPending(false);
            }
          }}
        >
          Lancer
        </button>
      )}
      <p role="status">{notice}</p>
    </main>
  );
}
