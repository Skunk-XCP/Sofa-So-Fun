import { useEffect, useState } from "react";
import { quizItems, sabotageIds } from "@sofa/shared/quiz";
import { QuizAnswerOptions } from "./quiz-answer-options";
import { ItemSlot } from "./quiz-phone";
import "./app.module.css";
import s from "./quiz-phone.module.css";

export const meta = () => [
  { title: "Test des sabotages | Sofa So Fun" },
  { name: "robots", content: "noindex" },
];
const options = ["Le cavalier", "La tour", "Le fou", "La reine"].map(
  (label, i) => ({ label, id: String(i) }),
);
const duration = 5000;
export default function SabotageLab() {
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  useEffect(() => {
    if (paused || hidden) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delta = now - last;
      last = now;
      setElapsed(
        (previous) => (previous + delta) % (duration * sabotageIds.length),
      );
    }, 50);
    return () => clearInterval(timer);
  }, [paused, hidden]);
  const index = Math.floor(elapsed / duration);
  const effect = sabotageIds[index];
  const age = elapsed % duration;
  return (
    <main className={s.stage}>
      <div className={s.controller}>
        <div className={s.trial}>
          <small>
            Sabotage {index + 1} / {sabotageIds.length}
          </small>
          <h1 aria-live="polite">{quizItems[effect].label}</h1>
          <div className={s.timer}>
            <button onClick={() => setPaused(!paused)}>
              {paused ? "Reprendre" : "Pause"}
            </button>
            <b>{Math.ceil((duration - age) / 1000)} s</b>
            <progress
              aria-label="Temps restant"
              max={duration}
              value={duration - age}
            />
          </div>
        </div>
        <p className={s.prompt}>
          Quelle pièce du jeu d’échecs se déplace en L ?
        </p>
        <QuizAnswerOptions
          key={effect}
          options={options}
          selected={null}
          elapsed={age}
          effect={effect}
          disabled={false}
          locale="fr"
        />
        <ItemSlot item={effect} />
      </div>
    </main>
  );
}
