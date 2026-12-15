import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  miniGameIds,
  quizItemIds,
  quizItems,
  type QuizItem,
  type MiniGameId,
} from "@sofa/shared/quiz";
import { miniGames } from "./mini-games";
import { GuideDemo } from "./quiz-guide-demo";
import s from "./quiz-guide.module.css";

const englishItems: Record<QuizItem, [string, string]> = {
  disrupt: ["Shuffle", "Your opponent’s choices move every second."],
  shrink: ["Shrink", "Shrinks the text of your opponent’s answers."],
  flip: ["Upside down", "Rotates the text by 180 degrees."],
  mirror: ["Mirror writing", "Flips the answers horizontally."],
  reverse: ["Reverse reading", "Reverses the letters of each answer."],
  chrono: [
    "Time thief",
    "Cuts the target’s time by a quarter, from 20 to 15 seconds.",
  ],
  shield: ["Shield", "Blocks an incoming attack. Neither player gets hit."],
  reflect: [
    "Defensive mirror",
    "Sends the attack back unless the attacker is already targeted.",
  ],
  fifty: ["50/50", "Removes two wrong answers from your phone."],
  double: [
    "Double points",
    "Doubles your points, including your speed bonus, for a correct answer.",
  ],
};
const englishGames: Record<MiniGameId, [string, string]> = {
  memory: [
    "Colour memory",
    "Watch the lights, then tap the colours in the same order.",
  ],
  cups: [
    "Shell game",
    "Follow the cup hiding the ball and tap it after the shuffle.",
  ],
  tap: [
    "Tap Tap",
    "Tap the ticks to reach 10 points. Each cross costs you one point.",
  ],
  puzzle: [
    "Quick puzzle",
    "Slide the tiles into order. Leave the bottom right corner empty.",
  ],
  shooter: [
    "Space shooter",
    "Move on the bottom pad and tap fire. Destroy 8 enemies before time or lives run out.",
  ],
};

const lessons = {
  attack: [
    "Attaquer",
    "Pendant les 5 secondes avant la question, choisis un adversaire puis touche ton objet. Les autres joueurs ne peuvent plus viser cette cible.",
    "Attack",
    "During the 5 seconds before the question, pick a rival and tap your item. Other players can no longer target them.",
  ],
  answer: [
    "Répondre",
    "Lis la question sur la TV et touche une réponse sur ton téléphone. Ton premier choix est définitif. Une bonne réponse vaut 1 point.",
    "Answer",
    "Read the TV question and tap one answer on your phone. Your first choice is final. A correct answer earns 1 point.",
  ],
  speed: [
    "Bonus rapidité",
    "Réponds juste en moins de 2 secondes pour gagner 1 point de plus. Une erreur ou une absence de réponse vaut zéro.",
    "Speed bonus",
    "Answer correctly in under 2 seconds for 1 extra point. A wrong or missing answer scores zero.",
  ],
  win: [
    "Sphère mystère",
    "La roue choisit le mini-jeu. Gagne pour obtenir un objet. Touche la sphère pour ralentir le tirage ou attends 3 secondes.",
    "Mystery sphere",
    "The wheel picks a mini-game. Win to earn an item. Tap the sphere to slow it down or wait 3 seconds.",
  ],
  trade: [
    "Conserver ou échanger",
    "À ta prochaine victoire, tu as 5 secondes pour échanger ton objet contre un tirage inconnu. Sans choix ou en cas de défaite, tu gardes ton objet.",
    "Keep or swap",
    "When you win again, you have 5 seconds to trade your item for a mystery draw. Do nothing or lose and you keep your item.",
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
export type DemoId = keyof typeof lessons | MiniGameId | QuizItem;
function pages(en: boolean) {
  const list: { id: DemoId; group: string; title: string; body: string }[] = [];
  for (const id of Object.keys(lessons) as (keyof typeof lessons)[]) {
    const entry = lessons[id];
    list.push({
      id,
      group: en ? "How to play" : "Les bases",
      title: entry[en ? 2 : 0],
      body: entry[en ? 3 : 1],
    });
  }
  for (const id of miniGameIds) {
    const game = miniGames[id];
    list.push({
      id,
      group: en ? "Mini-games" : "Mini-jeux",
      title: en ? englishGames[id][0] : game.label,
      body: en
        ? englishGames[id][1]
        : game.instruction +
          (id === "shooter"
            ? " Objectif : 8 ennemis."
            : id === "tap"
              ? " Objectif : 10 points."
              : ""),
    });
  }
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
        aria-label={en ? "Demonstration" : "Démonstration"}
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
      <GuideDemo key={current.id} id={current.id} en={en} paused={paused} />
      <section aria-live="polite">
        <small>
          {current.group} · {index + 1} / {all.length}
        </small>
        <h2 id="guide-title">{current.title}</h2>
        <p>{current.body}</p>
      </section>
      <footer>
        <button
          aria-label={en ? "Previous" : "Précédent"}
          onClick={() => setIndex((index + all.length - 1) % all.length)}
        >
          ←
        </button>
        <button onClick={() => setPaused(!paused)}>
          {paused ? (en ? "Play" : "Lire") : "Pause"}
        </button>
        <button onClick={() => setIndex((index + 1) % all.length)}>
          {en ? "Next" : "Suivant"} →
        </button>
      </footer>
    </dialog>
  );
}
export function QuizGuide({ standalone = false }: { standalone?: boolean }) {
  const [open, setOpen] = useState(standalone);
  if (standalone) return <Guide close={() => location.replace("/jouer")} />;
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
