export const moods = [
  "Attente",
  "Moquerie",
  "Surprise",
  "Célébration",
  "Suspense",
  "Parole",
  "Accueil",
  "Candidats",
  "Question",
  "Réponse",
  "Levier",
  "Scores",
  "Fin de partie",
  "Pause",
] as const;
export const variants: Partial<Record<(typeof moods)[number], string[]>> = {
  Question: [
    "Lecture sur fiche",
    "Par-dessus la fiche",
    "Double accent",
    "Aparté au public",
  ],
  Réponse: ["Grand geste", "Fiche verticale", "Coup de tampon", "Éventail"],
  Attente: ["Dandinement", "À l’écoute", "Main sur la hanche", "Tour de salle"],
};
