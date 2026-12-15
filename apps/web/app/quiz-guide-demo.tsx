import { useEffect, useRef, useState } from "react";
import {
  isSabotage,
  quizItemIds,
  miniGameIds,
  type MiniGameId,
} from "@sofa/shared/quiz";
import type { DemoId } from "./quiz-guide";
import { QuizAnswerOptions } from "./quiz-answer-options";
import { ItemIcon } from "./quiz-phone";
import { createSphere } from "./quiz-sphere";
import s from "./quiz-guide.module.css";

function Finger({
  x,
  y,
  press = false,
}: {
  x: number;
  y: number;
  press?: boolean;
}) {
  return (
    <svg
      className={s.hand}
      style={{
        left: x + "%",
        top: y + "%",
        transform: "scale(" + (press ? 0.78 : 1) + ")",
      }}
      viewBox="0 0 56 64"
    >
      <circle
        cx="18"
        cy="12"
        r="10"
        stroke="#ffe369"
        strokeWidth="3"
        fill="#ffcc4444"
      />
      <path
        fill="white"
        stroke="#091537"
        strokeWidth="3"
        d="M13 34V13a5 5 0 0 1 10 0v12q6-5 10 1 7-3 10 4 9-2 9 8l-4 18H20L3 37q-3-9 5-7Z"
      />
    </svg>
  );
}
function Sphere({ time }: { time: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const animation = useRef<{
    draw: ReturnType<typeof createSphere>;
    start: number;
    last: number;
  } | null>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    if (!animation.current || time < animation.current.last)
      animation.current = {
        draw: createSphere(ctx),
        start: performance.now(),
        last: 0,
      };
    const a = animation.current;
    a.draw(
      a.start + time,
      time >= 1000,
      time >= 1000 ? "shield" : undefined,
      false,
    );
    a.last = time;
  }, [time]);
  return (
    <>
      <canvas className={s.orb} width="640" height="640" ref={ref} />
      {time < 1400 && <Finger x={53} y={50} press={time >= 1000} />}
    </>
  );
}
function Targets({ t, en }: { t: number; en: boolean }) {
  const sent = t >= 3400;
  const travel = Math.max(0, Math.min(1, (t - 2100) / 900));
  return (
    <>
      <div className={s.targets}>
        {["Player A", "Player B", "Player C"].map((name, i) => (
          <div
            key={name}
            data-state={
              i !== 1 || t < 1200 ? "idle" : sent ? "taken" : "selected"
            }
          >
            {name}
            {i === 1 && t >= 1200 && (
              <b>{sent ? (en ? "Taken" : "Cible prise") : "✓"}</b>
            )}
          </div>
        ))}
      </div>
      <div className={s.item}>{!sent && <ItemIcon item="disrupt" />}</div>
      {sent ? (
        <strong className={s.message}>
          {en ? "Other players’ view" : "Vue des autres joueurs"}
        </strong>
      ) : (
        <Finger
          x={64 - 14 * travel}
          y={30 + 47 * travel}
          press={(t >= 1200 && t < 1450) || t > 3150}
        />
      )}
    </>
  );
}
function Mini({ id, t, en }: { id: MiniGameId; t: number; en: boolean }) {
  const turn = Math.floor(t / 850) % 3;
  const phase = Math.min(1, Math.max(0, (t - 1150) / 1800));
  const slide = Math.min(1, Math.max(0, (t - 1700) / 800));
  const flight = (t % 1100) / 1100;
  const cupX = 65 + 170 * phase;
  return (
    <svg className={s.mini} viewBox="0 0 300 210">
      {id === "memory" && (
        <>
          <text x="150" y="24">
            {t < 2550
              ? en
                ? "Watch"
                : "Observe"
              : en
                ? "Repeat"
                : "Reproduis"}
          </text>
          {["#ff4a88", "#ffd044", "#18ebbc", "#3faaff", "#b976ff"].map(
            (color, i) => {
              const x = 150 + 70 * Math.sin(i * 1.257),
                y = 117 - 65 * Math.cos(i * 1.257),
                lit = [0, 3, 1][turn] === i;
              return (
                <g key={color}>
                  <circle
                    cx={x}
                    cy={y}
                    r={lit ? 25 : 21}
                    fill={color}
                    opacity={lit ? 1 : 0.45}
                    stroke={lit ? "white" : "none"}
                    strokeWidth={4}
                  />
                  {lit && t >= 2550 && (
                    <text x={x} y={y + 6}>
                      {turn + 1}
                    </text>
                  )}
                </g>
              );
            },
          )}
        </>
      )}
      {id === "cups" && (
        <>
          <ellipse cx="150" cy="158" rx="145" ry="18" fill="#325fcb" />
          {(t < 900 || t > 3900) && (
            <circle
              cx={cupX}
              cy="143"
              r="14"
              fill="#ffd13a"
              stroke="#fff390"
              strokeWidth="3"
            />
          )}
          {[235 - 170 * phase, 150, cupX].map((x, i) => (
            <g
              key={i}
              transform={
                "translate(" +
                x +
                " " +
                (i === 2 && (t < 900 || t > 3900)
                  ? 75
                  : i === 0
                    ? 144 - 72 * Math.sin(Math.PI * phase)
                    : 144 + i * 6) +
                ")"
              }
            >
              <path
                d="M-33 0L-23-58Q0-67 23-58L33 0Z"
                fill="#c52257"
                stroke="#ff7991"
                strokeWidth="3"
              />
              <rect
                x="-36"
                y="-8"
                width="72"
                height="11"
                rx="5"
                fill="#ff6572"
              />
            </g>
          ))}
          {t > 3200 && (
            <text x="235" y="191">
              {t > 3900 ? "✓" : "☝"}
            </text>
          )}
        </>
      )}
      {id === "tap" &&
        Array.from({ length: 6 }, (_, i) => {
          const good = [4, 2, 0][turn] === i;
          return (
            <g
              key={i}
              transform={
                "translate(" +
                (75 + (i % 3) * 75) +
                " " +
                (64 + Math.floor(i / 3) * 83) +
                ")"
              }
            >
              <circle
                r="32"
                fill={good ? "#008e80" : "#50234a"}
                stroke={good ? "#6effce" : "#fd719e"}
                strokeWidth={3}
              />
              <text y="6">{good ? "✓" : "×"}</text>
              {good && t % 850 > 420 && <text y="-34">+1</text>}
            </g>
          );
        })}
      {id === "puzzle" &&
        [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => (
          <g
            key={i}
            transform={
              "translate(" +
              (90 + (i % 3) * 60 + (i === 7 ? 60 * (1 - slide) : 0)) +
              " " +
              (45 + Math.floor(i / 3) * 60) +
              ")"
            }
          >
            <rect
              x="-27"
              y="-27"
              width="54"
              height="54"
              rx="10"
              fill={n === 8 ? "#be5d18" : "#144dc8"}
              stroke={n === 8 ? "#ffd249" : "#70cdff"}
              strokeWidth="2"
            />
            <text y="7">{n}</text>
            {i === 7 && t < 2500 && (
              <text x="-46" y="5">
                ←
              </text>
            )}
          </g>
        ))}
      {id === "shooter" && (
        <>
          <rect
            x="57"
            y="172"
            width="186"
            height="32"
            rx="16"
            stroke="#7198ee"
            fill="#152873"
          />
          {[26, 274].map((x) => (
            <g key={x}>
              <circle
                cx={x}
                cy="188"
                r={flight < 0.16 ? 16 : 19}
                fill={flight < 0.16 ? "#ffdb4a" : "#9d265b"}
                stroke="#ffb5a3"
                strokeWidth="2"
              />
              <text x={x} y="194">
                ↑
              </text>
            </g>
          ))}
          <g transform={"translate(" + (150 + 75 * Math.sin(t / 800)) + " 0)"}>
            <path
              d="M0 104L-29 150L0 138L29 150Z"
              fill="#27cafa"
              stroke="white"
              strokeWidth="3"
            />
            <path d="M-6 146L0 169L6 146Z" fill="#ffac29" />
            <rect
              x="-3"
              y={102 - flight * 79}
              width="6"
              height="16"
              rx="3"
              fill="#ffeb65"
            />
            {flight < 0.85 ? (
              <path
                d="M-26 20L0 42L26 20L17 50H-17Z"
                fill="#f34190"
                stroke="#ff99bf"
                strokeWidth="2"
              />
            ) : (
              <text y="42">✴</text>
            )}
            <circle cy="188" r="15" fill="#6796e2" stroke="white" />
          </g>
        </>
      )}
    </svg>
  );
}
function Content({ id, t, en }: { id: DemoId; t: number; en: boolean }) {
  if (id === "attack") return <Targets t={t} en={en} />;
  if (id === "win") return <Sphere time={t} />;
  if (id === "trade" && t >= 2200) return <Sphere time={t - 2200} />;
  if (id === "trade")
    return (
      <>
        <div className={s.large}>
          <ItemIcon item="shield" />
        </div>
        <div className={s.trade}>
          <b>{en ? "Keep" : "Conserver"}</b>
          <b data-lit={t >= 1800}>{en ? "Swap" : "Échanger"}</b>
        </div>
        <Finger x={72} y={77} press={t > 1800} />
      </>
    );
  if (miniGameIds.some((game) => game === id))
    return <Mini id={id as MiniGameId} t={t} en={en} />;
  const item = quizItemIds.find((item) => item === id);
  const effect = isSabotage(item) ? item : undefined;
  if (
    id === "defend" ||
    id === "boost" ||
    id === "shield" ||
    id === "reflect"
  ) {
    const defense =
      id === "reflect" ? "reflect" : id === "boost" ? "double" : "shield";
    return (
      <>
        <div className={s.large}>
          <ItemIcon item={defense} />
        </div>
        {t < 1800 ? (
          <Finger x={52} y={42} press={t > 1450} />
        ) : (
          <strong className={s.notice}>
            {defense === "double"
              ? en
                ? "Next score ×2"
                : "Prochain gain ×2"
              : t < 3200
                ? en
                  ? "Protected"
                  : "Protection activée"
                : defense === "reflect"
                  ? en
                    ? "↩ Attack returned"
                    : "↩ Attaque renvoyée"
                  : en
                    ? "Attack blocked"
                    : "Attaque bloquée"}
          </strong>
        )}
        {t >= 2000 && defense !== "double" && (
          <div
            className={s.projectile}
            style={{
              left:
                (t < 3200 ? 10 + (t - 2000) / 34 : 45 - (t - 3200) / 32) + "%",
              opacity: t > 3200 && defense === "shield" ? 0 : 1,
            }}
          >
            <ItemIcon item="disrupt" />
          </div>
        )}
      </>
    );
  }
  const hit = id === "answer" || id === "speed" || id === "double";
  const at = id === "answer" ? 2500 : 1200;
  const active = t >= at;
  const options = (
    en
      ? ["Earth", "Mars", "Venus", "Jupiter"]
      : ["Terre", "Mars", "Vénus", "Jupiter"]
  ).map((label, i) => ({ label, id: String(i) }));
  return (
    <>
      <strong className={s.message}>
        {id === "chrono" && active
          ? "20 s → 15 s"
          : hit && active
            ? id === "answer"
              ? "+1"
              : id === "speed"
                ? "⚡ +2"
                : "⚡ 2 × 2 = 4"
            : en
              ? "The red planet?"
              : "La planète rouge ?"}
      </strong>
      <div className={s.answers}>
        <QuizAnswerOptions
          options={id === "fifty" && active ? options.slice(0, 2) : options}
          selected={hit && active ? "1" : null}
          elapsed={t}
          effect={active ? effect : undefined}
          disabled={false}
          locale={en ? "en" : "fr"}
        />
      </div>
      {hit && t < at + 400 && <Finger x={58} y={46} press={active} />}
    </>
  );
}
export function GuideDemo({
  id,
  en,
  paused,
}: {
  id: DemoId;
  en: boolean;
  paused: boolean;
}) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (paused) return;
    let last = performance.now();
    const interval = setInterval(() => {
      const now = performance.now();
      const dt = document.hidden ? 0 : Math.min(now - last, 150);
      last = now;
      setTime((t) => (t + dt) % 6000);
    }, 40);
    return () => clearInterval(interval);
  }, [paused]);
  return (
    <div inert aria-hidden="true" className={s.stage} data-demo={id}>
      <Content id={id} t={time} en={en} />
    </div>
  );
}
