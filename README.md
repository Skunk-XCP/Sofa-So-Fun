# Sofa so fun

Prototype de jeu multijoueur local pour une TV et jusqu’à douze téléphones. La TV crée un salon, les joueurs saisissent le code et chacun tente de marquer le plus de points en 15 secondes.

## Démarrer

```powershell
npm ci
npm run dev
```

Ouvrir l’URL réseau indiquée par Vite sur la TV ou sur l’ordinateur relié à la TV. Les téléphones utilisent la même adresse sur le même Wi-Fi. Le jeu se déroule dans les vues **Écran TV** et **Téléphone**. La vue **Technique** indique l’état HTTP du serveur et de PostgreSQL.

## Activer PostgreSQL

Avec Docker démarré, exécuter ces commandes PowerShell avant de lancer le serveur.

```powershell
docker compose up -d db
$env:DATABASE_URL = 'postgresql://sofa:sofa_dev@127.0.0.1:55432/sofa_so_fun'
npm run dev
```

Le serveur crée la table des résultats au démarrage et enregistre chaque manche terminée. Sans `DATABASE_URL`, le prototype fonctionne en mémoire. Les salons actifs durent tant que leur écran TV est connecté. Les comptes, pass, questions, scénarios et la gestion administrative restent à implémenter.

## Vérifier et démarrer la compilation

```powershell
npm run lint
npm run format:check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm start
```

Après compilation, `npm start` sert le HTML pré-rendu et Socket.IO sur le port 3001. La version de développement utilise le port 5173 pour les navigateurs et le port 3001 pour Node.js.

React, Vite et TypeScript assurent les interfaces, avec CSS Modules, i18next (français et anglais) et Canvas 2D pour le chronomètre. Node.js 24, Fastify, Socket.IO et Zod gèrent les salons, le classement et la validation des échanges. Vitest et Playwright couvrent la logique et le parcours multijoueur.

Définir `VITE_PUBLIC_ORIGIN` dans le terminal avant le build public pour générer les canoniques, les liens linguistiques et le sitemap. Les routes opérationnelles sont `/tv`, `/hote`, `/jouer` et `/admin`. Voir [l’architecture](./Architecture%20-%20Phase%200.md).

La [recette Google Cast](./prototypes/cast/README.md) décrit le test du Player Pop depuis Chrome sur le Galaxy S23 Ultra.

## Laboratoire multijoueur de phase 1

Lancer `npm run dev` ou compiler puis lancer `npm run start:lab`. Ouvrir `/hote` pour créer un salon. Inviter les joueurs dans `/jouer` et associer `/tv` depuis la vue hôte. Le serveur de lancement ordinaire `npm start` garde le laboratoire désactivé.

Voir la [recette matérielle de phase 1](./docs/Recette%20materielle%20-%20Phase%201.md) pour les vérifications propres au téléphone, au réseau et à Google Cast.

## Labo mini-jeux

Après compilation, lancer `npm run start:lab`, puis ouvrir `/labo-mini-jeux` depuis un navigateur sur le réseau local. Le labo fonctionne sur un téléphone seul. Chaque jeu propose ses réglages et conserve les essais dans le navigateur. Rejouer un essai restaure ses paramètres et sa séquence, sa grille ou ses vagues d’ennemis.

Le serveur standard ne publie pas cette route. Les composants de jeu sont indépendants du labo et pourront être utilisés dans les manches du quiz.
