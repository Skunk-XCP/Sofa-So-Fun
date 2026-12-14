import { miniGameId, quizItemIds, quizStageMs } from "@sofa/shared/quiz";
import type { MiniGameId, QuizItem } from "@sofa/shared/quiz";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  MiniGameCountdown,
  miniGameCountdownMs,
  miniGameDefaults,
  miniGames,
} from "./mini-games";
import { QuizReward } from "./quiz-reward";
import styles from "./mini-games.module.css";

export const meta = () => [
  { title: "Labo mini-jeux | Sofa So Fun" },
  { name: "robots", content: "noindex" },
];

type Trial = {
  game: MiniGameId;
  settings: Record<string, number>;
  seed: number;
};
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

export default function MiniGamesLab() {
  const [game, setGame] = useState<MiniGameId>("memory");
  const [settings, setSettings] = useState(() => miniGameDefaults("memory"));
  const [attempts, setAttempts] = useState<Attempt[]>(readHistory);
  const [trial, setTrial] = useState<Trial>();
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<Attempt>();
  const [startsAt, setStartsAt] = useState<number>();
  const [reward, setReward] = useState<QuizItem>();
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
    setRun((number) => number + 1);
    setSettings(next.settings);
    setResult(undefined);
    setReward(undefined);
    setStartsAt(Date.now() + miniGameCountdownMs);
    setTrial(next);
  }
  const begin = useCallback(() => {
    if (!trial || playing.current) return;
    playing.current = { trial, start: performance.now() };
    setStartsAt(undefined);
  }, [trial]);

  function leaveTrial() {
    playing.current = null;
    setStartsAt(undefined);
    setTrial(undefined);
    setResult(undefined);
    setReward(undefined);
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

  function revealReward() {
    const item = quizItemIds[Math.floor(Math.random() * quizItemIds.length)];
    setReward((current) => current ?? item);
  }

  useEffect(() => {
    if (!result?.success || reward) return;
    const timer = setTimeout(revealReward, quizStageMs.reward);
    return () => clearTimeout(timer);
  }, [result, reward]);

  if (result?.success) {
    return (
      <QuizReward
        item={reward}
        onOpen={async () => {
          revealReward();
          return true;
        }}
      >
        <p>
          Score {result.score} · {result.elapsed.toFixed(1)} s
        </p>
        <div className={styles.resultActions}>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => launch(result)}
          >
            Rejouer le même essai
          </button>
          <button
            type="button"
            className={styles.secondary}
            onClick={leaveTrial}
          >
            Retour au labo
          </button>
        </div>
      </QuizReward>
    );
  }

  if (trial) {
    const { Component, label } = miniGames[trial.game];
    return (
      <main
        className={
          trial.game === "shooter"
            ? `${styles.main} ${styles.gameScreen} ${styles.arcade}`
            : `${styles.main} ${styles.gameScreen}`
        }
      >
        <div className={styles.top}>
          <h1>{label}</h1>
          {!result && (
            <button
              type="button"
              className={styles.secondary}
              onClick={leaveTrial}
            >
              Quitter
            </button>
          )}
        </div>
        <div className={styles.stage}>
          <div
            className={styles.board}
            inert={startsAt !== undefined || Boolean(result)}
          >
            <Component
              key={run}
              settings={trial.settings}
              seed={trial.seed}
              started={startsAt === undefined}
              finished={Boolean(result)}
              onFinish={finish}
            />
          </div>
          {startsAt !== undefined && (
            <MiniGameCountdown startsAt={startsAt} onStart={begin} />
          )}
          {result && (
            <section
              className={styles.resultSheet}
              aria-label="Résultat du mini-jeu"
            >
              <h2 className={styles.outcome} data-victory={result.success}>
                {result.success ? "Victoire" : "Échec"}
              </h2>
              <p>
                Score {result.score} · {result.elapsed.toFixed(1)} s
              </p>
              <div className={styles.resultActions}>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => launch(result)}
                >
                  Rejouer le même essai
                </button>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={leaveTrial}
                >
                  Retour au labo
                </button>
              </div>
            </section>
          )}
        </div>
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
            const selectedGame = miniGameId.parse(event.target.value);
            setGame(selectedGame);
            setSettings(miniGameDefaults(selectedGame));
          }}
        >
          {Object.entries(miniGames).map(([id, definition]) => (
            <option value={id} key={id}>
              {definition.label}
            </option>
          ))}
        </select>
        <p>{selected.instruction}</p>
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
              onClick={() => setSettings(miniGameDefaults(game))}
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
