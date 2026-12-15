import { useEffect, useRef, useState } from "react";
import { isSabotage, quizItemIds } from "@sofa/shared/quiz";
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
  const fading = effect === "blur" || effect === "shrink";
  // Show the full recovery and hold the final state for the last second of the loop.
  const previewDuration = 5000;
  const hit = id === "speed" || id === "double";
  const at = 1200;
  const active = t >= at;
  const options = ["A", "B", "C", "D"].map((letter, i) => ({
    label: (en ? "Answer " : "Réponse ") + letter,
    id: String(i),
  }));
  return (
    <>
      <strong className={s.message}>
        {fading
          ? t >= previewDuration
            ? en
              ? "Back to normal"
              : "Retour à la normale"
            : t >= previewDuration / 2
              ? en
                ? "50% · Recovery"
                : "50 % · Retour progressif"
              : en
                ? "Full effect"
                : "Effet maximal"
          : id === "chrono" && active
            ? "20 s → 13 s"
            : hit && active
              ? id === "speed"
                ? "⚡ +2"
                : "⚡ 2 × 2 = 4"
              : en
                ? "Example"
                : "Exemple"}
      </strong>
      <div className={s.answers}>
        <QuizAnswerOptions
          options={id === "fifty" && active ? options.slice(0, 2) : options}
          selected={hit && active ? "1" : null}
          elapsed={t}
          duration={previewDuration}
          effect={fading || active ? effect : undefined}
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
