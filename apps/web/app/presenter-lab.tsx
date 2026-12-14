import { WheelScene } from "./quiz-mini-game";
import { useState } from "react";
import { quizPresenters } from "@sofa/shared/quiz";
import { Presenter } from "./presenter";
import { moods, variants } from "./presenter-moods";
import css from "./presenter.module.css";
export const meta = () => [
  { title: "Présentateurs | Sofa So Fun" },
  { name: "robots", content: "noindex" },
];
export default function PresenterLab() {
  const [name, choose] = useState<(typeof quizPresenters)[number]>(
    quizPresenters[0],
  );
  const [mood, play] = useState<(typeof moods)[number]>("Question");
  const [variant, setVariant] = useState(0);
  const [run, replay] = useState(0);
  const choices = variants[mood];
  return (
    <main className={css.lab}>
      <section>
        <small>SOFA SO FUN　 /　 QUIZ SABOTAGE</small>
        <h1>Les présentateurs</h1>
        <div>
          {quizPresenters.map((n) => (
            <button key={n} aria-pressed={name === n} onClick={() => choose(n)}>
              {n}
            </button>
          ))}
        </div>
        <h2>Réaction</h2>
        <div>
          {moods.map((m) => (
            <button
              key={m}
              aria-pressed={mood === m}
              onClick={() => {
                play(m);
                setVariant(0);
                replay((r) => r + 1);
              }}
            >
              {m}
            </button>
          ))}
        </div>
        {choices && (
          <>
            <h2>Variante</h2>
            <div>
              {choices.map((v, i) => (
                <button
                  key={v}
                  aria-pressed={i === variant}
                  onClick={() => {
                    setVariant(i);
                    replay((r) => r + 1);
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </>
        )}
        <button className={css.replay} onClick={() => replay((r) => r + 1)}>
          ↻ Rejouer
        </button>
      </section>
      {mood === "Levier" ? (
        <WheelScene
          className={css.wheelPreview}
          key={name + run}
          presenter={name}
        />
      ) : (
        <Presenter
          key={run}
          variant={variant}
          name={name}
          mood={mood}
          className={css.actor}
        />
      )}
    </main>
  );
}
