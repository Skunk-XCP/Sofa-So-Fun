export const publicCatalog = {
  fr: {
    home: "/fr",
    catalog: "/fr/jeux",
    quiz: "/fr/jeux/quiz-sabotage",
    murder: "/fr/jeux/murder-party",
  },
  en: {
    home: "/en",
    catalog: "/en/games",
    quiz: "/en/games/quiz-sabotage",
    murder: "/en/games/murder-party",
  },
} as const;
export const publicPaths = [
  "/",
  ...Object.values(publicCatalog).flatMap(Object.values),
];
export const operationalPaths = ["/tv", "/jouer", "/hote", "/admin"] as const;
