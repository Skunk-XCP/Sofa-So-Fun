import type { CSSProperties } from "react";
import type { quizPublicView } from "@sofa/shared/quiz";
import type { Players } from "./seating";

import s from "./quiz-stage.module.css";
export function QuizScores({
  quiz,
  players,
}: {
  quiz: typeof quizPublicView._output;
  players: Players;
}) {
  const rows = quiz.ranking;
  const many = rows.length > 6;
  return (
    <>
      <h1 className={s.scoreTitle}>Classement final</h1>
      <ol
        className={s.ranks}
        data-many={many}
        style={
          {
            "--rows": Math.max(
              1,
              many ? Math.ceil(rows.length / 2) : rows.length,
            ),
          } as CSSProperties
        }
      >
        {rows.map(({ player, score }, i) => {
          const place = rows.findIndex((entry) => entry.score === score) + 1;
          return (
            <li
              key={player}
              data-first={place === 1}
              style={{ animationDelay: i * 85 + "ms" }}
            >
              <b>{place}</b>
              <span dir="auto">
                {players.find((p) => p.id === player)?.name}
              </span>
              <strong>{score} pts</strong>
            </li>
          );
        })}
      </ol>
    </>
  );
}
