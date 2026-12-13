import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import type { GameProps } from "./mini-games";
import { randomNumber } from "./mini-game-random";
import styles from "./mini-games.module.css";

const width = 360;
const height = 620;
const pilotY = 500;
type Enemy = {
  lane: number;
  x: number;
  y: number;
  hp: number;
  diver: boolean;
  age: number;
  fireAt: number;
};
type Bolt = { x: number; y: number; vx: number; vy: number };
type Burst = { x: number; y: number; age: number; color: string };

function clampX(x: number) {
  return Math.min(width - 22, Math.max(22, x));
}

function ship(ctx: CanvasRenderingContext2D, color: string, enemy: boolean) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.lineTo(22, 12);
  ctx.lineTo(11, 9);
  ctx.lineTo(7, 16);
  ctx.lineTo(-7, 16);
  ctx.lineTo(-11, 9);
  ctx.lineTo(-22, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#182344";
  ctx.fillRect(-6, -7, 12, 16);
  ctx.fillStyle = enemy ? "#fff098" : "#f1ffff";
  ctx.fillRect(-3, -9, 6, 12);
}

export function Shooter({ seed, settings, started, onFinish }: GameProps) {
  const { seconds, lives, frequency, speed, fireRate, goal } = settings;
  const canvas = useRef<HTMLCanvasElement>(null);
  const position = useRef(width / 2);
  const shotRequested = useRef(false);
  const drag = useRef<number | null>(null);
  const [hud, setHud] = useState({ hp: lives, score: 0, remaining: seconds });

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const context = ctx;
    const pick = randomNumber(seed);
    const starRandom = randomNumber(seed ^ 0x32154);
    const stars = Array.from({ length: 76 }, () => ({
      x: starRandom(width),
      y: starRandom(height),
      layer: 1 + starRandom(3),
    }));
    const sky = ctx.createLinearGradient(0, 0, width, height);
    sky.addColorStop(0, "#0b1030");
    sky.addColorStop(0.52, "#1c1646");
    sky.addColorStop(1, "#080d28");
    const nebula = ctx.createRadialGradient(65, 175, 0, 65, 175, 265);
    nebula.addColorStop(0, "#44d4ed34");
    nebula.addColorStop(0.42, "#775ce646");
    nebula.addColorStop(1, "#120e3800");
    const enemies: Enemy[] = [];
    let incoming: Bolt[] = [];
    let shots: Bolt[] = [];
    let bursts: Burst[] = [];
    let hp = lives,
      score = 0,
      nextSpawn = 0,
      nextShot = 0,
      shieldUntil = 0,
      frame = 0;
    let previous = performance.now();
    const start = previous;

    function impact(elapsed: number) {
      if (elapsed < shieldUntil) return;
      hp--;
      shieldUntil = elapsed + 550;
      bursts.push({ x: position.current, y: pilotY, age: 0, color: "#ff81a5" });
    }

    function paint(elapsed: number) {
      context.fillStyle = sky;
      context.fillRect(0, 0, width, height);
      context.fillStyle = nebula;
      context.fillRect(0, 0, width, height);
      for (const star of stars) {
        const y = (star.y + elapsed * star.layer * 0.036) % height;
        context.fillStyle = star.layer === 3 ? "#96defd" : "#b9a7f470";
        context.fillRect(star.x, y, star.layer === 3 ? 2 : 1, star.layer + 1);
      }
      context.save();
      context.translate(position.current, pilotY);
      context.fillStyle = "#5ef5fc";
      context.beginPath();
      context.moveTo(-5, 14);
      context.lineTo(0, 30 + Math.sin(elapsed / 42) * 5);
      context.lineTo(5, 14);
      context.fill();
      ship(context, elapsed < shieldUntil ? "#ff91ba" : "#8dfaff", false);
      context.restore();
      for (const enemy of enemies) {
        context.save();
        context.translate(enemy.x, enemy.y);
        context.rotate(Math.PI);
        ship(
          context,
          enemy.hp > 1 ? "#ffcc7c" : enemy.diver ? "#ec90ff" : "#ff668f",
          true,
        );
        context.restore();
      }
      context.fillStyle = "#eaff9b";
      for (const shot of shots) context.fillRect(shot.x - 2, shot.y - 7, 4, 14);
      for (const bolt of incoming) {
        context.fillStyle = "#ff6191";
        context.beginPath();
        context.arc(bolt.x, bolt.y, 5, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#fff1bd";
        context.fillRect(bolt.x - 1, bolt.y - 1, 2, 2);
      }
      for (const burst of bursts) {
        context.globalAlpha = 1 - burst.age / 0.32;
        context.strokeStyle = burst.color;
        context.lineWidth = 2;
        for (let ray = 0; ray < 7; ray++) {
          const angle = (ray * Math.PI * 2) / 7;
          const radius = 8 + burst.age * 85;
          context.beginPath();
          context.moveTo(
            burst.x + Math.cos(angle) * radius,
            burst.y + Math.sin(angle) * radius,
          );
          context.lineTo(
            burst.x + Math.cos(angle) * (radius + 8),
            burst.y + Math.sin(angle) * (radius + 8),
          );
          context.stroke();
        }
      }
      context.globalAlpha = 1;
    }

    if (!started) {
      paint(0);
      return;
    }
    function draw(now: number) {
      const elapsed = now - start;
      const dt = Math.min(now - previous, 40) / 1000;
      previous = now;
      if (elapsed >= seconds * 1000 || hp <= 0) {
        onFinish({ success: hp > 0 && score >= goal, score });
        return;
      }
      if (elapsed >= nextSpawn) {
        const lane = 30 + pick(width - 60);
        enemies.push({
          lane,
          x: lane,
          y: -25,
          hp: pick(4) === 0 ? 2 : 1,
          diver: pick(3) === 0,
          age: 0,
          fireAt: 550 + pick(300),
        });
        nextSpawn += frequency;
      }
      if (shotRequested.current && elapsed >= nextShot) {
        shots.push({ x: position.current, y: pilotY - 20, vx: 0, vy: -570 });
        nextShot = elapsed + fireRate;
        shotRequested.current = false;
      }
      for (const shot of shots) {
        shot.y += dt * shot.vy;
        const enemy = enemies.find(
          (candidate) =>
            candidate.hp > 0 &&
            Math.abs(shot.x - candidate.x) < 18 &&
            Math.abs(shot.y - candidate.y) < 21,
        );
        if (!enemy) continue;
        shot.y = -10;
        if (--enemy.hp === 0) {
          score++;
          bursts.push({ x: enemy.x, y: enemy.y, age: 0, color: "#ffe38e" });
        }
      }
      shots = shots.filter((shot) => shot.y >= 0);
      for (let index = enemies.length - 1; index >= 0; index--) {
        const enemy = enemies[index];
        enemy.age += dt;
        enemy.y += dt * speed * (enemy.diver ? 1.65 : 1);
        enemy.x = enemy.diver
          ? clampX(
              enemy.x +
                Math.sign(position.current - enemy.x) *
                  Math.min(Math.abs(position.current - enemy.x), dt * 85),
            )
          : clampX(enemy.lane + Math.sin(enemy.age * 2.8) * 24);
        if (enemy.hp === 0 || enemy.y > pilotY + 45) {
          enemies.splice(index, 1);
          continue;
        }
        if (
          enemy.age * 1000 >= enemy.fireAt &&
          enemy.y > 55 &&
          enemy.y < pilotY - 115
        ) {
          const aim = (position.current - enemy.x) / (pilotY - enemy.y);
          incoming.push({
            x: enemy.x,
            y: enemy.y + 12,
            vy: speed + 165,
            vx: aim * (speed + 165),
          });
          enemy.fireAt += enemy.diver ? 800 : 1150;
        }
        if (
          Math.abs(enemy.y - pilotY) < 22 &&
          Math.abs(enemy.x - position.current) < 28
        ) {
          impact(elapsed);
          enemies.splice(index, 1);
        }
      }
      for (const bolt of incoming) {
        bolt.x += dt * bolt.vx;
        bolt.y += dt * bolt.vy;
        if (
          Math.abs(bolt.y - pilotY) < 14 &&
          Math.abs(bolt.x - position.current) < 15
        ) {
          impact(elapsed);
          bolt.y = height + 1;
        }
      }
      incoming = incoming.filter((bolt) => bolt.y <= height);
      bursts = bursts.filter((burst) => (burst.age += dt) < 0.32);
      paint(elapsed);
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
  }, [
    seed,
    started,
    seconds,
    lives,
    frequency,
    speed,
    fireRate,
    goal,
    onFinish,
  ]);

  function steer(event: PointerEvent<HTMLCanvasElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    position.current = clampX(((event.clientX - box.left) * width) / box.width);
  }

  return (
    <div className={styles.flightDeck}>
      <canvas
        ref={canvas}
        width={width}
        height={height}
        className={styles.canvas}
        aria-label="Zone de déplacement du vaisseau"
        onPointerDown={(event) => {
          if (!started || drag.current !== null) return;
          drag.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          steer(event);
        }}
        onPointerMove={(event) => {
          if (drag.current === event.pointerId) steer(event);
        }}
        onLostPointerCapture={(event) => {
          if (drag.current === event.pointerId) drag.current = null;
        }}
      />
      <dl className={styles.flightHud}>
        <div>
          <dt>Vies</dt>
          <dd>{Math.max(0, hud.hp)}</dd>
        </div>
        <div>
          <dt>Cibles</dt>
          <dd>
            {hud.score} / {goal}
          </dd>
        </div>
        <div>
          <dt>Temps</dt>
          <dd>{hud.remaining} s</dd>
        </div>
      </dl>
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
