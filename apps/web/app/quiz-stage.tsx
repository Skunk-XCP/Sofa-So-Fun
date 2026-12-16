import { useRef, memo, type CSSProperties } from "react";
import { seating, type Players } from "./seating";
import {
  questionDisplayMs,
  quizStageMs,
  type quizPublicView,
} from "@sofa/shared/quiz";
import { QuizScores } from "./quiz-scores";
import { PresenterEntrance } from "./presenter-entrance";
import { Presenter } from "./presenter";
import s from "./quiz-stage.module.css";

// Different outlines, independent of the player's name or gender.
const hair = [
  "M-18 7Q-29 1 -23 -6Q-27 -15 -19 -17Q-18 -26 -9 -24Q0 -32 7 -25Q17 -28 19 -19Q30 -14 24 -6Q28 4 17 10Z",
  "M-17 1Q-19 -23 0 -24Q19 -24 18 2L25 40L-23 42Z",
  "M-16 4L-20 -17L-14 -15L-15 -23L-6 -20L2 -27L8 -21L18 -24L16 -17L20 -17L16 4Z",
  "M-17 2Q-22 -18 -8 -20C-24 -43 23 -42 8 -20Q22 -16 16 4Z",
  "M-16 5Q-20 -20 -10 -19Q12 -26 17 -16L16 5Z",
  "M-16 0C-17 -33 25 -27 18 0Q35 28 18 36L-22 35Q-35 22 -16 0Z",
  "M-17 6Q-23 -26 1 -22Q24 -22 16 6Z",
  "M-16 -9Q0 -35 17 -10L24 25Q0 35 -24 25Z",
  "M-15 2Q-24 -24 -2 -22C-4 -46 29 -41 22 -20L32 18L15 7Z",
  "M-16 3L-15 -14L-5 -18L-4 -32L5 -32L9 -16L16 -14L16 3Z",
  "M-17 3Q-24 -9 -12 -17C-1 -24 10 -16 20 -29Q25 -10 16 4Z",
  "M-18 8Q-21 -23 0 -23Q21 -23 18 8L24 18L17 23L24 34L-24 34L-17 23L-24 18Z",
];

const Candidates = memo(function Candidates({ players }: { players: Players }) {
  return (
    <div className={s.audience} aria-label="Candidats">
      <div className={s.podium} />
      {seating(players).map((row, r) => (
        <div className={r ? s.front : s.back} key={r}>
          {row.map((p, i) => (
            <div
              key={i}
              className={s.seat}
              data-seat={p ? "occupied" : "empty"}
              style={
                { "--delay": (r * row.length + i) * 85 + "ms" } as CSSProperties
              }
            >
              <div className={s.chair}>
                {p && (
                  <svg
                    aria-hidden="true"
                    viewBox="-70 -40 140 116"
                    className={s.person}
                  >
                    <path d="M-50 77Q-48 38 -26 34Q-7 32 -10 17L10 17Q7 32 26 34Q48 38 50 77Z" />
                    <ellipse rx="16" ry="22" cy="2" />
                    <path d={hair[p.silhouette]} />
                  </svg>
                )}
                <div className={s.cushion} />
              </div>
              {p && (
                <strong
                  dir="auto"
                  className={s.name}
                  style={{
                    fontSize:
                      "min(4.4vh, " +
                      (((100 / row.length) * 0.54) /
                        Math.max(3, Math.min(12, Array.from(p.name).length))) *
                        1.44 +
                      "vw)",
                  }}
                >
                  {p.name}
                </strong>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
});

type Props = {
  finished: boolean;
  finale: boolean;
  quiz: typeof quizPublicView._output;
  players: Players;
  remaining: number;
  turn: number;
  pause: string | null;
};
export function QuizStage({
  finished,
  finale,
  quiz,
  players,
  remaining,
  turn,
  pause,
}: Props) {
  const { stage, correct } = quiz;
  const intro = stage === "intro";
  const reading = stage === "reading";
  const question = reading || stage === "question";
  const displayRemaining = reading
    ? remaining + quizStageMs.question
    : remaining;
  const elapsed = question
    ? questionDisplayMs - displayRemaining
    : quizStageMs[stage] - remaining;
  const start = useRef(intro ? elapsed : 0);
  const seconds = Math.ceil(displayRemaining / 1000);

  const candidates = intro && elapsed >= 3500 && remaining > 5500;
  const handoff = stage === "reveal" && remaining <= 7000;
  const buildUp = stage === "suspense" && remaining > 1700;
  const interlude = stage === "interlude";
  const spotlight = intro || handoff || buildUp || interlude;
  const en = quiz.locale === "en";
  const lines = en
    ? {
        hello: "Welcome to the hottest seat in the house!",
        start: "Phones ready? Let’s see who’s been paying attention.",
        wait: [
          "Pens down! Or… thumbs down?",
          "Locked in. Any last regrets?",
          "Let’s see who gambled on that one.",
          "Last answer in. Drumroll, please!",
        ],
        wrong: [
          "Some of you clearly skipped that class.",
          "Bold guesses. I admire the confidence.",
          "Well, that was a creative take on the facts.",
          "Too late to blame the Wi-Fi now!",
        ],
        right: [
          "Spot on! Who brought the encyclopaedia?",
          "You made that look easy. Too easy.",
          "Right on the money! Time for a spin.",
          "What a finish! Let’s see those scores.",
        ],
        silent: "Was that a quiz or a group nap?",
        objects: "Oops… things are about to get messy!",
      }
    : {
        hello: "Bienvenue ! Le canapé est à vous !",
        start: "Pouces en place ? On commence en douceur…",
        wait: [
          "Haut les mains ! Lâchez les chips !",
          "C’est verrouillé. Des regrets ?",
          "Alors, du talent ou du hasard ?",
          "Dernière réponse… roulement de tambour !",
        ],
        wrong: [
          "Certains ont séché les cours, ça se voit !",
          "J’admire la confiance. Un peu moins la réponse.",
          "On va dire que le pouce a glissé…",
          "Trop tard pour accuser le Wi-Fi !",
        ],
        right: [
          "Bravo ! Qui a caché une encyclopédie sous le canapé ?",
          "Pas une faute ! Vous avez révisé en cachette ?",
          "Bien joué ! Et si on faisait tourner la roue ?",
          "Quel final ! Voyons les scores…",
        ],
        silent: "Pardon, j’ai interrompu la sieste ?",
        objects: "Oups… ça va régler ses comptes sur le canapé !",
      };
  const n = (quiz.number - 1) % lines.wait.length;
  const line = interlude
    ? lines.objects
    : intro
      ? elapsed < 3500
        ? lines.hello
        : lines.start
      : buildUp
        ? lines.wait[n]
        : !quiz.answered
          ? lines.silent
          : quiz.wrong
            ? lines.wrong[n]
            : lines.right[n];

  // Leave the central text area before the next panel opens.
  const finalHandoff = handoff && quiz.number === quiz.total;
  const clearing =
    !finalHandoff && spotlight && remaining <= (buildUp ? 2600 : 900);
  // Derive blocking from the shared timeline, including after a reconnect.
  const questionRight = quiz.number % 2 === 0;
  const answerSide =
    finished || stage === "reveal" || (stage === "suspense" && !buildUp);
  const onRight = intro
    ? elapsed < 3500
    : interlude
      ? turn % 2 === 0
      : answerSide
        ? !questionRight
        : questionRight;
  function presenterMood() {
    if (finished) return finale ? "Fin de partie" : "Scores";
    if (pause) return "Pause";
    if (intro) {
      if (elapsed < 3500) return "Accueil";
      return candidates ? "Candidats" : "Parole";
    }
    if (buildUp) return turn % 2 ? "Surprise" : "Parole";
    if (handoff) {
      if (remaining < 1350) return "Parole";
      if (quiz.wrong || !quiz.answered) return "Moquerie";
      return turn % 2 ? "Célébration" : "Scores";
    }
    if (correct) return "Réponse";
    if (!question || seconds <= 5) return "Suspense";
    return elapsed < 4000 ? "Question" : "Attente";
  }
  return (
    <main
      className={s.stage}
      data-exiting={buildUp && clearing}
      data-host-side={onRight ? "right" : "left"}
      data-scene={finished ? "scores" : question ? "question" : stage}
      data-focus={
        candidates ? "players" : spotlight && !clearing ? "presenter" : "panel"
      }
      data-paused={!!pause}
      style={{ "--seek": -start.current + "ms" } as CSSProperties}
    >
      {spotlight && <div className={s.floor} />}
      {intro && <Candidates players={players} />}
      <div className={s.rig} aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} />
        ))}
      </div>
      {!finished && spotlight && !candidates && !clearing && (
        <div lang={quiz.locale} className={s.speech}>
          <b>{quiz.presenter}</b>
          {line}
        </div>
      )}
      {interlude ? (
        <>
          <div className={s.cue}>
            <span>Interlude</span> · {seconds} s
          </div>
          <div className={s.entrance}>
            <PresenterEntrance
              name={quiz.presenter}
              kind="Coin surprise"
              elapsed={Math.min(2400, elapsed)}
              paused={!!pause || elapsed >= 2400}
            />
          </div>
        </>
      ) : (
        <div className={s.host}>
          <Presenter
            name={quiz.presenter}
            variant={
              correct
                ? (turn + 2) % 4
                : question && elapsed >= 4000
                  ? (turn + 1 + Math.floor((elapsed - 4000) / 3800)) % 4
                  : turn
            }
            mood={presenterMood()}
          />
        </div>
      )}
      {finished && <QuizScores quiz={quiz} players={players} />}
      {!finished && !spotlight && (
        <>
          {question && (
            <header>
              Question {quiz.number} / {quiz.total}
            </header>
          )}
          <section className={s.frame}>
            {question ? (
              <h1 lang={quiz.locale}>{quiz.question}</h1>
            ) : (
              <>
                <p>La réponse est…</p>
                {correct && <h1 lang={quiz.locale}>{correct.label}</h1>}
              </>
            )}
          </section>
          {question && (
            <footer>
              <b>{seconds} s</b>
              <progress
                aria-label="Temps restant"
                aria-valuetext={seconds + " s"}
                value={displayRemaining}
                max={questionDisplayMs}
              />
              <small>
                Réponses reçues : {quiz.answered} / {quiz.eligible}
              </small>
            </footer>
          )}
        </>
      )}
      {pause && (
        <aside>
          <strong>En pause</strong> {pause}
        </aside>
      )}
    </main>
  );
}
