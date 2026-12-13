import { quizId } from "@sofa/shared/quiz";
import type { GameDefinition } from "./games";
import { quizQuestions } from "./quiz-questions";

const questionMs = 20_000;
const revealMs = 6_000;

export const quizSabotage: GameDefinition = {
  id: quizId,
  label: "Quiz Sabotage",
  version: 1,
  min: 2,
  max: 12,
  duration: questionMs,
  create(players, locale) {
    const required = new Set(players);
    const scores = new Map(players.map((player) => [player, 0]));
    const answers = new Map<string, string>();
    let index = 0;
    let stage: "question" | "reveal" = "question";

    function current() {
      const question = quizQuestions[index];
      const localized = question.localized[locale];
      const options = localized.options.map((label, number) => ({
        id: question.id + ":" + number,
        label,
      }));
      return {
        prompt: localized.prompt,
        options,
        correct: options[question.correct],
      };
    }

    return {
      required: () => [...required],
      action(player, choice) {
        if (
          stage !== "question" ||
          !required.has(player) ||
          answers.has(player)
        )
          return false;
        if (!current().options.some(({ id }) => id === choice)) return false;
        answers.set(player, choice);
        return true;
      },
      onDeadline() {
        if (stage === "question") {
          const { correct } = current();
          for (const [player, choice] of answers) {
            if (choice === correct.id)
              scores.set(player, (scores.get(player) ?? 0) + 1);
          }
          stage = "reveal";
          return revealMs;
        }
        if (index + 1 === quizQuestions.length) return null;
        index++;
        stage = "question";
        answers.clear();
        return questionMs;
      },
      onLeave(player) {
        required.delete(player);
        answers.delete(player);
        scores.delete(player);
        return required.size >= quizSabotage.min;
      },
      expectsInteraction: () => stage === "question",
      publicView() {
        const { prompt, correct } = current();
        return {
          locale,
          question: prompt,
          number: index + 1,
          total: quizQuestions.length,
          stage,
          answered: answers.size,
          eligible: required.size,
          ranking: [...scores]
            .sort((a, b) => b[1] - a[1])
            .map(([player, score]) => ({ player, score })),
          ...(stage === "reveal" ? { correct } : {}),
        };
      },
      privateView: (player) => ({
        options: current().options,
        selected: answers.get(player) ?? null,
      }),
    };
  },
};
