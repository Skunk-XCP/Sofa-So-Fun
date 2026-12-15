import { wheelMotion } from "./wheel-motion";
import { wheelTiming } from "@sofa/shared/quiz";
import { Presenter } from "./presenter";
import type { quizPresenters } from "@sofa/shared/quiz";
import { useState, useEffect, useRef, useCallback } from "react";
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
  presenter,
  game,
  stage,
  remaining,
  paused,
}: {
  presenter: (typeof quizPresenters)[number];
  game: MiniGameId;
  stage: Stage;
  remaining: number;
  paused: boolean;
}) {
  return (
    <main className={styles.projection}>
      <WheelScene
        live
        presenter={presenter}
        game={game}
        elapsed={
          stage === "wheel" ? quizStageMs.wheel - remaining : quizStageMs.wheel
        }
        paused={paused || stage !== "wheel"}
      />
      <section className={styles.drawStatus}>
        {stage === "wheel" ? (
          <h1>Roue des mini-jeux</h1>
        ) : (
          <h1>{miniGameLabels[game]}</h1>
        )}
        {paused ? (
          <p>En pause</p>
        ) : stage === "wheel" &&
          remaining <= quizStageMs.wheel - wheelTiming.stop ? (
          <p className={styles.winner}>{miniGameLabels[game]}</p>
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

// Shared clock and geometry for the lab and TV. Coordinates are expressed
// in the mirrored character artboard, whose local hinge is (580,386).
export function WheelScene({
  presenter,
  game = miniGameIds[0],
  elapsed = wheelTiming.reach,
  live = false,
  paused = false,
  className = "",
}: {
  presenter: (typeof quizPresenters)[number];
  game?: MiniGameId;
  elapsed?: number;
  live?: boolean;
  paused?: boolean;
  className?: string;
}) {
  const [clock, setClock] = useState(elapsed);
  useEffect(() => {
    const start = performance.now() - elapsed;
    let frame = 0;
    function tick() {
      const ms = paused
        ? elapsed
        : Math.min(quizStageMs.wheel, performance.now() - start);
      setClock(ms);
      if (!paused && ms < quizStageMs.wheel)
        frame = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [elapsed, paused]);

  const { pull, angle, spinning } = wheelMotion(clock, game);
  const tilt = 1.78 * pull - 0.89;
  const lever =
    !live || (clock >= wheelTiming.reach && clock < wheelTiming.spin + 350);
  const mood =
    clock < wheelTiming.spin
      ? "Parole"
      : clock < wheelTiming.brake
        ? "Attente"
        : clock < wheelTiming.stop
          ? "Suspense"
          : clock < quizStageMs.wheel
            ? "Célébration"
            : "Attente";
  return (
    <div className={styles.scene + " " + className}>
      <div className={styles.wheelHousing}>
        <span className={styles.pointer} aria-hidden="true" />
        <div
          className={styles.wheel}
          data-spinning={spinning}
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

        <svg className={styles.lever} viewBox="0 0 580 580" aria-hidden="true">
          <g transform="translate(580 290)" stroke="#180e28" strokeWidth="5">
            <g data-handle="" transform={`rotate(${(tilt * 180) / Math.PI})`}>
              <rect
                x="0"
                y="-10"
                width="116"
                height="20"
                rx="8"
                fill="#a5aabe"
              />
              <path d="M12 -4 H105" stroke="#fff9ed" strokeWidth="4" />
              <circle cx="116" r="32" fill="#ff275c" />
              <circle cx="111" cy="-19" r="7" stroke="none" fill="#ffb7bd" />
            </g>
            <circle r="26" fill="#ffcc58" />
            <circle r="12" fill="#714057" />
          </g>
        </svg>
      </div>
      <Presenter
        className={styles.leverHost + " " + (lever ? "" : styles.hidden)}
        name={presenter}
        mood="Levier"
        pull={pull}
      />
      {live && (
        <Presenter
          variant={clock < wheelTiming.brake ? 1 : 0}
          name={presenter}
          mood={mood}
          className={styles.leverHost + " " + (lever ? styles.hidden : "")}
        />
      )}
    </div>
  );
}

export function QuizMiniGame({
  draw,
  stage,
  remaining,
  onPause,
  onResult,
  savedOutcome,
}: {
  draw: { game: MiniGameId; seed: number };
  stage: Stage;
  remaining: number;
  onPause: () => void;
  onResult: (success: boolean) => void;
  savedOutcome?: "win" | "loss";
}) {
  const { label, Component } = miniGames[draw.game];
  const [settings] = useState(() => miniGameDefaults(draw.game));
  const [localOutcome, setLocalOutcome] = useState<boolean>();
  const outcome =
    savedOutcome === undefined ? localOutcome : savedOutcome === "win";
  const report = useRef(onResult);
  report.current = onResult;
  const finish = useCallback(({ success }: { success: boolean }) => {
    setLocalOutcome(success);
    report.current(success);
  }, []);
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
          inert={stage === "countdown" || outcome !== undefined}
        >
          <Component
            settings={settings}
            seed={draw.seed}
            started={stage === "mini"}
            finished={outcome !== undefined}
            onFinish={finish}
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
        {outcome !== undefined && (
          <section className={gameStyle.resultSheet}>
            <h2 className={gameStyle.outcome} data-victory={outcome}>
              {outcome ? "Victoire" : "Échec"}
            </h2>
            <p role="status">En attente des autres joueurs…</p>
          </section>
        )}
      </div>
    </main>
  );
}
