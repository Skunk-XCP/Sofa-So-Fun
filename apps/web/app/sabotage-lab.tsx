import { useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import {
  quizItems,
  quizItemIds,
  isSabotage,
  personalTime,
  quizStageMs,
} from "@sofa/shared/quiz";
import { QuizAnswerOptions } from "./quiz-answer-options";
import { ItemSlot } from "./quiz-phone";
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

const samples = [
  "Lune",
  "Étoile filante",
  "Constellation",
  "Station spatiale internationale",
].map((label, i) => ({ label, id: String(i) }));
function Comparison({ preview }: { preview: "chrono" | "shrink" | "blur" }) {
  const chrono = preview === "chrono";
  const blur = preview === "blur";
  const [mode, setMode] = useState(blur ? 3 : 2);
  const [start, setStart] = useState<number>();
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (start === undefined) return;
    const interval = setInterval(() => {
      const now = Math.min(quizStageMs.question, performance.now() - start);
      setElapsed(now);
      if (now >= quizStageMs.question) clearInterval(interval);
    }, 50);
    return () => clearInterval(interval);
  }, [start]);
  const remaining = quizStageMs.question - elapsed;
  const timer = personalTime("chrono", remaining, quizStageMs.question);
  const sizes = blur
    ? ["Net", "Léger", "Moyen", "Fort"]
    : ["Normal", "Ancien", "Renforcé"];
  return (
    <main className={s.stage}>
      <div
        className={s.controller}
        data-size={preview === "shrink" ? mode : undefined}
        data-blur={blur ? mode : undefined}
      >
        <div className={s.trial}>
          <small>Quiz Sabotage · Essai</small>
          <h1>{blur ? "Flou" : chrono ? "Chronophage" : "Rétrécissement"}</h1>
          {chrono ? (
            <>
              <div className={s.timer}>
                <b>TV · {Math.ceil(remaining / 1000)} s</b>
                <b>Toi · {Math.ceil(timer.remaining / 1000)} s</b>
                <progress
                  aria-label="Temps personnel"
                  max={timer.duration}
                  value={timer.remaining}
                />
              </div>
              <button
                onClick={() => {
                  setElapsed(0);
                  setStart(performance.now());
                }}
              >
                {start === undefined ? "Démarrer" : "Recommencer"}
              </button>
            </>
          ) : (
            <nav aria-label={blur ? "Intensité du flou" : "Taille du texte"}>
              {sizes.map((label, i) => (
                <button
                  key={label}
                  aria-pressed={i === mode}
                  onClick={() => {
                    setStart(undefined);
                    setElapsed(0);
                    setMode(i);
                  }}
                >
                  {label}
                </button>
              ))}
            </nav>
          )}
        </div>
        {!chrono && (
          <div className={s.trial}>
            <div className={s.timer}>
              <button
                disabled={mode === 0}
                onClick={() => {
                  setElapsed(0);
                  setStart(performance.now());
                }}
              >
                {start === undefined ? "Démarrer" : "Recommencer"}
              </button>
              <b>{Math.ceil(remaining / 1000)} s</b>
              <progress
                aria-label="Temps restant"
                max={quizStageMs.question}
                value={remaining}
              />
            </div>
          </div>
        )}
        <p role="status">
          {!chrono && start !== undefined
            ? remaining === 0
              ? "Retour à la normale"
              : remaining < quizStageMs.question / 2
                ? "Retour progressif"
                : "Effet maximal"
            : chrono
              ? timer.remaining === 0
                ? "Temps écoulé"
                : "7 secondes en moins"
              : blur
                ? ["Sans sabotage", "Flou léger", "Flou moyen", "Flou fort"][
                    mode
                  ]
                : [
                    "Sans sabotage",
                    "54 % · minimum 12 px",
                    "42 % · minimum 10 px",
                  ][mode]}
        </p>
        <QuizAnswerOptions
          options={samples}
          selected={null}
          elapsed={elapsed}
          effect={chrono || mode > 0 ? preview : undefined}
          disabled={chrono && timer.remaining === 0}
          locale="fr"
        />
        <ItemSlot item={preview} />
      </div>
    </main>
  );
}
export default function SabotageLab() {
  const [params] = useSearchParams();
  const preview = params.get("effet");
  return preview === "blur" || preview === "shrink" || preview === "chrono" ? (
    <Comparison key={preview} preview={preview} />
  ) : (
    <Cycle />
  );
}
function Cycle() {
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
        : "Temps personnel réduit de 35 %"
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
          duration={duration}
          effect={attack}
          disabled={timer.remaining === 0}
          locale="fr"
        />
        <ItemSlot item={effect} />
      </div>
    </main>
  );
}
