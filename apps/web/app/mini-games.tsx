import { useEffect, useRef, useState } from "react";
import type { ComponentType, CSSProperties } from "react";
import styles from "./mini-games.module.css";

type Result = { success: boolean; score: number };
export type GameProps = {
  settings: Record<string, number>;
  seed: number;
  onFinish: (result: Result) => void;
};
type Setting = [
  label: string,
  initial: number,
  min: number,
  max: number,
  step?: number,
];

export const miniGameCountdownMs = 3_000;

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
      className={styles.transition}
      role="status"
      aria-label="Départ du mini-jeu"
    >
      <p>Départ dans</p>
      <strong className={styles.countdown}>{seconds}</strong>
    </div>
  );
}

function randomNumber(seed: number) {
  let state = seed;
  return (max: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * max);
  };
}

function useCountdown(duration: number, onTimeout: () => void) {
  const deadline = useRef(performance.now() + duration * 1000);
  const [remaining, setRemaining] = useState(duration);
  const expire = useRef(onTimeout);
  expire.current = onTimeout;
  useEffect(() => {
    const timer = window.setInterval(() => {
      const ms = deadline.current - performance.now();
      setRemaining(Math.max(0, Math.ceil(ms / 1000)));
      if (ms <= 0) {
        window.clearInterval(timer);
        expire.current();
      }
    }, 75);
    return () => window.clearInterval(timer);
  }, []);
  return { remaining, expired: () => performance.now() >= deadline.current };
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

function Memory({ seed, settings, onFinish }: GameProps) {
  const { count, length, flash, seconds } = settings;
  const [sequence] = useState(() => {
    const random = randomNumber(seed);
    return Array.from({ length }, () => random(count));
  });
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step >= length * 2) return;
    const timer = window.setTimeout(
      () => setStep(step + 1),
      step % 2 === 0 ? flash : 150,
    );
    return () => window.clearTimeout(timer);
  }, [step, length, flash]);
  const showing = step < length * 2;
  const lit = showing && step % 2 === 0 ? sequence[step / 2] : -1;
  const [entered, setEntered] = useState(0);
  return (
    <div className={styles.play}>
      {showing ? (
        <p>Observe la séquence</p>
      ) : (
        <Clock
          duration={seconds}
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
              style={
                {
                  "--x": `${50 + 34 * Math.cos(angle)}%`,
                  "--y": `${50 + 34 * Math.sin(angle)}%`,
                  "--color": colors[index],
                } as CSSProperties
              }
              disabled={showing}
              aria-label={name}
              onClick={() => {
                if (sequence[entered] !== index)
                  onFinish({ success: false, score: entered });
                else if (entered + 1 === length)
                  onFinish({ success: true, score: length });
                else setEntered(entered + 1);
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
  onTimeout,
  children,
}: {
  duration: number;
  onTimeout: () => void;
  children: (remaining: number) => React.ReactNode;
}) {
  const { remaining } = useCountdown(duration, onTimeout);
  return children(remaining);
}

function Cups({ seed, settings, onFinish }: GameProps) {
  const { count, swaps, speed, seconds } = settings;
  const [moves] = useState(() => {
    const random = randomNumber(seed);
    const frames = [Array.from({ length: count }, (_, id) => id)];
    for (let index = 0; index < swaps; index++) {
      const next = [...frames[index]];
      const first = random(count - 1);
      const second = first + 1;
      [next[first], next[second]] = [next[second], next[first]];
      frames.push(next);
    }
    return { frames, ball: random(count) };
  });
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step > swaps) return;
    const timer = window.setTimeout(
      () => setStep(step + 1),
      step === 0 ? 1100 : speed,
    );
    return () => window.clearTimeout(timer);
  }, [step, swaps, speed]);
  const guessing = step > swaps;
  return (
    <div className={styles.play}>
      {guessing ? (
        <Clock
          duration={seconds}
          onTimeout={() => onFinish({ success: false, score: 0 })}
        >
          {(remaining) => <p>Où est la balle ? · {remaining} s</p>}
        </Clock>
      ) : (
        <p>{step === 0 ? "Repère la balle" : "Suis le gobelet"}</p>
      )}
      <div className={styles.cups}>
        {moves.frames[0].map((id) => {
          const slot = moves.frames[Math.min(step, swaps)].indexOf(id);
          const movement =
            step > 0 && step <= swaps
              ? slot - moves.frames[step - 1].indexOf(id)
              : 0;
          return (
            <button
              type="button"
              key={id}
              disabled={!guessing}
              aria-label={`Gobelet ${slot + 1}`}
              className={styles.cup}
              style={{
                left: `${((slot + 0.5) * 100) / count}%`,
                width: `${80 / count}%`,
                transitionDuration: `${speed * 0.82}ms`,
              }}
              onClick={() =>
                onFinish({
                  success: id === moves.ball,
                  score: Number(id === moves.ball),
                })
              }
            >
              <span
                key={step}
                className={styles.cupShape}
                data-move={movement || undefined}
                style={{ animationDuration: `${speed * 0.82}ms` }}
              />
              {step === 0 && id === moves.ball && (
                <span className={styles.ball} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Tap({ seed, settings, onFinish }: GameProps) {
  const { seconds, speed, goal, decoys } = settings;
  const [target, setTarget] = useState(0);
  const [decoy, setDecoy] = useState(-1);
  const [points, setPoints] = useState(0);
  const targetRef = useRef(-1);
  const hit = useRef(false);
  const { remaining, expired } = useCountdown(seconds, () =>
    onFinish({ success: points >= goal, score: points }),
  );
  useEffect(() => {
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
  }, [seed, decoys, speed]);
  return (
    <div className={styles.play}>
      <p>
        {points} / {goal} points · {remaining} s
      </p>
      <div className={styles.tiles}>
        {Array.from({ length: 9 }, (_, index) => (
          <button
            type="button"
            key={index}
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
              if (score >= goal) onFinish({ success: true, score });
              else setPoints(score);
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

function Puzzle({ seed, settings, onFinish }: GameProps) {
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
  const { remaining, expired } = useCountdown(seconds, () =>
    onFinish({ success: false, score: moves }),
  );
  const blank = tiles.indexOf(0);
  return (
    <div className={styles.play}>
      <p>
        {moves} déplacements · {remaining} s
      </p>
      <div
        className={styles.tiles}
        style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
      >
        {tiles.map((tile, index) => (
          <button
            type="button"
            key={tile}
            aria-label={tile ? `Tuile ${tile}` : "Case vide"}
            data-empty={tile === 0}
            disabled={!tile || !neighbors(blank, size).includes(index)}
            onClick={() => {
              if (expired()) return;
              const next = [...tiles];
              [next[index], next[blank]] = [next[blank], next[index]];
              if (
                next.every(
                  (value, position) => value === (position + 1) % next.length,
                )
              )
                onFinish({ success: true, score: moves + 1 });
              else {
                setTiles(next);
                setMoves(moves + 1);
              }
            }}
          >
            {tile || ""}
          </button>
        ))}
      </div>
    </div>
  );
}

function Shooter({ seed, settings, onFinish }: GameProps) {
  const { seconds, lives, frequency, speed, fireRate, goal } = settings;
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef(160);
  const shotRequested = useRef(false);
  const drag = useRef<number | null>(null);
  const [hud, setHud] = useState({ hp: lives, score: 0, remaining: seconds });
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    const ctx = context;
    const random = randomNumber(seed);
    const enemies: {
      x: number;
      y: number;
      hp: number;
      offensive: boolean;
      fired: boolean;
    }[] = [];
    let incoming: { x: number; y: number }[] = [];
    let protectedUntil = 0;
    function impact(elapsed: number) {
      if (elapsed < protectedUntil) return;
      hp--;
      protectedUntil = elapsed + 500;
    }
    let shots: { x: number; y: number }[] = [];
    let hp = lives,
      score = 0,
      nextSpawn = 0,
      nextShot = 0;
    let frame = 0,
      previous = performance.now();
    const start = previous;
    function draw(now: number) {
      const elapsed = now - start;
      const dt = Math.min(now - previous, 50) / 1000;
      previous = now;
      if (elapsed >= seconds * 1000 || hp <= 0) {
        onFinish({ success: hp > 0 && score >= goal, score });
        return;
      }
      if (elapsed >= nextSpawn) {
        enemies.push({
          x: 24 + random(272),
          y: -16,
          hp: random(3) === 0 ? 2 : 1,
          offensive: random(3) === 0,
          fired: false,
        });
        nextSpawn += frequency;
      }
      if (shotRequested.current && elapsed >= nextShot) {
        shots.push({ x: player.current, y: 344 });
        nextShot = elapsed + fireRate;
      }
      shotRequested.current = false;
      ctx.fillStyle = "#141222";
      ctx.fillRect(0, 0, 320, 380);
      ctx.fillStyle = elapsed < protectedUntil ? "#d691ab" : "#a7eaff";
      ctx.beginPath();
      ctx.moveTo(player.current, 340);
      ctx.lineTo(player.current - 16, 368);
      ctx.lineTo(player.current + 16, 368);
      ctx.closePath();
      ctx.fill();
      for (const shot of shots) {
        shot.y -= dt * 500;
        const enemy = enemies.find(
          (candidate) =>
            candidate.hp > 0 &&
            Math.abs(shot.x - candidate.x) < 16 &&
            Math.abs(shot.y - candidate.y) < 18,
        );
        if (enemy) {
          if (--enemy.hp === 0) score++;
          shot.y = -10;
        }
        ctx.fillStyle = "#e7ff83";
        ctx.fillRect(shot.x - 2, shot.y, 4, 12);
      }
      shots = shots.filter((shot) => shot.y >= 0);
      for (let index = enemies.length - 1; index >= 0; index--) {
        const enemy = enemies[index];
        enemy.y += dt * speed;
        if (enemy.hp === 0 || enemy.y >= 395) {
          enemies.splice(index, 1);
        } else {
          if (enemy.offensive && !enemy.fired && enemy.y > 105) {
            incoming.push({ x: enemy.x, y: enemy.y + 10 });
            enemy.fired = true;
          }
          if (
            Math.abs(enemy.y - 355) < 14 &&
            Math.abs(enemy.x - player.current) < 24
          ) {
            impact(elapsed);
            enemies.splice(index, 1);
            continue;
          }
          ctx.fillStyle =
            enemy.hp === 2
              ? "#ffc561"
              : enemy.offensive
                ? "#bc9aff"
                : "#ff7797";
          ctx.fillRect(enemy.x - 14, enemy.y - 10, 28, 20);
          ctx.fillRect(enemy.x - 9, enemy.y - 16, 18, 30);
        }
      }
      for (const shot of incoming) {
        shot.y += dt * (speed + 100);
        if (
          Math.abs(shot.y - 355) < 12 &&
          Math.abs(shot.x - player.current) < 17
        ) {
          impact(elapsed);
          shot.y = 400;
        }
        ctx.fillStyle = "#ff91ae";
        ctx.fillRect(shot.x - 3, shot.y, 6, 9);
      }
      incoming = incoming.filter((shot) => shot.y < 380);
      const remaining = Math.ceil(seconds - elapsed / 1000);
      setHud((current) =>
        current.hp === hp &&
        current.score === score &&
        current.remaining === remaining
          ? current
          : { hp, score, remaining },
      );
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [seed, seconds, lives, frequency, speed, fireRate, goal, onFinish]);
  return (
    <div className={styles.play}>
      <p>
        {Math.max(0, hud.hp)} PV · {hud.score} / {goal} détruits ·{" "}
        {hud.remaining} s
      </p>
      <canvas
        ref={canvas}
        width={320}
        height={380}
        className={styles.canvas}
        aria-label="Zone de déplacement du vaisseau"
        onPointerDown={(event) => {
          if (drag.current !== null) return;
          drag.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          const box = event.currentTarget.getBoundingClientRect();
          player.current = Math.max(
            16,
            Math.min(304, ((event.clientX - box.left) * 320) / box.width),
          );
        }}
        onPointerMove={(event) => {
          if (drag.current !== event.pointerId) return;
          const box = event.currentTarget.getBoundingClientRect();
          player.current = Math.max(
            16,
            Math.min(304, ((event.clientX - box.left) * 320) / box.width),
          );
        }}
        onLostPointerCapture={(event) => {
          if (drag.current === event.pointerId) drag.current = null;
        }}
      >
        Déplace le vaisseau horizontalement et utilise un bouton de tir.
      </canvas>
      <div className={styles.fire}>
        {["gauche", "droite"].map((side) => (
          <button
            type="button"
            key={side}
            aria-label={`Tirer à ${side}`}
            onPointerDown={() => {
              shotRequested.current = true;
            }}
            onClick={(event) => {
              if (event.detail === 0) shotRequested.current = true;
            }}
          >
            Tirer
          </button>
        ))}
      </div>
    </div>
  );
}

export const miniGames: Record<
  string,
  {
    label: string;
    instruction: string;
    settings: Record<string, Setting>;
    Component: ComponentType<GameProps>;
  }
> = {
  memory: {
    label: "Mémoire circulaire",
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
    label: "Bonneteau",
    instruction: "Suis le gobelet qui cache la balle puis touche-le.",
    Component: Cups,
    settings: {
      count: ["Gobelets", 3, 3, 5],
      swaps: ["Permutations", 7, 2, 14],
      speed: ["Durée d’une permutation (ms)", 440, 220, 900, 20],
      seconds: ["Temps de réponse (s)", 5, 2, 10],
    },
  },
  tap: {
    label: "Tap Tap",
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
    label: "Puzzle express",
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
    label: "Shoot’em up",
    instruction:
      "Fais glisser le doigt pour déplacer le vaisseau. Tire de l’autre main et évite les ennemis et leurs tirs.",
    Component: Shooter,
    settings: {
      seconds: ["Durée (s)", 15, 5, 30],
      lives: ["Points de vie", 3, 1, 5],
      frequency: ["Intervalle entre ennemis (ms)", 800, 350, 1500, 50],
      speed: ["Vitesse des ennemis", 110, 50, 220, 10],
      fireRate: ["Intervalle minimal entre tirs (ms)", 200, 100, 550, 50],
      goal: ["Ennemis à détruire", 6, 1, 18],
    },
  },
};
