import { z } from "zod";

export const quizId = "quiz-sabotage";
export const quizStageMs = { question: 20_000, reveal: 6_000 } as const;
export const quizLocale = z.enum(["fr", "en"]);
export type QuizLocale = z.infer<typeof quizLocale>;
const option = z.object({ id: z.string(), label: z.string() });
export const quizPublicView = z.object({
  locale: quizLocale,
  question: z.string(),
  number: z.number().int(),
  total: z.number().int(),
  stage: z.enum(["question", "reveal"]),
  answered: z.number().int(),
  eligible: z.number().int(),
  correct: option.optional(),
  ranking: z.array(z.object({ player: z.string(), score: z.number().int() })),
});
export const quizPrivateView = z.object({
  options: z.array(option),
  selected: z.string().nullable(),
});
