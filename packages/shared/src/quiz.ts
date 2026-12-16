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
  reading: 4_000,
  question: 20_000,
  suspense: 6800,
  reveal: 11400,
  wheel: wheelTiming.end,
  countdown: 3_000,
  mini: 18_000,
  exchange: 5_000,
  reward: 3_000,
  rewardReveal: rewardBrakeMs + 1_500,
  interlude: 5_000,
} as const;
// The TV shows one continuous timer. Scoring and items only use the answer phase.
export const questionDisplayMs = quizStageMs.reading + quizStageMs.question;
export const rapidBonusMs = 2000;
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
export const quizMarket = z.enum(["FR", "US", "GB"]);
export type QuizMarket = z.infer<typeof quizMarket>;
export const marketLanguage: Record<QuizMarket, QuizLocale> = {
  FR: "fr",
  US: "en",
  GB: "en",
};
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
    "reading",
    "question",
    "reveal",
    "wheel",
    "countdown",
    "mini",
    "exchange",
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
  disrupt: {
    label: "Perturbateur",
    category: "offense",
    description: "Mélange les réponses de l’adversaire chaque seconde.",
  },
  shrink: {
    label: "Rétrécissement",
    category: "offense",
    description:
      "Le texte des réponses rétrécit. Dès que 50 % du temps est écoulé, il retrouve progressivement sa taille normale jusqu’à la fin du chrono.",
  },
  blur: {
    label: "Flou",
    category: "offense",
    description:
      "Les réponses sont floues. Dès que 50 % du temps est écoulé, elles redeviennent progressivement nettes jusqu’à la fin du chrono.",
  },
  flip: {
    label: "Renversement",
    category: "offense",
    description: "Retourne les textes à 180°.",
  },
  mirror: {
    label: "Miroir horizontal",
    category: "offense",
    description: "Reflète les réponses comme dans une glace.",
  },
  reverse: {
    label: "Lecture inversée",
    category: "offense",
    description: "Inverse l’ordre des lettres de chaque réponse.",
  },
  chrono: {
    label: "Chronophage",
    category: "offense",
    description:
      "Retire 7 secondes à l’adversaire, qui dispose de 13 secondes sur 20.",
  },
  shield: {
    label: "Bouclier",
    category: "defense",
    description: "Bloque une attaque contre toi.",
  },
  reflect: {
    label: "Miroir défensif",
    category: "defense",
    description: "Renvoie une attaque à son auteur s’il n’est pas déjà ciblé.",
  },
  fifty: {
    label: "50/50",
    category: "bonus",
    description:
      "Élimine deux mauvaises réponses. Sur un vrai ou faux, le 50/50 est consommé sans effet.",
  },
  double: {
    label: "Multiplicateur ×2",
    category: "bonus",
    description: "Double tes points si tu réponds juste.",
  },
} as const;
const quizItem = z.enum(Object.keys(quizItems) as (keyof typeof quizItems)[]);
export type Sabotage = {
  [
    K in keyof typeof quizItems
  ]: (typeof quizItems)[K]["category"] extends "offense" ? K : never;
}[keyof typeof quizItems];
export function isSabotage(item: QuizItem | undefined): item is Sabotage {
  return item !== undefined && quizItems[item].category === "offense";
}
export const sabotageIds = quizItem.options.filter(isSabotage);
export type QuizItem = z.infer<typeof quizItem>;
export const quizItemIds = quizItem.options;

export function personalTime(
  effect: Sabotage | undefined,
  remaining: number,
  duration: number,
) {
  const penalty =
    effect === "chrono" ? (duration * 7_000) / quizStageMs.question : 0;
  return {
    remaining: Math.max(0, remaining - penalty),
    duration: duration - penalty,
  };
}

export const quizPrivateView = z.object({
  options: z.array(option),
  selected: z.string().nullable(),
  gain: z
    .object({
      points: z.number().int().min(0).max(4),
      rapid: z.boolean(),
      multiplied: z.boolean(),
    })
    .optional(),
  sabotage: z
    .object({ held: z.boolean(), reserved: z.array(z.string()) })
    .optional(),
  used: quizItem.optional(),
  fiftyMissed: z.literal(true).optional(),
  protected: z.boolean().optional(),
  effect: z.enum(sabotageIds).optional(),
  miniOutcome: z.enum(["win", "loss"]).optional(),
  inventory: quizItem.optional(),
  exchange: z.enum(["pending", "keep", "swap"]).optional(),
  reward: z.object({ item: quizItem.nullable() }).optional(),
});

export const defenseTiming = { attack: 4000, end: 6000 } as const;
export type Defense = "shield" | "reflect";
export type DefenseResult = {
  defense: Defense;
  sent: boolean;
  activated: boolean;
  phone: boolean;
  pc: boolean;
};
