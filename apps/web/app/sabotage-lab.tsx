import { useEffect, useState } from "react";
import {
  quizItems,
  quizItemIds,
  isSabotage,
  personalTime,
} from "@sofa/shared/quiz";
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
const categories = {
  offense: "Attaque",
  defense: "Défense",
  bonus: "Bonus",
} as const;
const examples = {
  shield: "Attaque bloquée · Tu gardes tes réponses.",
  reflect: "Attaque renvoyée · Le lanceur subit son effet.",
  fifty: "Deux mauvaises réponses éliminées.",
  double: "Bonne réponse · 1 point × 2 = 2 points.",
};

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
        (previous) => (previous + delta) % (duration * quizItemIds.length),
      );
    }, 50);
    return () => clearInterval(timer);
  }, [paused, hidden]);
  const index = Math.floor(elapsed / duration);
  const effect = quizItemIds[index];
  const age = elapsed % duration;
  const attack = isSabotage(effect) ? effect : undefined;
  const timer = personalTime(attack, duration - age, duration);
  const category = quizItems[effect].category;
  const note = isSabotage(effect)
    ? effect === "chrono"
      ? timer.remaining === 0
        ? "Temps écoulé"
        : "Temps personnel réduit de 25 %"
      : null
    : examples[effect];
  return (
    <main className={s.stage}>
      <div className={s.controller}>
        <div className={s.trial}>
          <nav aria-label="Catégories">
            {Object.entries(categories).map(([id, label]) => (
              <button
                key={id}
                aria-pressed={category === id}
                onClick={() =>
                  setElapsed(
                    quizItemIds.findIndex(
                      (key) => quizItems[key].category === id,
                    ) * duration,
                  )
                }
              >
                {label}
              </button>
            ))}
          </nav>
          <h1 aria-live="polite">{quizItems[effect].label}</h1>
          <div className={s.timer}>
            <button onClick={() => setPaused(!paused)}>
              {paused ? "Reprendre" : "Pause"}
            </button>
            <small>
              {index + 1} / {quizItemIds.length}
            </small>
            <b>{Math.ceil(timer.remaining / 1000)} s</b>
            <progress
              aria-label="Temps restant"
              max={timer.duration}
              value={timer.remaining}
            />
          </div>
        </div>
        <p className={s.prompt}>
          Quelle pièce du jeu d’échecs se déplace en L ?
        </p>
        {note && <p role="status">{note}</p>}
        <QuizAnswerOptions
          key={effect}
          options={effect === "fifty" ? options.slice(0, 2) : options}
          selected={effect === "double" ? "0" : null}
          elapsed={age}
          effect={attack}
          disabled={timer.remaining === 0}
          locale="fr"
        />
        <ItemSlot item={effect} />
      </div>
    </main>
  );
}
