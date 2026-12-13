import { useState } from "react";
import type { CSSProperties } from "react";
import { miniGameIds, miniGameLabels, quizStageMs } from "@sofa/shared/quiz";
import type { MiniGameId } from "@sofa/shared/quiz";
import { miniGameDefaults, miniGames } from "./mini-games";
import gameStyle from "./mini-games.module.css";
import styles from "./quiz-mini-game.module.css";

type Stage = "wheel" | "countdown" | "mini";
const sector = 360 / miniGameIds.length;
const icons = { memory: "✦", cups: "●", tap: "ϟ", puzzle: "◈", shooter: "▲" };

export function QuizWheel({
  game,
  stage,
  remaining,
  paused,
}: {
  game: MiniGameId;
  stage: Stage;
  remaining: number;
  paused: boolean;
}) {
  const index = miniGameIds.indexOf(game);
  const progress = stage === "wheel" ? 1 - remaining / quizStageMs.wheel : 1;
  const angle = (360 * 5 - index * sector) * (1 - (1 - progress) ** 3.4);
  return (
    <main className={styles.projection}>
      <div className={styles.wheelHousing}>
        <span className={styles.pointer} aria-hidden="true" />
        <div
          className={styles.wheel}
          data-spinning={stage === "wheel"}
          style={{ "--angle": `${angle}deg` } as CSSProperties}
          aria-label="Roue des mini-jeux"
        >
          {miniGameIds.map((id, slot) => {
            const radians = (slot * sector * Math.PI) / 180;
            return (
              <span
                key={id}
                className={styles.sectorLabel}
                style={
                  {
                    "--x": `${50 + 33 * Math.sin(radians)}%`,
                    "--y": `${50 - 33 * Math.cos(radians)}%`,
                    "--tilt": `${slot * sector}deg`,
                  } as CSSProperties
                }
              >
                <b aria-hidden="true">{icons[id]}</b>
                {miniGameLabels[id]}
              </span>
            );
          })}
        </div>
      </div>
      <section className={styles.drawStatus}>
        {stage === "wheel" ? (
          <h1>Roue des mini-jeux</h1>
        ) : (
          <h1>{miniGameLabels[game]}</h1>
        )}
        {paused ? (
          <p>En pause</p>
        ) : stage === "countdown" ? (
          <p className={styles.digits} aria-label="Départ du mini-jeu">
            {Math.ceil(remaining / 1000)}
          </p>
        ) : stage === "mini" ? (
          <p>À vous de jouer sur vos téléphones</p>
        ) : null}
      </section>
    </main>
  );
}

export function QuizMiniGame({
  draw,
  stage,
  remaining,
  onPause,
}: {
  draw: { game: MiniGameId; seed: number };
  stage: Stage;
  remaining: number;
  onPause: () => void;
}) {
  const { label, Component } = miniGames[draw.game];
  const [settings] = useState(() => miniGameDefaults(draw.game));
  const [result, setResult] = useState<{ success: boolean; score: number }>();
  if (stage === "wheel")
    return (
      <main className={styles.waiting}>
        <h1>Regarde la TV</h1>
        <p>La roue choisit le prochain mini-jeu.</p>
        <button type="button" onClick={onPause}>
          Mettre en pause
        </button>
      </main>
    );
  return (
    <main
      className={`${gameStyle.main} ${gameStyle.gameScreen}${draw.game === "shooter" ? ` ${gameStyle.arcade}` : ""}`}
    >
      <div className={gameStyle.top}>
        <h1>{label}</h1>
        <button type="button" className={gameStyle.secondary} onClick={onPause}>
          Mettre en pause
        </button>
      </div>
      <div className={gameStyle.stage}>
        <div
          className={gameStyle.board}
          inert={stage === "countdown" || Boolean(result)}
        >
          <Component
            settings={settings}
            seed={draw.seed}
            started={stage === "mini"}
            finished={Boolean(result)}
            onFinish={setResult}
          />
        </div>
        {stage === "countdown" && (
          <div
            className={gameStyle.countdownOverlay}
            role="status"
            aria-label="Départ du mini-jeu"
          >
            <strong className={gameStyle.countdown}>
              {Math.ceil(remaining / 1000)}
            </strong>
          </div>
        )}
        {result && (
          <section className={gameStyle.resultSheet}>
            <h2 className={gameStyle.outcome} data-victory={result.success}>
              {result.success ? "Victoire" : "Échec"}
            </h2>
            <p>Le quiz reprend dans quelques secondes.</p>
          </section>
        )}
      </div>
    </main>
  );
}
