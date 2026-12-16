import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  miniGameIds,
  quizItemIds,
  quizItems,
  type QuizItem,
  type MiniGameId,
} from "@sofa/shared/quiz";
import { miniGameLabels } from "@sofa/shared/quiz";
import { GuideDemo } from "./quiz-guide-demo";
import s from "./quiz-guide.module.css";

const englishItems: Record<QuizItem, [string, string]> = {
  disrupt: ["Shuffle", "Your opponent’s choices move every second."],
  shrink: [
    "Shrink",
    "Answer text shrinks. Once 50% of the time has elapsed, it gradually returns to full size by the end of the question.",
  ],
  blur: [
    "Blur",
    "Answers appear blurry. Once 50% of the time has elapsed, they gradually come back into focus by the end of the question.",
  ],
  flip: ["Upside down", "Rotates the text by 180 degrees."],
  mirror: ["Mirror writing", "Flips the answers horizontally."],
  reverse: ["Reverse reading", "Reverses the letters of each answer."],
  chrono: [
    "Time thief",
    "Takes 7 seconds off the target’s timer, leaving 13 seconds out of 20.",
  ],
  shield: ["Shield", "Blocks an incoming attack. Neither player gets hit."],
  reflect: [
    "Defensive mirror",
    "Sends the attack back unless the attacker is already targeted.",
  ],
  fifty: [
    "50/50",
    "Removes two wrong answers. On a true or false question, the item is spent without effect.",
  ],
  double: [
    "Double points",
    "Doubles your points, including your speed bonus, for a correct answer.",
  ],
};
const games: Record<MiniGameId, [string, string, string]> = {
  memory: ["Mémoire", "Colour memory", "Memory"],
  cups: ["Observation", "Shell game", "Observation"],
  tap: ["Réflexes", "Tap Tap", "Reflexes"],
  puzzle: ["Logique", "Quick puzzle", "Logic"],
  shooter: ["Adresse et tir", "Space shooter", "Arcade shooter"],
};
function Games({ en }: { en: boolean }) {
  return (
    <ul className={s.games}>
      {miniGameIds.map((id) => {
        const [type, name, englishType] = games[id];
        return (
          <li key={id}>
            <strong>{en ? name : miniGameLabels[id]}</strong>
            <span>{en ? englishType : type}</span>
          </li>
        );
      })}
    </ul>
  );
}
const lessons = {
  attack: [
    "Attaquer",
    "Pendant les 5 secondes avant la question, choisis un adversaire puis touche ton objet. Les autres joueurs ne peuvent plus viser cette cible.",
    "Attack",
    "During the 5 seconds before the question, pick a rival and tap your item. Other players can no longer target them.",
  ],
  speed: [
    "Bonus rapidité",
    "Réponds juste en moins de 2 secondes pour gagner 1 point de plus. Une erreur ou une absence de réponse vaut zéro.",
    "Speed bonus",
    "Answer correctly in under 2 seconds for 1 extra point. A wrong or missing answer scores zero.",
  ],
  win: [
    "Sphère mystère",
    "Remporte un mini-jeu pour gagner un objet. Touche la sphère ou laisse le tirage se faire automatiquement.",
    "Mystery sphere",
    "Win a mini-game to earn an item. Tap the sphere or let it draw automatically.",
  ],
  trade: [
    "Conserver ou échanger",
    "Si tu remportes le prochain mini-jeu, tu as 5 secondes pour garder ton objet ou l’échanger contre un nouvel objet tiré au hasard. Si tu perds ou ne choisis rien, tu gardes ton objet.",
    "Keep or swap",
    "If you win the next mini-game, you have 5 seconds to keep your item or swap it for a random draw. If you lose or make no choice, you keep your item.",
  ],
  defend: [
    "Se défendre",
    "Avant la question, touche ton bouclier ou ton miroir pour te protéger. Pas besoin de choisir une cible.",
    "Defend",
    "Before the question, tap your shield or defensive mirror to protect yourself. No target needed.",
  ],
  boost: [
    "Utiliser un bonus",
    "Touche ton bonus pendant l’interlude pour l’activer sur la prochaine question. Sans action, il reste dans ton inventaire.",
    "Use a bonus",
    "Tap your bonus during the break to use it on the next question. If you wait, you keep it.",
  ],
};
export type DemoId = keyof typeof lessons | QuizItem;
function pages(en: boolean) {
  const list: {
    id: DemoId | "games";
    group: string;
    title: string;
    body: string;
  }[] = [];
  for (const id of Object.keys(lessons) as (keyof typeof lessons)[]) {
    const entry = lessons[id];
    list.push({
      id,
      group: en ? "How to play" : "Les bases",
      title: entry[en ? 2 : 0],
      body: entry[en ? 3 : 1],
    });
  }
  list.push({
    id: "games",
    group: en ? "How to play" : "Les bases",
    title: en ? "Mini-games" : "Mini-jeux",
    body: en
      ? "The wheel picks one mini-game for everyone."
      : "La roue choisit un mini-jeu pour tout le monde.",
  });
  for (const id of quizItemIds) {
    const item = quizItems[id];
    list.push({
      id,
      group: {
        offense: en ? "Attacks" : "Attaques",
        defense: en ? "Defences" : "Défenses",
        bonus: "Bonus",
      }[item.category],
      title: en ? englishItems[id][0] : item.label,
      body: en ? englishItems[id][1] : item.description,
    });
  }
  return list;
}
function Guide({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [en, setEn] = useState(
    () => localStorage.getItem("sofa-language") === "en",
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const all = pages(en);
  const current = all[index];
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={s.guide}
      lang={en ? "en" : "fr"}
      onCancel={close}
      aria-labelledby="guide-title"
    >
      <header>
        <strong>
          QUIZ <em>SABOTAGE</em>
        </strong>
        <button
          onClick={() => setEn(!en)}
          aria-label={en ? "Français" : "English"}
        >
          {en ? "FR" : "EN"}
        </button>
        <button aria-label={en ? "Close" : "Fermer"} onClick={close}>
          ×
        </button>
      </header>
      <select
        aria-label={en ? "Guide topic" : "Rubrique du guide"}
        value={index}
        onChange={(e) => setIndex(Number(e.target.value))}
      >
        {[...new Set(all.map((x) => x.group))].map((group) => (
          <optgroup key={group} label={group}>
            {all.map(
              (x, i) =>
                x.group === group && (
                  <option key={x.id} value={i}>
                    {x.title}
                  </option>
                ),
            )}
          </optgroup>
        ))}
      </select>
      {current.id !== "games" && (
        <GuideDemo key={current.id} id={current.id} en={en} paused={paused} />
      )}
      <section aria-live="polite">
        <small>
          {current.group} · {index + 1} / {all.length}
        </small>
        <h2 id="guide-title">{current.title}</h2>
        <p>{current.body}</p>
        {current.id === "games" && <Games en={en} />}
      </section>
      <footer>
        <button
          aria-label={en ? "Previous" : "Précédent"}
          onClick={() => setIndex((index + all.length - 1) % all.length)}
        >
          ←
        </button>
        {current.id !== "games" && (
          <button onClick={() => setPaused(!paused)}>
            {paused ? (en ? "Play" : "Lire") : "Pause"}
          </button>
        )}
        <button onClick={() => setIndex((index + 1) % all.length)}>
          {en ? "Next" : "Suivant"} →
        </button>
      </footer>
    </dialog>
  );
}
export function QuizGuide({ standalone = false }: { standalone?: boolean }) {
  const [open, setOpen] = useState(standalone);
  if (standalone)
    return (
      <Guide
        close={() =>
          location.replace(
            new URLSearchParams(location.search).has("lang")
              ? localStorage.getItem("sofa-language") === "en"
                ? "/en/games/quiz-sabotage"
                : "/fr/jeux/quiz-sabotage"
              : "/jouer",
          )
        }
      />
    );
  return (
    <>
      <button
        type="button"
        className={s.open}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        {localStorage.getItem("sofa-language") === "en"
          ? "How to play"
          : "Comment jouer ?"}
      </button>
      {open &&
        createPortal(<Guide close={() => setOpen(false)} />, document.body)}
    </>
  );
}
