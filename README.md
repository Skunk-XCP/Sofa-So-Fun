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
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm start
```

Après compilation, `npm start` sert les trois vues et Socket.IO sur le port 3001. La version de développement utilise le port 5173 pour les navigateurs et le port 3001 pour Node.js.

React, Vite et TypeScript assurent les interfaces, avec CSS Modules, i18next (français et anglais) et Canvas 2D pour le chronomètre. Node.js, Socket.IO et Zod gèrent les salons, le classement et la validation des échanges. Vitest et Playwright couvrent la logique et le parcours multijoueur.
