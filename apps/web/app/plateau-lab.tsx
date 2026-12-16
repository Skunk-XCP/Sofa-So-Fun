import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { quizPresenters, quizStageMs } from "@sofa/shared/quiz";
import { QuizStage } from "./quiz-stage";
import "./app.module.css";

export const meta = () => [
  { title: "Test du plateau | Sofa So Fun" },
  { name: "robots", content: "noindex" },
];
const scenes = ["intro", "reading", "question", "suspense", "reveal"] as const;
// Start directly on the host's line before the first question.
const duration = (i: number) => (i === 0 ? 5500 : quizStageMs[scenes[i]]);
export default function PlateauLab() {
  const [params] = useSearchParams();
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(duration(0));
  useEffect(() => {
    const end = performance.now() + duration(index);
    function advance() {
      const next = (index + 1) % scenes.length;
      setRemaining(duration(next));
      setIndex(next);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        advance();
      }
    }
    const interval = setInterval(() => {
      const left = end - performance.now();
      if (left <= 0) advance();
      else setRemaining(left);
    }, 50);
    window.addEventListener("click", advance);
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(interval);
      window.removeEventListener("click", advance);
      window.removeEventListener("keydown", key);
    };
  }, [index]);
  const stage = scenes[index];
  return (
    <QuizStage
      finished={false}
      finale={false}
      players={[]}
      pause={null}
      turn={1}
      remaining={remaining}
      quiz={{
        stage,
        presenter: quizPresenters[params.get("animateur") === "jojo" ? 1 : 0],
        locale: "fr",
        question: "Aux échecs, quelle pièce se déplace en L ?",
        number: 1,
        total: 4,
        eligible: 2,
        answered: index < 3 ? 0 : 2,
        wrong: 1,
        ranking: [],
        correct:
          stage === "reveal"
            ? { id: "knight", label: "Le cavalier" }
            : undefined,
      }}
    />
  );
}
