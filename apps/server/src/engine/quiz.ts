import { randomInt } from "node:crypto";
import {
  miniGameIds,
  quizId,
  quizItemIds,
  isSabotage,
  personalTime,
  type Sabotage,
  quizPresenters,
  quizStageMs,
  rapidBonusMs,
} from "@sofa/shared/quiz";
import type { MiniGameId, QuizItem } from "@sofa/shared/quiz";
import type { GameDefinition } from "./games";
import { formatAnswer } from "./format-answer";
import { drawQuestions } from "./quiz-questions";

export const quizSabotage: GameDefinition = {
  id: quizId,
  label: "Quiz Sabotage",
  version: 2,
  min: 2,
  max: 12,
  duration: quizStageMs.intro,
  create(players, locale, recipe = {}, market) {
    const quizQuestions = drawQuestions(
      locale,
      market,
      process.env.NODE_ENV === "test" ? () => 0 : undefined,
    );
    const presenter = quizPresenters[randomInt(quizPresenters.length)];
    const required = new Set(players);
    const scores = new Map(players.map((player) => [player, 0]));
    const answers = new Map<string, { choice: string; rapid: boolean }>();
    const items = new Map<string, QuizItem>(
      recipe.testItems ? players.map((player) => [player, "disrupt"]) : [],
    );
    if (recipe.trialDefense) {
      items.set("phone", recipe.trialDefense);
      items.set("pc", "disrupt");
    }
    const outcomes = new Map<string, "win" | "loss">();
    const exchanges = new Map<string, "pending" | "keep" | "swap">();
    const eligibleForDraw = (id: string) =>
      outcomes.get(id) === "win" &&
      (!exchanges.has(id) || exchanges.get(id) === "swap");
    const hasDraw = () => [...outcomes.keys()].some(eligibleForDraw);
    const rewards = new Map<string, QuizItem>();
    const reserved = new Map<string, { effect: Sabotage; source: string }>();
    const used = new Map<string, QuizItem>();
    const half = new Map<string, string[]>();
    function choices(player: string) {
      const ids = half.get(player);
      return current().options.filter((o) => !ids || ids.includes(o.id));
    }
    const affected = new Map<string, Sabotage>();
    let index = recipe.directMiniGame ? 2 : 0;
    let stage: keyof typeof quizStageMs = recipe.directMiniGame
      ? "countdown"
      : "intro";
    let draw: { game: MiniGameId; seed: number } | undefined =
      recipe.directMiniGame
        ? { game: "memory", seed: randomInt(2 ** 32) }
        : undefined;
    const order = quizQuestions.map(({ localized }) => {
      const slots = localized[locale].options.map((_, option) => option);
      for (let index = slots.length - 1; index > 0; index--) {
        const other = randomInt(index + 1);
        [slots[index], slots[other]] = [slots[other], slots[index]];
      }
      return slots;
    });

    function gain(player: string) {
      const answer = answers.get(player);
      if (!answer || answer.choice !== current().correct.id)
        return { points: 0, rapid: false, multiplied: false };
      const multiplied = used.get(player) === "double";
      return {
        points: (answer.rapid ? 2 : 1) * (multiplied ? 2 : 1),
        rapid: answer.rapid,
        multiplied,
      };
    }
    function award(player: string) {
      if (!eligibleForDraw(player) || rewards.has(player)) return;
      const item =
        recipe.testShield && recipe.directMiniGame
          ? "shield"
          : quizItemIds[randomInt(quizItemIds.length)];
      rewards.set(player, item);
      items.set(player, item);
    }

    function current() {
      const question = quizQuestions[index];
      const localized = question.localized[locale];
      const options = localized.options.map((label, number) => ({
        id: question.id + ":" + number,
        label: formatAnswer(
          label,
          localized.prompt,
          locale,
          question.localized.en.options[number],
        ),
      }));
      return {
        prompt: localized.prompt,
        options: order[index].map((slot) => options[slot]),
        correct: options[question.correct],
      };
    }

    return {
      initialDuration: recipe.directMiniGame
        ? quizStageMs.countdown
        : undefined,
      required: () => [...required],
      action(player, choice, remainingMs = quizStageMs.question) {
        if (recipe.miniRewards && required.has(player)) {
          if (
            stage === "mini" &&
            (choice === "mini-win" || choice === "mini-loss")
          ) {
            if (outcomes.has(player)) return false;
            outcomes.set(player, choice === "mini-win" ? "win" : "loss");
            return true;
          }
          if (
            stage === "exchange" &&
            exchanges.get(player) === "pending" &&
            (choice === "keep-item" || choice === "swap-item")
          ) {
            exchanges.set(player, choice === "keep-item" ? "keep" : "swap");
            if (choice === "swap-item") items.delete(player);
            return true;
          }
          if (
            stage === "reward" &&
            choice === "open-reward" &&
            eligibleForDraw(player)
          ) {
            award(player);
            return true;
          }
        }
        if (
          stage !== "question" ||
          !required.has(player) ||
          personalTime(affected.get(player), remainingMs, quizStageMs.question)
            .remaining <= 0 ||
          answers.has(player)
        )
          return false;
        if (!choices(player).some(({ id }) => id === choice)) return false;
        answers.set(player, {
          choice,
          rapid: quizStageMs.question - remainingMs < rapidBonusMs,
        });
        return true;
      },
      sabotage(player, target) {
        const item = items.get(player);
        if (
          stage !== "interlude" ||
          !item ||
          !required.has(player) ||
          !required.has(target)
        )
          return "objet_indisponible";
        if (isSabotage(item)) {
          if (player === target) return "objet_indisponible";
          if (reserved.has(target)) return "cible_prise";
          reserved.set(target, { effect: item, source: player });
        } else if (player !== target) return "objet_indisponible";
        used.set(player, item);
        items.delete(player);
        return "ok";
      },
      stageComplete() {
        if (stage === "mini") return outcomes.size === required.size;
        if (stage === "exchange")
          return ![...exchanges.values()].includes("pending");
        if (stage === "reward")
          return [...outcomes.keys()].every(
            (id) => !eligibleForDraw(id) || rewards.has(id),
          );
        return false;
      },
      onDeadline() {
        if (stage === "intro") {
          stage = "reading";
          return quizStageMs.reading;
        }
        if (stage === "reading") {
          stage = "question";
          return quizStageMs.question;
        }
        if (stage === "question") {
          stage = "suspense";
          return quizStageMs.suspense;
        }
        if (stage === "suspense") {
          for (const player of answers.keys()) {
            scores.set(player, (scores.get(player) ?? 0) + gain(player).points);
          }
          stage = "reveal";
          return quizStageMs.reveal;
        }
        if (stage === "reveal") {
          if (index + 1 === quizQuestions.length) return null;
          affected.clear();
          half.clear();
          used.clear();
          if ((index + 1) % 3 === 0) {
            exchanges.clear();
            outcomes.clear();
            rewards.clear();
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
        if (stage === "mini") {
          draw = undefined;
          for (const [id, result] of outcomes)
            if (result === "win" && items.has(id)) exchanges.set(id, "pending");
          if (exchanges.size) {
            stage = "exchange";
            return quizStageMs.exchange;
          }
        }
        if (stage === "mini" || stage === "exchange") {
          if (hasDraw()) {
            stage = "reward";
            return quizStageMs.reward;
          }
        }
        if (stage === "reward") {
          for (const player of outcomes.keys()) award(player);
          stage = "rewardReveal";
          return quizStageMs.rewardReveal;
        }
        if (
          stage === "mini" ||
          stage === "exchange" ||
          stage === "rewardReveal"
        ) {
          stage = "interlude";
          return quizStageMs.interlude;
        }
        if (stage === "interlude") {
          for (const [id, { effect, source }] of reserved) {
            if (used.get(id) === "shield") continue;
            if (used.get(id) === "reflect") {
              // Direct reservations take precedence. No stacks or reflection chains.
              if (required.has(source) && !reserved.has(source))
                affected.set(source, effect);
            } else affected.set(id, effect);
          }
          reserved.clear();
        }
        draw = undefined;
        index++;
        stage = "reading";
        answers.clear();
        const { options, correct } = current();
        const distractors = options.filter((o) => o.id !== correct.id);
        for (const [id, item] of used)
          if (item === "fifty" && options.length === 4)
            half.set(id, [
              correct.id,
              distractors[randomInt(distractors.length)].id,
            ]);
        return quizStageMs.reading;
      },
      onResume: () => (stage === "mini" ? quizStageMs.mini : undefined),
      onLeave(player) {
        required.delete(player);
        answers.delete(player);
        items.delete(player);
        outcomes.delete(player);
        exchanges.delete(player);
        rewards.delete(player);
        reserved.delete(player);
        used.delete(player);
        half.delete(player);
        affected.delete(player);
        scores.delete(player);
        return required.size >= quizSabotage.min;
      },
      expectsInteraction: () => stage === "question",
      publicView() {
        const { prompt, correct } = current();
        return {
          presenter,
          locale,
          question: stage === "intro" ? "" : prompt,
          number: index + 1,
          total: quizQuestions.length,
          stage,
          answered: answers.size,
          eligible: required.size,
          ranking: [...scores]
            .sort((a, b) => b[1] - a[1])
            .map(([player, score]) => ({ player, score })),
          ...(stage === "reveal"
            ? {
                correct,
                wrong: [...answers.values()].filter(
                  ({ choice }) => choice !== correct.id,
                ).length,
              }
            : {}),
          ...(draw ? { draw } : {}),
        };
      },
      privateView: (player) => ({
        options: stage === "question" ? choices(player) : [],
        ...((stage === "interlude" || stage === "question") && used.has(player)
          ? { used: used.get(player)! }
          : {}),
        ...(stage === "question" &&
        used.get(player) === "fifty" &&
        !half.has(player)
          ? { fiftyMissed: true }
          : {}),
        ...(stage === "question" && used.get(player) === "shield"
          ? { protected: true }
          : {}),
        selected: answers.get(player)?.choice ?? null,
        ...(stage === "reveal" ? { gain: gain(player) } : {}),
        ...((stage === "mini" ||
          stage === "reward" ||
          stage === "rewardReveal") &&
        outcomes.has(player)
          ? { miniOutcome: outcomes.get(player)! }
          : {}),
        ...(stage === "exchange" && exchanges.has(player)
          ? { exchange: exchanges.get(player)! }
          : {}),
        ...(items.has(player) ? { inventory: items.get(player)! } : {}),
        ...((stage === "reward" || stage === "rewardReveal") &&
        eligibleForDraw(player)
          ? {
              reward: { item: rewards.get(player) ?? null },
            }
          : {}),
        ...(stage === "interlude"
          ? {
              sabotage: {
                held: items.has(player),
                reserved: isSabotage(items.get(player))
                  ? [...reserved.keys()]
                  : [],
              },
            }
          : {}),
        ...(stage === "question" && affected.has(player)
          ? { effect: affected.get(player)! }
          : {}),
      }),
    };
  },
};
