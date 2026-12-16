import { createElement, useEffect, useState } from "react";
import { quizStageMs, questionDisplayMs } from "@sofa/shared/quiz";
import { QuizStage } from "./quiz-stage";
import { QuizPhone } from "./quiz-phone";
import { ReadingSlots, QuizAnswerOptions } from "./quiz-answer-options";
import {
  loadSender,
  observeLauncher,
  sendTrial,
  type Trial,
} from "./room-cast";
import s from "./plateau-cast.module.css";

const intro = 5500;
const openAnswers = intro + quizStageMs.reading;
const suspense = intro + questionDisplayMs;
const reveal = suspense + quizStageMs.suspense;
// Hold the answer on screen instead of handing off to another question.
const end = reveal + quizStageMs.reveal - 7001;
const options = ["Le cavalier", "Le fou", "Le roi", "La tour"].map(
  (label, i) => ({ label, id: String(i) }),
);
export function TrialTV({ sample }: { sample: Trial }) {
  const t = Math.min(sample.elapsed, end);
  const stage =
    t < intro
      ? "intro"
      : t < openAnswers
        ? "reading"
        : t < suspense
          ? "question"
          : t < reveal
            ? "suspense"
            : "reveal";
  const remaining =
    t < intro
      ? intro - t
      : t < openAnswers
        ? openAnswers - t
        : t < suspense
          ? suspense - t
          : t < reveal
            ? reveal - t
            : reveal + quizStageMs.reveal - t;
  return (
    <QuizStage
      finished={false}
      finale={false}
      pause={null}
      players={[]}
      turn={1}
      remaining={remaining}
      quiz={{
        stage,
        presenter: sample.jojo ? "Jojo Boom" : "Vince Volt",
        locale: "fr",
        question: "Aux échecs, quelle pièce se déplace en L ?",
        number: 1,
        total: 1,
        eligible: 1,
        answered: sample.answered ? 1 : 0,
        ranking: [],
        correct: stage === "reveal" ? options[0] : undefined,
      }}
    />
  );
}
export function TrialPhone() {
  const [context, setContext] =
    useState<Awaited<ReturnType<typeof loadSender>>>();
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");
  const [start, setStart] = useState<number>();
  const [elapsed, setElapsed] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const jojo = new URLSearchParams(location.search).get("animateur") === "jojo";
  useEffect(() => {
    const id = import.meta.env.VITE_CAST_RECEIVER_ID;
    if (!id || !window.isSecureContext) {
      setError("Ouvre le lien HTTPS dans Chrome pour diffuser.");
      return;
    }
    let alive = true;
    let stop: (() => void) | undefined;
    void loadSender(id)
      .then((c) => {
        if (!alive) return;
        setContext(c);
        setConnected(!!c.getCurrentSession());
        stop = observeLauncher(c, (active) => {
          setConnected(active);
          setStart(undefined);
          setError("");
        });
      })
      .catch(() => setError("Google Cast indisponible. Réessaie dans Chrome."));
    return () => {
      alive = false;
      stop?.();
    };
  }, []);
  useEffect(() => {
    if (!context || start === undefined || !connected) return;
    let active = true;
    let timer: number | undefined;
    async function tick() {
      if (!context || start === undefined || !active) return;
      const t = Math.min(end, performance.now() - start);
      setElapsed(t);
      try {
        await sendTrial(context, {
          scene: "trial",
          elapsed: t,
          answered: answer !== null,
          jojo,
        });
        if (active && t < end) timer = window.setTimeout(tick, 120);
      } catch {
        if (active) {
          setStart(undefined);
          setError("Diffusion interrompue. Vérifie la connexion à la TV.");
        }
      }
    }
    void tick();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [context, start, connected, answer, jojo]);
  if (start !== undefined && elapsed >= intro && elapsed < suspense)
    return (
      <QuizPhone
        score={0}
        number={1}
        total={1}
        remaining={suspense - elapsed}
        duration={questionDisplayMs}
      >
        {elapsed < openAnswers ? (
          <ReadingSlots locale="fr" />
        ) : (
          <QuizAnswerOptions
            options={options}
            selected={answer}
            elapsed={elapsed - openAnswers}
            disabled={answer !== null}
            locale="fr"
            onAnswer={async (id) => {
              setAnswer(id);
              return { ok: true };
            }}
          />
        )}
      </QuizPhone>
    );
  const done = start !== undefined && elapsed >= end;
  return (
    <main className={s.root}>
      <h1>
        Quiz <span>Sabotage</span>
      </h1>
      <p role="status">
        {error ||
          (done
            ? answer === null
              ? "Temps écoulé"
              : answer === "0"
                ? "Bonne réponse !"
                : "Mauvaise réponse"
            : start !== undefined
              ? "Regarde la télévision"
              : connected
                ? "TV connectée · 1 question"
                : "Sélectionne la Freebox Pop")}
      </p>
      {context &&
        !connected &&
        (/Android/i.test(navigator.userAgent) ? (
          <div className={s.launch}>
            {createElement("google-cast-launcher", {
              "aria-label": "Diffuser",
              className: s.icon,
            })}
            Diffuser
          </div>
        ) : (
          <button
            onClick={() =>
              void context
                .requestSession()
                .then(() => {
                  setConnected(true);
                  setError("");
                })
                .catch(() => setError("Sélectionne la TV pour continuer."))
            }
          >
            Diffuser
          </button>
        ))}
      {connected && (start === undefined || done) && (
        <button
          onClick={() => {
            setError("");
            setElapsed(0);
            setAnswer(null);
            setStart(performance.now());
          }}
        >
          {done ? "Rejouer" : "Lancer le test"}
        </button>
      )}
    </main>
  );
}
