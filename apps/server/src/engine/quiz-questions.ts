import type { QuizLocale } from "@sofa/shared/quiz";

type Question = {
  id: string;
  localized: Record<
    QuizLocale,
    { prompt: string; options: [string, string, string, string] }
  >;
  correct: number;
};

export const quizQuestions: readonly Question[] = [
  {
    id: "octopus",
    localized: {
      fr: {
        prompt: "Combien de bras a une pieuvre ?",
        options: ["Six", "Huit", "Dix", "Douze"],
      },
      en: {
        prompt: "How many arms does an octopus have?",
        options: ["Six", "Eight", "Ten", "Twelve"],
      },
    },
    correct: 1,
  },
  {
    id: "red-planet",
    localized: {
      fr: {
        prompt: "Quelle planète surnomme-t-on la planète rouge ?",
        options: ["Vénus", "Jupiter", "Mars", "Mercure"],
      },
      en: {
        prompt: "Which planet is nicknamed the Red Planet?",
        options: ["Venus", "Jupiter", "Mars", "Mercury"],
      },
    },
    correct: 2,
  },
  {
    id: "chess",
    localized: {
      fr: {
        prompt: "Aux échecs, quelle pièce se déplace en L ?",
        options: ["Le cavalier", "Le fou", "Le roi", "La tour"],
      },
      en: {
        prompt: "In chess, which piece moves in an L shape?",
        options: ["Knight", "Bishop", "King", "Rook"],
      },
    },
    correct: 0,
  },
  {
    id: "piano",
    localized: {
      fr: {
        prompt: "Quel instrument possède généralement 88 touches ?",
        options: ["Le violon", "Le piano", "La trompette", "La harpe"],
      },
      en: {
        prompt: "Which instrument usually has 88 keys?",
        options: ["Violin", "Piano", "Trumpet", "Harp"],
      },
    },
    correct: 1,
  },
];
