export const publicCatalog = {
  fr: {
    home: "/fr",
    faq: "/fr/faq",
    cast: "/fr/jouer-sur-tv",
    pass: "/fr/pass-soiree",
    login: "/fr/connexion",
    catalog: "/fr/jeux",
    quiz: "/fr/jeux/quiz-sabotage",
    murder: "/fr/jeux/murder-party",
  },
  en: {
    home: "/en",
    faq: "/en/faq",
    cast: "/en/play-on-tv",
    pass: "/en/party-pass",
    login: "/en/sign-in",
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
