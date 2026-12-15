import { z } from "zod";

export const quizId = "quiz-sabotage";
export const wheelTiming = {
  reach: 2500,
  pull: 3100,
  spin: 3900,
  brake: 7500,
  stop: 11500,
  end: 14400,
} as const;
export const rewardBrakeMs = 3_800;
export const quizStageMs = {
  intro: 13500,
  question: 20_000,
  suspense: 6800,
  reveal: 11400,
  wheel: wheelTiming.end,
  countdown: 3_000,
  mini: 18_000,
  reward: 3_000,
  rewardReveal: rewardBrakeMs + 1_500,
  interlude: 5_000,
} as const;
export const miniGameIds = [
  "memory",
  "cups",
  "tap",
  "puzzle",
  "shooter",
] as const;
export const miniGameId = z.enum(miniGameIds);
export type MiniGameId = z.infer<typeof miniGameId>;
export const miniGameLabels: Record<MiniGameId, string> = {
  memory: "Mémoire circulaire",
  cups: "Bonneteau",
  tap: "Tap Tap",
  puzzle: "Puzzle express",
  shooter: "Shoot’em up",
};
export const quizLocale = z.enum(["fr", "en"]);
export type QuizLocale = z.infer<typeof quizLocale>;
const option = z.object({ id: z.string(), label: z.string() });
export const quizPresenters = ["Vince Volt", "Jojo Boom"] as const;

export const quizPublicView = z.object({
  presenter: z.enum(quizPresenters),
  locale: quizLocale,
  question: z.string(),
  number: z.number().int(),
  total: z.number().int(),
  stage: z.enum([
    "intro",
    "suspense",
    "question",
    "reveal",
    "wheel",
    "countdown",
    "mini",
    "reward",
    "rewardReveal",
    "interlude",
  ]),
  answered: z.number().int(),
  eligible: z.number().int(),
  wrong: z.number().int().optional(),
  correct: option.optional(),
  draw: z
    .object({ game: miniGameId, seed: z.number().int().nonnegative() })
    .optional(),
  ranking: z.array(z.object({ player: z.string(), score: z.number().int() })),
});
export const quizItems = {
  disrupt: { label: "Perturbateur", target: "opponent" },
  mirror: { label: "Miroir", target: "opponent" },
  reverse: { label: "Lecture inversée", target: "opponent" },
  shield: { label: "Bouclier", target: "self" },
  fifty: { label: "50/50", target: "self" },
} as const;
const quizItem = z.enum(Object.keys(quizItems) as (keyof typeof quizItems)[]);
export type Sabotage = {
  [
    K in keyof typeof quizItems
  ]: (typeof quizItems)[K]["target"] extends "opponent" ? K : never;
}[keyof typeof quizItems];
export function isSabotage(item: QuizItem | undefined): item is Sabotage {
  return item !== undefined && quizItems[item].target === "opponent";
}
export const sabotageIds = quizItem.options.filter(isSabotage);
export type QuizItem = z.infer<typeof quizItem>;
export const quizItemIds = quizItem.options;

export const quizPrivateView = z.object({
  options: z.array(option),
  selected: z.string().nullable(),
  sabotage: z
    .object({ held: z.boolean(), reserved: z.array(z.string()) })
    .optional(),
  used: quizItem.optional(),
  protected: z.boolean().optional(),
  effect: z.enum(sabotageIds).optional(),
  miniOutcome: z.enum(["win", "loss"]).optional(),
  inventory: quizItem.optional(),
  reward: z.object({ item: quizItem.nullable() }).optional(),
});
