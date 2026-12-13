import { randomInt } from "node:crypto";
import { miniGameIds, quizId, quizStageMs } from "@sofa/shared/quiz";
import type { MiniGameId } from "@sofa/shared/quiz";
import type { GameDefinition } from "./games";
import { quizQuestions } from "./quiz-questions";

export const quizSabotage: GameDefinition = {
  id: quizId,
  label: "Quiz Sabotage",
  version: 1,
  min: 2,
  max: 12,
  duration: quizStageMs.question,
  create(players, locale) {
    const required = new Set(players);
    const scores = new Map(players.map((player) => [player, 0]));
    const answers = new Map<string, string>();
    let index = 0;
    let stage: keyof typeof quizStageMs = "question";
    let draw: { game: MiniGameId; seed: number } | undefined;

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
          return quizStageMs.reveal;
        }
        if (stage === "reveal") {
          if (index + 1 === quizQuestions.length) return null;
          if ((index + 1) % 3 === 0) {
            draw = {
              game: miniGameIds[randomInt(miniGameIds.length)],
              seed: randomInt(2 ** 32),
            };
            stage = "wheel";
            return quizStageMs.wheel;
          }
        }
        if (stage === "wheel") {
          stage = "countdown";
          return quizStageMs.countdown;
        }
        if (stage === "countdown") {
          stage = "mini";
          return quizStageMs.mini;
        }
        draw = undefined;
        index++;
        stage = "question";
        answers.clear();
        return quizStageMs.question;
      },
      onResume: () => (stage === "mini" ? quizStageMs.mini : undefined),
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
          ...(draw ? { draw } : {}),
        };
      },
      privateView: (player) => ({
        options: current().options,
        selected: answers.get(player) ?? null,
      }),
    };
  },
};
