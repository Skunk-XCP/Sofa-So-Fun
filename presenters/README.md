# Présentateurs de Quiz Sabotage

Ouvrir /labo-presentateurs sur le serveur de développement ou en mode --room-lab.
Le jeu conserve le tirage côté serveur. La machine Presenter accepte 23 valeurs
de Mood (0 à 22). Les tableaux tracks dans presenter.tsx associent chaque situation
de presenter-moods.ts à ses variantes. Garder les indices synchronisés avec poses
et l'ordre du dictionnaire takes dans generate.py.

L’aperçu vidéo local `Duo.mp4` compare les deux personnages. Les prises filmées ont été interprétées
à la main. Le micro change de côté pour conserver la silhouette des planches.

| Repère du film | Pistes Rive |
| --- | --- |
| 0 à 4 s | Welcome |
| 4 à 9,5 s | Players |
| 9,5 à 16 s | Question, QuestionPeek, QuestionBeat, QuestionAside |
| 16 à 21 s | AnswerSweep |
| 21 à 25,5 s | AnswerFlip, AnswerStamp, AnswerFan |
| 25,5 à 29,5 s | Lever |
| 29,5 à 32 s | Tease |
| 32 à 35,5 s | Scores |
| 35,5 à 39,5 s | Final |
| 39,5 à 46 s | Pause |

Idle, WaitListen, WaitTap et WaitScan alternent pendant la saisie des réponses.
L'ordre dépend de la partie, du numéro de question et du temps restant.
La pause conserve sa propre piste. Les gestes d'ouverture occupent les premières
secondes de la première question sans allonger le chronomètre.

Chaque dossier contient le projet Rive (scene.rml, rive.yaml) et son aperçu.
Avec Python 3.10+ et Rive CLI 1.14.1 dans le PATH (ou variable RIVE vers son exécutable),
depuis la racine du dépôt, utiliser dans cet ordre les commandes suivantes.

1. python presenters/generate.py redessine les personnages et réécrit les scènes
   depuis les tracés, pivots et pistes du script. Cette étape écrase les retouches RML.
2. python presenters/export.py lit les deux scènes et écrit les fichiers binaires
   dans apps/web/app/presenters. Ce sérialiseur indépendant couvre uniquement les
   formes, identifiants et transitions de ces deux projets. Pour de nouvelles structures,
   vérifier les indices ou utiliser un export officiel du CLI avec un compte Rive.
3. npm run build puis npx playwright test tests/presenters.spec.ts tests/quiz.spec.ts
   avec les ports de test libres.

Le lecteur Canvas et son WebAssembly sont inclus par Vite. La parole est une boucle
visuelle indépendante du son. Les articulations sont des groupes à pivot.

La scène visible mesure 600 × 800, ancrée en bas du plan de travail
600 × 2000 avec Fit.None et BottomCenter. Les 1200 unités du haut permettent
à la fiche de quitter la scène pendant Final. La main libère la fiche au
sixième temps. Le lancer et le levier se jouent une seule fois.
