import { z } from "zod";

export const quizId = "quiz-sabotage";
export const quizStageMs = {
  question: 20_000,
  reveal: 6_000,
  wheel: 4_500,
  countdown: 3_000,
  mini: 18_000,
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
    "question",
    "reveal",
    "wheel",
    "countdown",
    "mini",
    "interlude",
  ]),
  answered: z.number().int(),
  eligible: z.number().int(),
  correct: option.optional(),
  draw: z
    .object({ game: miniGameId, seed: z.number().int().nonnegative() })
    .optional(),
  ranking: z.array(z.object({ player: z.string(), score: z.number().int() })),
});
export const quizPrivateView = z.object({
  options: z.array(option),
  selected: z.string().nullable(),
  sabotage: z
    .object({ held: z.boolean(), reserved: z.array(z.string()) })
    .optional(),
  perturbed: z.boolean().optional(),
});
