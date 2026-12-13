import { useCallback, useRef, useState } from "react";
import { miniGames } from "./mini-games";
import styles from "./mini-games.module.css";

export const meta = () => [
  { title: "Labo mini-jeux | Sofa So Fun" },
  { name: "robots", content: "noindex" },
];

type Trial = { game: string; settings: Record<string, number>; seed: number };
type Attempt = Trial & { success: boolean; score: number; elapsed: number };
const storageKey = "sofa.mini-games.attempts";

function readHistory(): Attempt[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function defaults(game: string) {
  return Object.fromEntries(
    Object.entries(miniGames[game].settings).map(([key, [, initial]]) => [
      key,
      initial,
    ]),
  );
}

export default function MiniGamesLab() {
  const [game, setGame] = useState("memory");
  const [settings, setSettings] = useState(() => defaults("memory"));
  const [attempts, setAttempts] = useState<Attempt[]>(readHistory);
  const [trial, setTrial] = useState<Trial>();
  const [result, setResult] = useState<Attempt>();
  const playing = useRef<{ trial: Trial; start: number } | null>(null);
  const selected = miniGames[game];
  const history = attempts.filter((attempt) => attempt.game === game);
  const wins = history.filter((attempt) => attempt.success);
  const average = wins.length
    ? (
        wins.reduce((sum, attempt) => sum + attempt.elapsed, 0) / wins.length
      ).toFixed(1)
    : "—";

  function launch(next: Trial) {
    setSettings(next.settings);
    setResult(undefined);
    playing.current = { trial: next, start: performance.now() };
    setTrial(next);
  }
  const finish = useCallback(
    ({ success, score }: { success: boolean; score: number }) => {
      const active = playing.current;
      if (!active) return;
      playing.current = null;
      const entry = {
        ...active.trial,
        success,
        score,
        elapsed: (performance.now() - active.start) / 1000,
      };
      setTrial(undefined);
      setResult(entry);
      setAttempts((previous) => {
        const updated = [entry, ...previous];
        try {
          localStorage.setItem(storageKey, JSON.stringify(updated));
        } catch {
          // Keep this session playable when browser storage is unavailable.
        }
        return updated;
      });
    },
    [],
  );

  if (trial) {
    const { Component, label } = miniGames[trial.game];
    return (
      <main className={styles.main}>
        <div className={styles.top}>
          <h1>{label}</h1>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => {
              playing.current = null;
              setTrial(undefined);
            }}
          >
            Quitter
          </button>
        </div>
        <Component
          settings={trial.settings}
          seed={trial.seed}
          onFinish={finish}
        />
      </main>
    );
  }

  return (
    <main className={styles.main}>
      <h1>Labo mini-jeux</h1>
      <div className={styles.panel}>
        <label htmlFor="mini-game">Mini-jeu</label>
        <select
          id="mini-game"
          value={game}
          onChange={(event) => {
            setGame(event.target.value);
            setSettings(defaults(event.target.value));
            setResult(undefined);
          }}
        >
          {Object.entries(miniGames).map(([id, definition]) => (
            <option value={id} key={id}>
              {definition.label}
            </option>
          ))}
        </select>
        <p>{selected.instruction}</p>
        {result && (
          <p role="status" className={styles.result}>
            {result.success ? "Réussi" : "Échoué"} · Score {result.score} ·{" "}
            {result.elapsed.toFixed(1)} s
          </p>
        )}
        <button
          type="button"
          onClick={() =>
            launch({
              game,
              settings,
              seed: Math.floor(Math.random() * 4294967296),
            })
          }
        >
          Lancer l’essai
        </button>
        {result && (
          <button
            type="button"
            className={styles.secondary}
            onClick={() => launch(result)}
          >
            Rejouer le même essai
          </button>
        )}
        <details>
          <summary>Réglages</summary>
          <div className={styles.settings}>
            {Object.entries(selected.settings).map(
              ([key, [label, , min, max, step = 1]]) => (
                <label key={key}>
                  <span>
                    {label} <strong>{settings[key]}</strong>
                  </span>
                  <input
                    aria-label={label}
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={settings[key]}
                    onChange={(event) =>
                      setSettings({
                        ...settings,
                        [key]: Number(event.target.value),
                      })
                    }
                  />
                </label>
              ),
            )}
            <button
              type="button"
              className={styles.secondary}
              onClick={() => setSettings(defaults(game))}
            >
              Réinitialiser les paramètres
            </button>
          </div>
        </details>
      </div>
      <section className={styles.panel}>
        <h2>Historique</h2>
        <p>
          {history.length} essais · {wins.length} réussis ·{" "}
          {history.length - wins.length} échoués
        </p>
        <p>
          Taux de réussite{" "}
          {history.length
            ? `${Math.round((wins.length * 100) / history.length)} %`
            : "—"}{" "}
          · Temps moyen des réussites {average}
          {wins.length ? " s" : ""}
        </p>
        {history.length > 0 && (
          <ol className={styles.history}>
            {history.map((attempt, index) => (
              <li key={index}>
                <div className={styles.top}>
                  <span>
                    {attempt.success ? "Réussi" : "Échoué"} ·{" "}
                    {attempt.elapsed.toFixed(1)} s
                  </span>
                  <button
                    type="button"
                    className={styles.secondary}
                    onClick={() => launch(attempt)}
                  >
                    Rejouer
                  </button>
                </div>
                <details>
                  <summary>Paramètres de l’essai</summary>
                  <dl>
                    {Object.entries(attempt.settings).map(([key, value]) => (
                      <div key={key}>
                        <dt>{selected.settings[key]?.[0] ?? key}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
