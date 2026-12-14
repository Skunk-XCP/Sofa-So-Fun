import { miniGameLabels, quizStageMs } from "@sofa/shared/quiz";
import type { MiniGameId } from "@sofa/shared/quiz";
import { useEffect, useRef, useState } from "react";
import type { ComponentType, CSSProperties, PointerEvent } from "react";
import styles from "./mini-games.module.css";
import { Shooter } from "./mini-game-shooter";
import { randomNumber } from "./mini-game-random";
import { shuffleCups } from "./mini-game-cups";

type Result = { success: boolean; score: number };
export type GameProps = {
  settings: Record<string, number>;
  seed: number;
  started: boolean;
  finished: boolean;
  onFinish: (result: Result) => void;
};
type Setting = [
  label: string,
  initial: number,
  min: number,
  max: number,
  step?: number,
];

export const miniGameCountdownMs = quizStageMs.countdown;

export function MiniGameCountdown({
  startsAt,
  onStart,
}: {
  startsAt: number;
  onStart: () => void;
}) {
  const [seconds, setSeconds] = useState(() =>
    Math.max(1, Math.ceil((startsAt - Date.now()) / 1000)),
  );
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      const remaining = startsAt - Date.now();
      if (remaining <= 0) {
        onStart();
        return;
      }
      const next = Math.ceil(remaining / 1000);
      setSeconds(next);
      timer = setTimeout(tick, remaining - (next - 1) * 1000);
    }
    tick();
    return () => clearTimeout(timer);
  }, [startsAt, onStart]);
  return (
    <div
      className={styles.countdownOverlay}
      role="status"
      aria-label="Départ du mini-jeu"
    >
      <p>Départ dans</p>
      <strong key={seconds} className={styles.countdown}>
        {seconds}
      </strong>
    </div>
  );
}

function useCountdown(duration: number, onTimeout: () => void, started = true) {
  const deadline = useRef(Infinity);
  const [remaining, setRemaining] = useState(duration);
  const expire = useRef(onTimeout);
  expire.current = onTimeout;
  useEffect(() => {
    if (!started) return;
    deadline.current = performance.now() + duration * 1000;
    const timer = window.setInterval(() => {
      const ms = deadline.current - performance.now();
      setRemaining(Math.max(0, Math.ceil(ms / 1000)));
      if (ms <= 0) {
        window.clearInterval(timer);
        expire.current();
      }
    }, 75);
    return () => window.clearInterval(timer);
  }, [duration, started]);
  return {
    remaining,
    expired: () => !started || performance.now() >= deadline.current,
  };
}

const palette = [
  "Corail",
  "Or",
  "Menthe",
  "Azur",
  "Rose",
  "Violet",
  "Orange",
  "Turquoise",
];
const colors = [
  "#ff7378",
  "#ffda73",
  "#89efa1",
  "#83c6ff",
  "#ff9ed6",
  "#b799ff",
  "#ffa161",
  "#5aefda",
];

function Memory({ seed, settings, started, finished, onFinish }: GameProps) {
  const { count, length, flash, seconds } = settings;
  const [sequence] = useState(() => {
    const random = randomNumber(seed);
    return Array.from({ length }, () => random(count));
  });
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!started || step >= length * 2) return;
    const timer = window.setTimeout(
      () => setStep(step + 1),
      step % 2 === 0 ? flash : 150,
    );
    return () => window.clearTimeout(timer);
  }, [step, length, flash, started]);
  const showing = step < length * 2;
  const lit = started && showing && step % 2 === 0 ? sequence[step / 2] : -1;
  const [entered, setEntered] = useState(0);
  const [touched, setTouched] = useState<number>();
  return (
    <div className={`${styles.play} ${styles.memoryPlay}`}>
      {showing ? (
        <p>Observe la séquence</p>
      ) : (
        <Clock
          duration={seconds}
          running={!finished}
          onTimeout={() => onFinish({ success: false, score: entered })}
        >
          {(remaining) => <p>Reproduis la séquence · {remaining} s</p>}
        </Clock>
      )}
      <div className={styles.circle}>
        {palette.slice(0, count).map((name, index) => {
          const angle = (2 * Math.PI * index) / count - Math.PI / 2;
          return (
            <button
              type="button"
              key={name}
              className={styles.color}
              data-lit={lit === index}
              data-touched={touched === index}
              style={
                {
                  "--x": `${50 + 34 * Math.cos(angle)}%`,
                  "--y": `${50 + 34 * Math.sin(angle)}%`,
                  "--color": colors[index],
                } as CSSProperties
              }
              disabled={showing || finished}
              aria-label={name}
              onClick={() => {
                setTouched(index);
                if (sequence[entered] !== index)
                  onFinish({ success: false, score: entered });
                else {
                  setEntered(entered + 1);
                  if (entered + 1 === length)
                    onFinish({ success: true, score: length });
                }
              }}
            >
              {index + 1}
            </button>
          );
        })}
        <strong className={styles.circleCenter}>
          {showing ? "Observe" : `${entered} / ${length}`}
        </strong>
      </div>
    </div>
  );
}

function Clock({
  duration,
  running,
  onTimeout,
  children,
}: {
  duration: number;
  running: boolean;
  onTimeout: () => void;
  children: (remaining: number) => React.ReactNode;
}) {
  const { remaining } = useCountdown(duration, onTimeout, running);
  return children(remaining);
}

function Cups({ seed, settings, started, onFinish }: GameProps) {
  const { count, swaps, speed, seconds } = settings;
  const [moves] = useState(() => shuffleCups(seed, count, swaps));
  const lastMove = moves.frames.length - 1;
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!started || step > lastMove) return;
    const timer = window.setTimeout(
      () => setStep(step + 1),
      step === 0 ? 1100 : speed,
    );
    return () => window.clearTimeout(timer);
  }, [step, lastMove, speed, started]);
  const guessing = step > lastMove;
  const [choice, setChoice] = useState<{ cup: number | null }>();
  useEffect(() => {
    if (!choice) return;
    const success = choice.cup === moves.ball;
    const timer = window.setTimeout(
      () => onFinish({ success, score: Number(success) }),
      success ? 520 : 820,
    );
    return () => window.clearTimeout(timer);
  }, [choice, moves.ball, onFinish]);

  return (
    <div className={styles.cupStage}>
      <div className={styles.cupBackdrop} aria-hidden="true" />
      <div className={styles.cupPrompt}>
        {guessing ? (
          <Clock
            duration={seconds}
            running={!choice}
            onTimeout={() => setChoice({ cup: null })}
          >
            {(remaining) =>
              choice ? (
                <p>
                  {choice.cup === moves.ball
                    ? "Balle trouvée !"
                    : "La balle était ici"}
                </p>
              ) : (
                <p>
                  Où est la balle ? <strong>{remaining} s</strong>
                </p>
              )
            }
          </Clock>
        ) : (
          <p>{step === 0 ? "Repère la balle" : "Suis le gobelet"}</p>
        )}
      </div>
      <div className={styles.cups}>
        {moves.frames[0].map((id) => {
          const slot = moves.frames[Math.min(step, lastMove)].indexOf(id);
          const movement =
            step > 0 && step <= lastMove
              ? slot - moves.frames[step - 1].indexOf(id)
              : 0;
          const ballVisible =
            id === moves.ball && ((started && step === 0) || Boolean(choice));
          const raised = ballVisible || choice?.cup === id;
          const delayed = Boolean(
            choice && choice.cup !== null && choice.cup !== id && ballVisible,
          );
          return (
            <button
              type="button"
              key={id}
              disabled={!guessing || Boolean(choice)}
              aria-label={`Gobelet ${slot + 1}`}
              className={styles.cup}
              data-raised={raised}
              data-delayed={delayed}
              style={
                {
                  left: `${((slot + 0.5) * 100) / count}%`,
                  width: `${88 / count}%`,
                  transitionDuration: `${speed * 0.82}ms`,
                  "--swap-ms": `${speed * 0.82}ms`,
                } as CSSProperties
              }
              onClick={() => {
                if (!choice) setChoice({ cup: id });
              }}
            >
              <span className={styles.cupShadow} aria-hidden="true" />
              {ballVisible && (
                <span
                  className={styles.ball}
                  role="img"
                  aria-label="Balle dorée"
                />
              )}
              <span
                key={step}
                data-move={movement || undefined}
                className={styles.cupMotion}
                aria-hidden="true"
              >
                <span className={styles.cupShape}>
                  <span />
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Tap({ seed, settings, started, finished, onFinish }: GameProps) {
  const { seconds, speed, goal, decoys } = settings;
  const [target, setTarget] = useState(-1);
  const [decoy, setDecoy] = useState(-1);
  const [points, setPoints] = useState(0);
  const targetRef = useRef(-1);
  const hit = useRef(false);
  const { remaining, expired } = useCountdown(
    seconds,
    () => onFinish({ success: points >= goal, score: points }),
    started && !finished,
  );
  useEffect(() => {
    if (!started || finished) return;
    const random = randomNumber(seed);
    targetRef.current = -1;
    function showTarget() {
      const previous = targetRef.current;
      const next = previous < 0 ? random(9) : (previous + 1 + random(8)) % 9;
      targetRef.current = next;
      hit.current = false;
      setTarget(next);
      setDecoy(decoys ? (next + 1 + random(8)) % 9 : -1);
    }
    showTarget();
    const timer = window.setInterval(showTarget, speed);
    return () => window.clearInterval(timer);
  }, [seed, decoys, speed, started, finished]);
  return (
    <div className={`${styles.play} ${styles.tapPlay}`}>
      <p>
        {points} / {goal} points · {remaining} s
      </p>
      <div className={styles.tiles}>
        {Array.from({ length: 9 }, (_, index) => (
          <button
            type="button"
            key={index}
            data-hit={hit.current && index === target}
            data-target={
              index === target ? "good" : index === decoy ? "bad" : undefined
            }
            aria-label={
              index === target
                ? "Bonne cible"
                : index === decoy
                  ? "Fausse cible"
                  : `Case ${index + 1}`
            }
            onClick={() => {
              if (
                expired() ||
                hit.current ||
                (index !== target && index !== decoy)
              )
                return;
              hit.current = true;
              const score = Math.max(0, points + (index === target ? 1 : -1));
              setPoints(score);
              if (score >= goal) onFinish({ success: true, score });
            }}
          >
            {index === target ? "✓" : index === decoy ? "×" : ""}
          </button>
        ))}
      </div>
    </div>
  );
}

function neighbors(index: number, size: number) {
  return [
    index - size,
    index + size,
    index % size > 0 ? index - 1 : -1,
    index % size < size - 1 ? index + 1 : -1,
  ].filter((position) => position >= 0 && position < size * size);
}

function Puzzle({ seed, settings, started, finished, onFinish }: GameProps) {
  const { size, scramble, seconds } = settings;
  const [tiles, setTiles] = useState(() => {
    const random = randomNumber(seed);
    const count = size * size;
    const board = Array.from(
      { length: count },
      (_, index) => (index + 1) % count,
    );
    let blank = count - 1;
    let previous = -1;
    for (let index = 0; index < scramble; index++) {
      const choices = neighbors(blank, size).filter(
        (position) => position !== previous,
      );
      const move = choices[random(choices.length)];
      [board[blank], board[move]] = [board[move], board[blank]];
      previous = blank;
      blank = move;
    }
    if (board.every((tile, index) => tile === (index + 1) % count)) {
      [board[blank], board[previous]] = [board[previous], board[blank]];
    }
    return board;
  });
  const [moves, setMoves] = useState(0);
  const { remaining, expired } = useCountdown(
    seconds,
    () => onFinish({ success: false, score: moves }),
    started && !finished,
  );
  const blank = tiles.indexOf(0);
  const board = useRef<HTMLDivElement>(null);
  const gesture = useRef<{
    id: number;
    tile: number;
    x: number;
    y: number;
    travel: number;
    dx: number;
    dy: number;
  } | null>(null);
  const [slide, setSlide] = useState<{ tile: number; x: number; y: number }>();

  function move(index: number) {
    if (expired()) return;
    const next = [...tiles];
    [next[index], next[blank]] = [next[blank], next[index]];
    setTiles(next);
    setMoves(moves + 1);
    if (next.every((value, position) => value === (position + 1) % next.length))
      onFinish({ success: true, score: moves + 1 });
  }

  function startSlide(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (expired() || gesture.current || event.button !== 0) return;
    const destination = board.current
      ?.querySelector('[data-empty="true"]')
      ?.getBoundingClientRect();
    if (!destination) return;
    const tile = event.currentTarget.getBoundingClientRect();
    const dx = Math.sign(destination.left - tile.left);
    const dy = Math.sign(destination.top - tile.top);
    const travel =
      Math.abs(destination.left - tile.left) +
      Math.abs(destination.top - tile.top);
    gesture.current = {
      id: event.pointerId,
      tile: index,
      x: event.clientX,
      y: event.clientY,
      dx,
      dy,
      travel,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function distance(
    event: PointerEvent<HTMLButtonElement>,
    active: NonNullable<typeof gesture.current>,
  ) {
    return (
      (event.clientX - active.x) * active.dx +
      (event.clientY - active.y) * active.dy
    );
  }

  return (
    <div className={`${styles.play} ${styles.puzzlePlay}`}>
      <p>
        {moves} déplacements · {remaining} s
      </p>
      <div
        ref={board}
        className={`${styles.tiles} ${styles.puzzleBoard}`}
        style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
      >
        {tiles.map((tile, index) => {
          const canMove = tile !== 0 && neighbors(blank, size).includes(index);
          const moving = slide?.tile === index ? slide : undefined;
          return (
            <button
              type="button"
              key={tile}
              aria-label={tile ? `Tuile ${tile}` : "Case vide"}
              data-empty={tile === 0}
              data-moving={Boolean(moving)}
              disabled={!started || !canMove}
              style={
                moving
                  ? { transform: `translate(${moving.x}px, ${moving.y}px)` }
                  : undefined
              }
              onPointerDown={(event) => startSlide(event, index)}
              onPointerMove={(event) => {
                const active = gesture.current;
                if (!active || active.id !== event.pointerId) return;
                const offset = Math.min(
                  active.travel,
                  Math.max(0, distance(event, active)),
                );
                setSlide({
                  tile: index,
                  x: offset * active.dx,
                  y: offset * active.dy,
                });
              }}
              onPointerUp={(event) => {
                const active = gesture.current;
                if (!active || active.id !== event.pointerId) return;
                gesture.current = null;
                setSlide(undefined);
                const shift = distance(event, active);
                const tap =
                  Math.hypot(
                    event.clientX - active.x,
                    event.clientY - active.y,
                  ) < 8;
                if (tap || shift >= active.travel * 0.32) move(index);
              }}
              onLostPointerCapture={(event) => {
                if (gesture.current?.id !== event.pointerId) return;
                gesture.current = null;
                setSlide(undefined);
              }}
              onClick={(event) => {
                if (event.detail === 0 && canMove) move(index);
              }}
            >
              {tile || ""}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const miniGames: Record<
  MiniGameId,
  {
    label: string;
    instruction: string;
    settings: Record<string, Setting>;
    Component: ComponentType<GameProps>;
  }
> = {
  memory: {
    label: miniGameLabels.memory,
    instruction:
      "Observe les cases qui s’allument puis touche-les dans le même ordre.",
    Component: Memory,
    settings: {
      count: ["Couleurs", 5, 3, 8],
      length: ["Longueur de la séquence", 6, 3, 12],
      flash: ["Illumination (ms)", 700, 200, 1200, 50],
      seconds: ["Temps de reproduction (s)", 8, 3, 15],
    },
  },
  cups: {
    label: miniGameLabels.cups,
    instruction: "Suis le gobelet qui cache la balle puis touche-le.",
    Component: Cups,
    settings: {
      count: ["Gobelets", 3, 3, 5],
      swaps: ["Permutations", 7, 5, 14],
      speed: ["Durée d’une permutation (ms)", 440, 220, 900, 20],
      seconds: ["Temps de réponse (s)", 5, 2, 10],
    },
  },
  tap: {
    label: miniGameLabels.tap,
    instruction: "Touche les ✓ pour marquer. Les × te font perdre un point.",
    Component: Tap,
    settings: {
      seconds: ["Durée (s)", 10, 5, 20],
      speed: ["Renouvellement des cibles (ms)", 650, 250, 1500, 50],
      goal: ["Points à atteindre", 10, 3, 20],
      decoys: ["Fausses cibles", 1, 0, 1],
    },
  },
  puzzle: {
    label: miniGameLabels.puzzle,
    instruction:
      "Fais glisser les tuiles voisines dans le vide. Remets-les dans l’ordre, case vide en bas à droite.",
    Component: Puzzle,
    settings: {
      size: ["Côté de la grille", 3, 3, 4],
      scramble: ["Déplacements de mélange", 7, 2, 20],
      seconds: ["Durée (s)", 15, 5, 30],
    },
  },
  shooter: {
    label: miniGameLabels.shooter,
    instruction:
      "Glisse sur le pavé du bas pour déplacer le vaisseau. Utilise l’un des deux boutons pour tirer. Atteins l’objectif avant la fin du chrono ou la perte de tes vies.",
    Component: Shooter,
    settings: {
      seconds: ["Durée (s)", 15, 5, 30],
      lives: ["Points de vie", 3, 1, 5],
      frequency: ["Intervalle entre ennemis (ms)", 650, 350, 1500, 50],
      speed: ["Vitesse des ennemis", 110, 50, 220, 10],
      fireRate: ["Intervalle minimal entre tirs (ms)", 200, 100, 550, 50],
      goal: ["Ennemis à détruire", 15, 1, 18],
    },
  },
};

export function miniGameDefaults(game: MiniGameId) {
  return Object.fromEntries(
    Object.entries(miniGames[game].settings).map(([key, [, initial]]) => [
      key,
      initial,
    ]),
  );
}
