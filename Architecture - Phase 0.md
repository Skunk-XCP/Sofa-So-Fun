# Sofa So Fun — Architecture technique, phase 0

**12 décembre 2026**

## Décisions et état du socle

- Quiz Sabotage est l’unique priorité. Murder Party reste annoncé dans le catalogue FR/EN. Son cahier de gameplay est une référence pour une phase ultérieure.
- Le monorepo npm Workspaces contient `apps/web` pour React Router Framework Mode, Vite, CSS Modules, i18next et Canvas 2D, `apps/server` pour Fastify, Pino, Socket.IO et PostgreSQL, et `packages/shared` pour Zod et le registre des routes. Un seul lockfile fixe les versions.
- Node.js 24 LTS, React 19, React Router 8, Vite 8, Fastify 5, Socket.IO 4, Zod 4, Drizzle ORM 0.45 et PostgreSQL 17 sous Compose forment le socle. TypeScript 6.0 est retenu pour respecter la plage du parseur TypeScript ESLint 8 utilisé avec ESLint 10.
- Le module salons coordonne la connexion, les délais, la diffusion et l’état actif en mémoire. Les règles du score sont isolées dans le module de jeu du prototype. Les routes TV, hôte, joueur et administration sont distinctes et réutilisent les composants de démonstration. La TV peut toujours créer un salon. Les futures projections par audience et la TV en lecture seule seront traitées avec le moteur de production.
- Drizzle écrit les résultats et pg vérifie la connexion. L’initialisation idempotente conserve la compatibilité avec la table historique. La migration SQL versionnée sert de référence pour une base vierge. Sur une base existante, établir la référence initiale après vérification du schéma avant toute exécution de la migration. Les points de restauration sont différés.
- Fastify sert le HTML public FR/EN pré-rendu et retourne un véritable 404 sur les chemins inconnus. Les interfaces opérationnelles et les annonces courtes portent noindex. L’origine publique fournie au build rend les canoniques, alternates et sitemap disponibles. Les visuels sociaux et la recette des transitions du salon restent à réaliser avec le contenu publiable.
- Stripe Checkout reste prévu pour les paiements. Comptes, SDK commerciaux, Redis, microservices, Kubernetes et 3D temps réel sont hors du socle actuel.

## Faisabilité des compléments

| Technologie | Preuve et décision |
|---|---|
| Better Auth | Via un Fastify temporaire en loopback, création d’un utilisateur synthétique sur l’adaptateur mémoire puis lecture de session par cookie. Compatibilité HTTP confirmée. Adoption à confirmer à la phase comptes avec PostgreSQL, validation des origines, cookies HTTPS et invalidation de session. [Intégration Fastify](https://www.better-auth.com/docs/integrations/fastify) |
| GSAP et ScrollTrigger | Test Chromium isolé. Le défilement a piloté une transformation jusqu’à mi-parcours sans modifier l’URL. Tester un export Blender représentatif sur les appareils cibles et le mouvement réduit avant adoption. [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) |
| Google Cast | Le SDK officiel CAF Web Receiver se charge dans Chromium et expose son API. L’architecture peut accueillir un Web Sender et un Custom Web Receiver dédié à la lecture. Transmettre uniquement une capacité de visionnage opaque et garder le contrôle du salon chez l’hôte. L’essai réel nécessite un appareil compatible, un récepteur HTTPS et un enregistrement de test. [Web Receiver](https://developers.google.com/cast/docs/web_receiver) · [Enregistrement](https://developers.google.com/cast/docs/registration) |

## Clôture de la phase 0

Le socle est validé. Le prototype Cast isolé utilise le récepteur média Google pour valider la découverte du Player Pop et le passage entre deux médias depuis le Galaxy S23 Ultra. Recette matérielle validée le 12 décembre 2026 par le testeur. Le Galaxy S23 Ultra a envoyé successivement les écrans A et B au Player Pop avec la [procédure Cast](./prototypes/cast/README.md). Un récepteur personnalisé et la projection temps réel seront étudiés après ce résultat.

Les quatre entrées modérées de npm audit correspondaient à un avis unique (GHSA-67mh-4wv8-2f99) remonté via esbuild, core-utils, esm-loader et Drizzle Kit. La règle npm cible uniquement esbuild sous core-utils et fixe la version stable 0.25.12, déjà utilisée par Drizzle Kit 0.31.11. Le graphe d’audit ne contient plus ces alertes. Retirer cette règle lorsqu’une version stable et compatible de Drizzle Kit supprimera la chaîne obsolète. [Avis esbuild](https://github.com/advisories/GHSA-67mh-4wv8-2f99)

## Implémentation de phase 1

Le laboratoire est activé explicitement par npm run dev ou npm run start:lab. Le serveur refuse le namespace de phase 1 sans le drapeau local ou avec NODE_ENV=production. Les comptes, paiements et règles de Murder Party restent hors périmètre.

- Le processus Fastify héberge le namespace Socket.IO des salons. Le moteur traite chaque commande de façon synchrone avant diffusion. Chaque commande transporte un numéro croissant par connexion. Les actions de jeu et confirmations ciblent une partie et une génération. Le serveur applique ses propres échéances, avec une horloge injectable dans les tests. Les résultats restent en mémoire, avec récupération de session pendant la vie du salon dans le même profil navigateur, même après fermeture et réouverture. Seul le dernier contrôleur lié à la session garde ses permissions.
- Les codes cryptographiques à six chiffres, les invitations opaques et les sessions sont distincts. Trois échecs bloquent la tentative individuelle pendant 30 s. Un plafond par adresse limite la rotation automatisée des identifiants. Le verrouillage vise les nouvelles admissions. Le PIN et la file d’approbation ne figurent pas dans la TV. Les jetons de joueur et de TV sont indépendants. L’association TV est à usage unique et disponible deux minutes. Une nouvelle association révoque l’ancienne capacité.
- La fenêtre de récupération de l’hôte est de trois minutes après déconnexion. Les transferts volontaires exigent une confirmation par le joueur désigné. La reprise collective suit le compte à rebours provisoire de trois secondes. L’avertissement arrive après dix minutes et la fermeture après quinze minutes d’inactivité applicable. Les battements techniques ne comptent pas comme activité. Les données de salon sont désindexées du moteur et les capacités révoquées à la fermeture.
- Le registre serveur instancie et épingle la version de la partie. Il sépare les règles, les participants nécessaires et les projections publiques et privées. Le jeu Signal collectif ne contient qu’une action par participant. La page TV et le Custom Web Receiver utilisent la même projection. Le SDK Cast transmet uniquement la capacité d’association, puis le récepteur rejoint Socket.IO en lecture seule.
- La revue défensive ciblée s’appuie sur Security Audit et sur la lecture des frontières suivantes. Les contrôles de rôle sont effectués sur l’identité liée à la connexion, les cibles d’administration sont résolues dans le salon courant, le transfert et la consommation de capacité s’exécutent dans une mutation synchrone, et les secrets sont retirés des projections. Le banc local vérifie ces invariants avec des identités fictives. La durabilité après redémarrage, la limitation distribuée et le déploiement public restent à qualifier.

La [recette matérielle de phase 1](./docs/Recette%20materielle%20-%20Phase%201.md) couvre les vérifications réelles sur le PC Windows, les deux smartphones et le Player Pop. Les tests Playwright couvrent la projection, les admissions et la reconnexion avec des contextes indépendants. Les tests à horloge contrôlée couvrent les échéances sans attente réelle.

### Résultat de la phase 1

La recette locale a validé le multijoueur entre PC et Galaxy S23 Ultra, la déconnexion Wi-Fi, la reconnexion et le décompte de reprise. Le Player Pop a affiché le code de salon et le score en direct avec le récepteur Cast personnalisé. Son lancement depuis le PC et depuis Chrome sur le Samsung a été vérifié en environnement de recette. La vue TV paysage regroupe QR et code dans le panneau gauche et réserve le panneau droit à la liste des participants. Le domaine de production et le comportement de la diffusion après veille restent distincts de cette validation locale. Voir la [recette matérielle](./docs/Recette%20materielle%20-%20Phase%201.md).

Le premier incrément de Quiz Sabotage réutilise les salons, le registre et les états de pause et de reprise. Il joue quatre questions de recette en français ou en anglais, avec 20 secondes de réponse et 6 secondes de correction par question. Le serveur accepte un seul choix valide par joueur, garde les choix individuels privés et attribue un point par bonne réponse. Au lancement, la TV remplace le salon par la question en plein écran. La question reste affichée pendant la pause. La correction la remplace par la bonne réponse en grand, puis un écran dédié affiche le classement final. Le retour au salon par l’hôte rétablit l’écran d’invitation sur la TV et conserve son association. Le QR code et le code du salon sont réservés à la vue de salon. Dès le lancement, les interfaces de l’hôte et des joueurs basculent sur un écran dédié aux réponses et au score individuel. La pause et la reprise y restent accessibles. Après la fin ou l’interruption, un bouton permet de revenir au salon. Les règles de sabotage, les achats et les comptes viendront dans des incréments propres.

## Références de conception

Les exigences et scénarios suivants décrivent la cible de production et le contexte historique. Les décisions ci-dessus s’appliquent en priorité.

## 1. Inventaire et limites des sources

| Réf. | Emplacement exact et contenu | Couverture |
|---|---|---|
| P0 | [Texte collé.txt](<C:/Users/skunk/.codex/attachments/3bd904c7-ce03-4e93-b2c3-c58122c1c3ee/Texte collé.txt>) · Demande de phase 0, §§1–21 | Texte intégral. Source de cadrage prioritaire. |
| T | [Cahier des charges — Contraintes techniques](./Cahier%20des%20charges%20-%20Contraintes%20techniques.md), v1.0, 10 décembre 2026 | Texte intégral, §§1–27. Les deux pièces transmises étaient identiques. Une seule copie de référence est conservée. |
| M | Même projet → [Créer des scénarios d’enquête](https://chatgpt.com/c/6b1ad7de-b2ac-83eb-8fe2-fb89363b05b6) → « Cahier des charges fonctionnel — Gameplay », v1.0, et échanges qui le précèdent | Historique paginé accessible. Le document v1.0 est coupé au titre §14.3. Les échanges apportent les règles de réunion, de fouille, d’échange et de vote final exploitées ci-dessous. |
| I | Même projet → [Idées globales jeux](https://chatgpt.com/c/6b1b0028-c844-83ed-8a81-906402713626) | Discussion sur les scénarios, les offres, l’accès testeur, le quiz et le référencement. Les prix et formules évoqués sont exploratoires. |
| M1 | [image(1).webp](<C:/Users/skunk/AppData/Local/Temp/codex-file-preview-WKSDXP/image(1).webp>) · Maquette de fouille du bureau | Vue en zones interactives. Le compteur « 0/5 objets » appartient à la maquette et ne fixe pas la capacité d’inventaire. |
| M2 | [image.webp](<C:/Users/skunk/AppData/Local/Temp/codex-file-preview-KDl0Q6/image.webp>) · Carte du manoir | Les marqueurs individuels de la maquette cèdent la place aux effectifs par pièce dans la projection TV spécifiée dans M §6.3. |
| I1 | [image.webp](<C:/Users/skunk/AppData/Local/Temp/codex-file-preview-jtqbl4/image.webp>) · Capture d’un outil SEO | Illustration d’une piste marketing. |
| S | [Image de la stack initiale](<C:/Users/skunk/AppData/Local/Temp/codex-clipboard-37a30330-e28e-4571-81b9-5ec5a2b83dd9.png>) | Référence technique de la demande précédente. P0 ajoute notamment React Router et l’évaluation des compléments. |
| E | [README.md](<D:/Visual Studio Projects/Sofa so fun/README.md>) et [package.json](<D:/Visual Studio Projects/Sofa so fun/package.json>) | État du prototype préexistant. Il sert de preuve limitée d’un échange temps réel local. |

Le projet ChatGPT « Multijoueur TV Murder Party » a fourni les échanges historiques. Le cahier technique T est désormais disponible intégralement dans le dépôt. La fin du cahier de gameplay M à partir du §14.3 et les éventuels fichiers de projet non liés aux messages restent à vérifier.

## 2. Synthèse et traçabilité

| ID | Exigence et provenance | Décision proposée et vérification |
|---|---|---|
| PL-01 | TV publique, hôte sur smartphone, joueurs web invités et réseau mobile possible. P0 §§1, 5, 14 et T §§2–4 | Trois audiences applicatives. Test TV indépendante, hôte toujours utilisable, au moins un invité en 4G/5G. |
| PL-02 | Salon réutilisable, parties successives, code numérique six chiffres, QR et lien stables. T §§5–6 | Identifiant interne opaque, code unique parmi les actifs et jeton distinct pour le lien. Tester zéro initial, recyclage et ancien lien, changement de jeu. |
| PL-03 | PIN quatre chiffres et/ou approbation, verrouillage des admissions, trois échecs puis 30 secondes. T §7 | Contrôle d’admission et limites serveur. Tester par les trois voies ainsi que la reprise d’une session déjà admise. Approbation par défaut proposée dans T. |
| PL-04 | Pseudo unique local, identité stable et une session de contrôle par joueur. T §8, P0 §10 | Normalisation, session opaque et numéro de génération du contrôleur. Vérifier onglets concurrents, reprise et perte de jeton. |
| PL-05 | Pause collective, reprise confirmée par tous les joueurs nécessaires et transfert atomique après 3 min. T §§9–12 | Tester interruptions multiples, retrait d’une confirmation, disponibilité de la TV et de l’hôte, et concurrence au transfert. |
| PL-06 | Inactivité 10/15 min, maintien par tout joueur, phases sans interaction et pauses avec joueurs connectés exemptées. Fermeture après 15 min si tous les appareils sont déconnectés. T §13 | Tester avertissement, maintien, discussion et perte de tous les appareils. |
| PL-07 | Droit distinct du paiement, pass de référence de 24 h dès la création confirmée du premier salon, un salon actif et parties successives autorisées selon les droits. T §14 et P0 §8 | Tester activation, continuité après transfert, expiration avec partie active, refus du nouveau départ, remboursements et concurrence. |
| PL-08 | Autorité serveur, secrets par audience et resynchronisation. P0 §§10, 13, 17, T §§2, 8 | Projections explicites et révisions. Vérifier trames HTTP et Socket.IO en session normale, en reconnexion et lors d’un changement de rôle. |
| Q-01 | Questions, réponses privées, classement et mini-jeu toutes les trois questions sauf fin. P0 §11 | Machine à états du quiz, test aux frontières des groupes de trois. |
| Q-02 | Boîte surprise, capacité d’un objet, cible unique par question et conservation si refus. P0 §11 | Transactions logiques par salon. Tester remplacement, expiration, deux demandes concurrentes et absence de fuite de la boîte. |
| Q-03 | Shoot’em up 15 s, 3 PV, tir manuel ambidextre et multitouch, mémoire à séquence unique. P0 §11 | Canvas et validation serveur selon chaque épreuve. Tester la pause, les annulations tactiles et l’accessibilité des symboles. |
| M-01 | Jeu social, 4–8 joueurs, 4 tours initiaux, rôles secrets avec avertissement de 5 s et affichage de 3 s. M §§2–5, I | Configuration Murder Party et projection personnelle. Tester verrouillage, changement de vue et retour de session. |
| M-02 | Exploration partagée, positions anonymes à la TV, zones exclusives, objets uniques, chemins alternatifs. M §§6–11, I | Graphe de scénario validé et transitions serveur. Tester collisions des prises et accès aux indices essentiels malgré rétention ou sabotage. |
| M-03 | Sabotage, flagrant délit privé, fouilles et échanges votés, résolution personnelle et vote final. M §§12–13 et échanges dédiés | Transitions propres au jeu. Tester transfert un-pour-un, aucune confiscation à la fouille, courses aux changements de phase, égalités. |
| Q-04 | Thèmes de quiz et distinction entre références internationales et culture locale. Précision utilisateur après la remise de la phase 0. | Catalogue éditorial avec langue, thème, origine, public culturel et difficulté distincts. Tester les filtres et la sélection avant lancement. |
| WE-01 | Architecture multilingue extensible avec FR et EN en référence, pages publiques indexables, domaines distincts et périmètre privé. P0 §§1 et 15–16 | URLs localisées et génération statique publique. Test du HTML seul, du maillage linguistique et des en-têtes privés. |
| OP-01 | Exploitation solo, temps réel, PostgreSQL, qualification des appareils et des coûts. P0 §§13–14 et 18–20 | Une instance initiale, recette matérielle et étude coût/maintenance avant choix. |

## 3. Stack et dépendances

Socle proposé après validation. Node.js **24 LTS**, branche proposée à partir du runtime déjà observé, avec npm épinglé, un seul lockfile et une CI Windows 11 / Linux. Prendre les versions stables de React, Vite et TypeScript compatibles avec les plugins et les cibles matérielles mesurées. Aligner les types Node sur la branche exécutée. Vérifier les contraintes des paquets et les migrations du runtime avant de figer les versions. Retenir une version PostgreSQL maintenue proposée par l’hébergement et utiliser la même majeure en CI. [Calendrier Node.js](https://github.com/nodejs/Release#release-schedule) · [Guide Vite](https://vite.dev/guide/) · [Cibles de compilation Vite](https://vite.dev/guide/build).

| Dépendance ou approche | Responsabilité et contrainte | Phase et coût |
|---|---|---|
| React, React DOM, Vite, TypeScript, React Router | UI interactive et routes par audience, compilation et import différé. CSS Modules pour isoler les styles. Cible TV dédiée à valider sur matériel. | Socle. Coût d’intégration et maintenance internes. |
| i18next et react-i18next | Traductions et chargement des espaces de noms par route et par jeu. | Socle multilingue dès la première version. Coût principal des contenus traduits. |
| Canvas 2D et Pointer Events | Boucle graphique et entrées des mini-jeux. Privilégier le DOM accessible pour le quiz, la mémoire et les menus. | À la première épreuve graphique. API natives. Phaser et autres moteurs n’apportent pas de bénéfice démontré au périmètre. |
| Node.js, Socket.IO et son client, Zod | Exécution, transport bidirectionnel et validation stricte aux frontières. La validation métier reste côté serveur. | Socle. Coût d’exploitation du serveur. |
| Fastify et Pino | API, cycle HTTP, hooks et journaux structurés. Proposition de monter Socket.IO sur le même serveur HTTP. Vérifier ensemble arrêt propre, proxy, cookies et corps brut des futurs webhooks. Fastify est retenu. | Socle. Pino via Fastify. Le coût récurrent dépend de l’export et de la rétention des journaux. [Journalisation Fastify](https://fastify.dev/docs/latest/Reference/Logging/) |
| PostgreSQL, pg, Drizzle ORM et Drizzle Kit | Requêtes typées et migrations SQL relues, versionnées et exécutées avant déploiement. Garder les invariants dans la base et les transactions métiers. | Dès les premières données durables. Dépendances d’exécution et de migration distinctes. Coût de la base et de ses sauvegardes. [Migrations Drizzle](https://orm.drizzle.team/docs/migrations) |
| Better Auth ou fournisseur géré | Better Auth est le candidat pour sessions en base et contrôle du déploiement. Vérifier intégration Fastify, réinitialisation, vérification d’adresse, invalidation serveur et second facteur admin. Un fournisseur géré réduit l’exploitation mais introduit coûts par usage, dépendance et contraintes d’export. | À l’arrivée des comptes, avant bêta commerciale. Comparer temps de maintenance, coût d’e-mails et exigences de confidentialité. [Sessions Better Auth](https://better-auth.com/docs/concepts/session-management) |
| Stripe Checkout et SDK serveur | Page de paiement hébergée et validation asynchrone serveur. Dépendances aux webhooks, au modèle de remboursement et aux moyens de paiement retenus. | Après comptes et droits gratuits. Frais par transaction selon pays et moyens. Tarifs à vérifier lors du choix commercial. [Webhooks Stripe](https://docs.stripe.com/webhooks) · [Tarifs Stripe France](https://stripe.com/fr/pricing) |
| Génération statique du public | Générer les routes publiques React en HTML au build dès que leur contenu est publiable. Déplacer vers SSR seulement si la fréquence de publication ou la personnalisation impose un rendu serveur. | Avant mise en ligne publique. Coût CI au départ. Le SSR ajouterait du calcul et du suivi en production. |
| Redis et adaptateur Socket.IO | Éventuel stockage partagé de présence, limites ou routage, selon le problème mesuré. La diffusion interinstances et la récupération Socket.IO ont des garanties propres à l’adaptateur. | Différé. Instance, sauvegarde selon usage, supervision et gestion des pannes. [Plusieurs nœuds Socket.IO](https://socket.io/docs/v4/using-multiple-nodes/) · [Récupération Socket.IO](https://socket.io/docs/v4/connection-state-recovery/) |
| npm Workspaces, Git, ESLint, Prettier, Vitest, Playwright, Docker Compose | Dépendances et scripts centralisés, contrôle de style et de types, tests et PostgreSQL reproductible. Épingler les versions Playwright et de ses navigateurs en CI. | Socle. Compose pour PostgreSQL local et tests, après validation du daemon sur Windows. Coût de CI et conditions de licence de l’outil Docker à vérifier selon le contexte. |
| Bibliothèque QR et SDK Google Cast | Génération d’un QR à partir de l’invitation. SDK Cast chargé uniquement pour les émetteurs et récepteurs concernés. | QR dès l’admission. Cast au prototype matériel après validation. Coût d’intégration, inscription et matériel de recette. [Inscription Google Cast](https://developers.google.com/cast/docs/registration) |

## 4. Architecture et dépendances entre modules

~~~mermaid
flowchart LR
  Public["Pages publiques FR / EN statiques"]
  Hote["Hôte sur smartphone"]
  Joueur["Joueur sur smartphone"]
  TV["Navigateur TV ou récepteur Cast"]
  Edge["Entrée HTTPS / WSS"]
  App["Fastify + Socket.IO"]
  Autorite["Sessions, salons et arbitrage"]
  Jeux["Registre serveur et modules de jeu"]
  Commerce["Comptes, droits et paiements"]
  DB[("PostgreSQL")]
  Paiement["Prestataire de paiement"]
  Public --> Edge
  Hote --> Edge
  Joueur --> Edge
  TV --> Edge
  Edge --> App
  App --> Autorite
  App --> Commerce
  Autorite --> Jeux
  Autorite -->|autorisation de lancement| Commerce
  Commerce --> DB
  Jeux -->|versions de contenu via dépôts| DB
  Paiement -->|webhook HTTPS signé| Edge
~~~

Conserver une origine publique unique en production autant que possible. Servir les pages statiques et les ressources au frontal, en routant l’API et Socket.IO vers Node. Le récepteur TV peut partager l’origine et le composant de rendu TV. Il obtient sa propre capacité en lecture seule. L’administration de la plateforme est distincte du panneau hôte et de l’état technique. L’hôte peut jouer via son téléphone et ses permissions restent liées au joueur autorisé, même avec une TV reconnectée.

~~~text
apps/
  web/
    src/
      routes/{public,account,host,player,tv,admin}/
      platform/{catalog,auth,entitlements,i18n}/
      multiplayer/{admission,session,pairing,presence,sync}/
      games/
        registry.ts
        quiz-sabotage/{tv,player,mini-games,styles,locales}/
        murder-party/{tv,player,styles,locales}/
      ui/
    public/
    prerender/
  server/
    src/
      http/
      realtime/
      platform/{accounts,catalog,entitlements,payments,admin,audit}/
      multiplayer/{rooms,admission,sessions,displays,clock}/
      games/
        registry.ts
        quiz-sabotage/{rules,projections,questions,mini-games}/
        murder-party/{rules,projections,scenarios}/
      persistence/{postgres,migrations}/
    test/{integration,fixtures}/
packages/
  shared/src/{protocol,platform,games}/
tests/
  e2e/
docs/
  architecture/
  adr/
  compatibility/
~~~

| Composant | Responsabilité |
|---|---|
| Web public | Accueil, catalogue, pages des jeux, offres, aide et pages légales localisées. HTML statique. |
| Web compte | Inscription, connexion, récupération, historique et droits. API authentifiée. |
| Web hôte et joueur | Hôte mobile avec panneau de salon. Joueur avec identité temporaire, état privé, actions, accès au rôle si pertinent et contrôles tactiles. |
| Web TV | Lisibilité à distance, QR, phases, carte et résultats autorisés. Route légère avec profil de compilation propre si les essais le demandent. |
| Web admin | Routes et garde distinctes, comptes, droits testeurs, contenus et versions, audit et incidents. Développement ultérieur. |
| Backend commun | Ports HTTP et Socket.IO, intégrité des sessions, admission, rôle hôte, pause, temps, cycle de vie et publication par audience. |
| Modules de jeu serveur | Vérification de configuration, initialisation, règles et transitions, réactions au départ définitif, résultats et projections. Les règles propres à un jeu restent dans ce jeu. |
| Module de jeu web | Vues TV et mobile, paramètres exposés, ressources, traductions et tests. Import différé selon le jeu sélectionné et l’audience. |
| Shared | Schémas publics et types de protocole. Les solutions, clés de correction et contenus confidentiels restent dans les dépôts accessibles au serveur. |
| UI / game-core | UI commune dans le web et noyau multijoueur dans le serveur au départ. Extraire un package seulement si des consommateurs indépendants le justifient. |

Registre explicite côté serveur, indexé par un identifiant stable. Une entrée fournit métadonnées publiques, disponibilité, versions supportées, validation de configuration, fonctions de transition et de projection. Le catalogue ne connaît que les métadonnées. Le registre web associe identifiant et import différé. La CI compare les identifiants déclarés et vérifie que le bundle TV/public exclut les données serveur. L’ajout d’un jeu n’exige aucun appel direct à un autre jeu, aux paiements ou aux sessions d’un autre module. Les transitions du jeu émettent des effets bornés, tels que la planification d’une échéance ou la fin de partie.

## 5. Données et droits

~~~mermaid
erDiagram
  COMPTE ||--o{ SESSION_COMPTE : ouvre
  COMPTE ||--o{ COMMANDE : passe
  COMMANDE ||--|{ LIGNE_COMMANDE : contient
  PRODUIT_VERSION ||--o{ LIGNE_COMMANDE : reference
  COMMANDE ||--o{ PAIEMENT : recoit
  COMPTE ||--o{ DROIT : beneficie
  PERIMETRE ||--o{ DROIT : definit
  PERIMETRE ||--|{ PERIMETRE_JEU : contient
  JEU ||--o{ PERIMETRE_JEU : cible
  PRODUIT_VERSION }o--|| PERIMETRE : octroie
  PAIEMENT o|--o{ DROIT : finance
  JEU ||--o{ VERSION_CONTENU : publie
  VERSION_CONTENU ||--|{ TRADUCTION_CONTENU : localise
  DROIT ||--o{ AUTORISATION_PARTIE : permet
  VERSION_CONTENU ||--o{ AUTORISATION_PARTIE : fige
~~~

- **Compte et sessions.** Identifiant stable, adresse normalisée et unique si utilisée pour l’authentification, vérification, rôles et paramètres. Les sessions invitées du salon ont leurs propres identifiants et portent un compte facultatif si le joueur est connecté. Un pseudo n’est ni une adresse ni une preuve d’identité.
- **Produit et commande.** Le produit versionné définit une offre et un périmètre. Chaque ligne capture la version vendue, la devise et le montant en unités mineures. Un pass peut viser un jeu ou plusieurs jeux, avec extension possible à un scénario. L’activation à la création du salon pour un éventuel pass soirée, évoquée dans T, reste un paramètre commercial à valider.
- **Paiement et droit.** Paiement rattaché à une commande, référence prestataire unique, montant, devise et statut. Le droit stocke bénéficiaire, périmètre, source, dates, statut, révocation et paiement facultatif. Un accès gratuit testeur, admin ou promotion utilise un droit sans paiement. Audit de l’attribution et de la révocation avec acteur et motif. Une référence unique par événement prestataire, plus une contrainte métier par achat et octroi, empêchent les doubles créations. Si les événements arrivent hors ordre, l’état de paiement est réconcilié avec le prestataire avant effet.
- **Autorisation et réservation.** Pour le pass soirée de référence, activer les 24 h à la création effective du premier salon après confirmation. Préserver le temps restant lorsque le salon ferme. Appliquer une réservation par pass et une seule partie active à la fois dans le salon. Un hôte de remplacement peut lancer les jeux couverts dans le même salon tant que le pass est actif, même après le départ de l’acheteur. La propriété du droit et les informations commerciales restent liées à l’acheteur. Le serveur vérifie chaque lancement et enregistre son autorisation. Après expiration, la partie en cours se termine et conserve la pause et la reprise. Un redémarrage de partie ou un nouveau lancement exige un droit valide. La gestion des contestations et révocations urgentes reste à définir.
- **Questions et scénarios.** Version publiée immuable, références de médias, contenu textuel par locale avec unicité par couple contenu/locale et statut brouillon/publié/retiré. Questions et options stables par ID, clé de correction côté serveur, versions des scénarios et contraintes de génération. Une partie fixe versions, paramètres, langues du contenu et version des règles. Traductions équivalentes validées avant publication.
- **Audit.** Événements administratifs et financiers, attribution, révocation, publication et opérations sensibles. Horodatage UTC, acteur, identifiant de corrélation, entité, motif et résultat. Éviter les secrets et fixer la rétention selon les finalités.

### État temporaire et redémarrage

En RAM au premier prototype validé : salon, session de joueur, appairage, phase, décisions, inventaires, déduplication et verrous de gameplay. Garder l’horloge et l’état canonique chez un seul écrivain. PostgreSQL conserve comptes, données commerciales, contenus, audit et éventuellement résultats agrégés. Aucun accès base par projectile, image ou déplacement courant. L’invitation est invalidée à la fermeture ou à la disparition définitive de son salon.

Le premier essai local peut conserver ses états en mémoire. Pour respecter T §21, prévoir la restauration des salons, parties et sessions après interruption serveur quand elle est techniquement possible. Avant la bêta payante, qualifier des points de reprise durables avec version des règles, révision, horloge logique restante, état aléatoire et déduplication. Restaurer en pause, réauthentifier les participants et régénérer les projections. Définir la perte maximale admissible, la libération des réservations orphelines et le traitement commercial en cas de perte. Lors d’un déploiement, permettre aux parties existantes de finir ou de reprendre avec leur version de règles.

## 6. Contrats et arbitrage temps réel

### Frontières

HTTP gère le catalogue, les comptes, les droits, l’historique, les webhooks, l’amorçage des sessions et l’appairage. Socket.IO gère la présence, les commandes temps réel et les projections. Une demande d’entrée HTTP renvoie un identifiant d’attente ou une session après contrôles et, le cas échéant, approbation. Le client conserve une preuve opaque de reprise en cookie sécurisé ou via un mécanisme équivalent qualifié sur l’appareil cible. Le QR d’invitation pointe vers le parcours d’un joueur. Pour appairer la TV, le serveur produit un défi TV court, à usage unique et approuvé par le téléphone de l’hôte. Après échange, le récepteur obtient un jeton limité au salon et à la projection TV. Remplacer un écran révoque l’ancien jeton. L’hôte peut rejoindre depuis un appareil différent en suivant les règles de récupération à valider.

| Contrat indicatif | Sens et données principales | Autorisation |
|---|---|---|
| POST /api/v1/rooms | Hôte → serveur. Identifiant de requête, configuration et réponse avec salon, code et invitation. | Compte, droits et limite de réservation. |
| POST /api/v1/admissions | Invité → serveur. Code ou invitation, PIN le cas échéant, pseudo et réponse d’attente ou d’admission. | Validation, quotas, mode, verrouillage et lien actif. |
| POST /api/v1/displays/challenges et room.display.approve | TV → serveur puis hôte → serveur. Défi opaque, durée courte et confirmation. | Capacité TV révocable, lecture seule et aucun secret dans l’URL. |
| room.admission.decide, room.settings.update, room.keepAlive | Hôte ou joueur → serveur. Décision d’admission, paramètres ou maintien explicite. | Permissions selon la commande. Refus et paramètres journalisés au niveau utile. |
| room.host.offer, room.host.accept | Serveur → éligibles, joueur → serveur. Offre avec identifiant et génération de l’hôte. | Offre encore ouverte. Première transaction valide acceptée. |
| match.start, match.pause, match.ready, match.end | Téléphone → serveur. Configuration, cause, génération de pause ou confirmation de fin. | L’hôte contrôle lancement et fin. Pause accessible aux joueurs. Reprise validée par le serveur. |
| quiz.answer, quiz.attack, quiz.reward.choose, quiz.mini.submit | Joueur → serveur. Phase plus identifiants d’option, cible, décision ou preuve de mini-jeu. | Contrat Zod par jeu et règles de la tranche de temps active. |
| murder.move, murder.inspect, murder.item.transfer, murder.vote | Joueur → serveur. Destination, zone, références d’objets et choix. | Règles Murder Party, permissions et visibilité des options. |
| session.resume, state.resync | Client → serveur. Preuve de session, salon et révision de projection connue. | Vérifier session, génération et audience. Snapshot filtré sur reconnexion. |
| room.tv.snapshot, room.player.snapshot, room.host.snapshot | Serveur → écran ou joueur concerné. DTO propre à l’audience, révision, horloge serveur. | Émission ciblée. Le panneau hôte ne reçoit pas les secrets des autres joueurs. |
| command.ack / room.closed | Serveur → émetteur / audience concernée. Résultat typé, état fermé ou raison générique. | Accusé rejouable à l’émetteur autorisé. Les erreurs d’admission exposent le minimum. |

Enveloppe conceptuelle des intentions : version majeure du protocole, roomId, matchId si applicable, phaseId si applicable, actionId unique par session et payload. L’identité et le rôle viennent de la session côté serveur. Les mises à jour d’un réglage peuvent ajouter une révision attendue. Une réponse contient actionId et résultat, avec révision résultante ou code d’erreur localisable tel que STALE_PHASE, FORBIDDEN, CONFLICT ou RATE_LIMITED. Une action rejouée retourne son ancien résultat. La réutilisation d’un actionId avec un payload différent est refusée. Le cache de déduplication a une durée et une taille bornées. Les opérations commerciales utilisent des clés persistantes.

Sérialiser commandes, événements de présence et échéances dans un ordre unique par salon. Effectuer, sous la même transition, contrôle de phase, vérification métier, changement d’état et vérification des invariants. Une requête externe asynchrone produit une réponse qui rentre dans la file et est revalidée contre l’état courant. Fixer pour chaque phase le comportement à l’égalité avec son échéance et tester ces frontières. Une date envoyée par un navigateur est indicative. Les chronomètres internes utilisent un temps monotone et le rendu reçoit temps serveur, échéance et, en pause, temps restant. Le navigateur interpole. Au retour, un snapshot permet de recalculer l’affichage. La récupération de paquets Socket.IO reste une optimisation éventuelle. [Récupération Socket.IO](https://socket.io/docs/v4/connection-state-recovery/).

Commencer avec des snapshots compacts par audience. Pour limiter le trafic après mesure, introduire des deltas ordonnés et demander un snapshot en cas de trou. Employer des révisions propres à chaque projection ou grouper les émissions si une révision et son timing révéleraient une action secrète. Les canaux de diffusion communs ne portent que les données autorisées pour leurs destinataires. Le modèle canonique reste interne. Rôles, notes, réponses choisies, clés de correction et inventaires privés suivent des règles explicites de divulgation. Toute divulgation prévue par un jeu crée un DTO dédié.

## 7. Cycle de vie

~~~mermaid
stateDiagram-v2
  [*] --> Attente
  Attente --> Preparation : lancement autorisé
  Preparation --> EnCours : écran prêt et état initial
  Preparation --> Attente : échec ou écran indisponible
  EnCours --> Pause : interruption
  Pause --> EnCours : causes levées et confirmation
  EnCours --> Resultats : condition de fin
  Pause --> Resultats : fin anticipée
  Resultats --> Attente : retour au salon
  Attente --> Ferme : clôture ou inactivité
  Resultats --> Ferme : clôture
  Pause --> Ferme : abandon traité
  Ferme --> [*]
~~~

Le salon possède son identité, sa politique d’admission et la liste des joueurs. Une partie est un agrégat enfant avec son propre identifiant, sa version de règles et ses phases. La fermeture manuelle d’un salon actif traite d’abord la fin anticipée et la libération de la réservation. Changer de jeu ou lancer une nouvelle partie ne change ni les sessions des participants ni l’invitation du salon. Proposition initiale pour les deux jeux : aucune nouvelle admission en milieu de partie, sauf règle future prévue par un module. Les joueurs déjà admis peuvent récupérer leur session. Chaque partie vérifie à son lancement disponibilité, écran opérationnel, nombre de joueurs, configuration et droits.

- **Hôte.** Une déconnexion détectée entraîne la pause d’une partie active et le délai serveur de 3 min. Au retour pendant la grâce, l’hôte récupère son rôle. Après le délai, les joueurs connectés éligibles reçoivent l’offre. Si l’ancien hôte revient alors que l’offre est ouverte et qu’aucune acceptation n’est validée, le comportement reste à confirmer. Proposition : annuler l’offre s’il reprend atomiquement avant la première acceptation. Après transfert, son ancienne session devient joueur. Sans acceptation, le salon attend un hôte. Transfert volontaire avec confirmation par le destinataire.
- **Écran collectif.** Sa présence et celle de l’hôte sont indépendantes. Perte détectable de la TV ou du récepteur : raison de pause. Réassociation possible dans le même salon. Le changement de source vidéo peut être invisible au navigateur, d’où une pause manuelle. Voir les critères de présence et le délai de détection dans la recette matérielle.
- **Interruption et reprise.** Une pause porte plusieurs causes et un numéro de génération. Le serveur fige le temps de jeu. Tous les joueurs nécessaires selon le moteur confirment leur disponibilité individuellement et peuvent la retirer avant la reprise. Une nouvelle interruption invalide la confirmation du joueur concerné. La TV affiche le nombre de joueurs prêts. La reprise requiert l’écran, un hôte disponible et la continuation permise par le moteur. Le compte à rebours de 3 s reste proposé et doit être annulé si une condition cesse d’être satisfaite. Une absence prolongée permet à l’hôte d’attendre, d’envisager un retrait ou de terminer la partie. Le moteur arbitre les conséquences du départ et distingue victoire, résolution particulière et interruption. La durée d’absence seule ne déclenche aucune exclusion automatique.
- **Inactivité.** Une commande humaine valide ou « Maintenir le salon ouvert » réinitialise le délai dans les états éligibles. Polling, heartbeat, resynchronisation et commandes invalides ne comptent pas. Afficher l’avertissement à 10 min, fermer à 15 min. Les phases sans interaction attendue et les pauses avec des joueurs connectés sont exemptées. Lorsque tous les appareils sont déconnectés, fermer le salon après 15 min. La fermeture invalide code, QR, invitations et capacités, termine les sessions temporaires et libère la réservation en préservant la durée restante du pass.
- **Admis, en attente, reconnecté.** Le code numérique est une chaîne de six chiffres, générée par un CSPRNG et réservée atomiquement parmi les actifs. Le PIN est une chaîne distincte de quatre chiffres. Les liens utilisent un identifiant aléatoire indépendant du code. Normalisation proposée des pseudos : Unicode et espaces avant comparaison insensible à la casse. Pour un joueur donné, une nouvelle connexion valide peut récupérer le contrôle en invalidant la génération précédente. Cette règle ne permet pas de reconnaître de manière universelle plusieurs identités anonymes appartenant à la même personne.

## 8. Jeux et points d’intégration

### Quiz Sabotage

Le quiz montre les questions sur la TV et reçoit les choix par ID stable depuis les téléphones. Le serveur ferme la fenêtre de réponse, calcule les scores et projette le classement. Les options peuvent être perturbées selon des effets configurables. Leur ID et leur accessibilité restent stables. Aucun effet ne supprime la bonne réponse ou toutes les possibilités d’interaction. Le secret de correction reste côté serveur jusqu’à la révélation prévue.

Après chaque groupe de trois questions s’il en reste, attendre la fin du décompte de la correction, tirer un seul mini-jeu côté serveur, animer la roue sur la TV, puis afficher un compte à rebours de trois secondes sur la TV et les téléphones. Le serveur fixe une unique heure de départ des micro-épreuves individuelles simultanées. Pour la recette, le téléphone transmet son résultat au serveur. Cette déclaration est réservée au laboratoire et devra être remplacée par une validation serveur des mini-jeux. En cas de pause pendant l’épreuve, le même défi redémarre avec la même configuration pour tous. Sur le téléphone, le résultat reste à l’écran à la fin de l’épreuve. La séquence suivante commence au dernier résultat ou à 18 secondes. Une victoire ouvre la sphère, avec trois secondes de freinage et 1,5 seconde de lecture après le dernier freinage. Le joueur touche la sphère pour lancer le ralentissement. Au bout de trois secondes, le serveur tire automatiquement pour les gagnants restants. Chacun reçoit un objet privé. En recette, le tirage remplace l’objet équipé. Le serveur gère résultat, boîte et choix de remplacement sous un même arbitrage. Inventaire vide : attribution. Inventaire plein : décision entre garder l’objet ou ouvrir la nouvelle boîte, sans révéler son contenu auparavant. Le remplacement valide est définitif. Un échec conserve l’objet éventuel. Le défaut en cas de silence ou de déconnexion pendant ce choix reste ouvert, avec conservation proposée.

Après la fin du mini-jeu, l’animateur commente les résultats sur la TV et peut chambrer les joueurs qui ont raté l’épreuve. Cet interlude laisse aux joueurs le temps d’ouvrir leur boîte et d’utiliser un objet depuis leur téléphone. Pour un objet offensif, le téléphone affiche les pseudos des cibles et un bouton « Lancer ». Sélectionner un joueur prépare le tir. Seul « Lancer » envoie la demande de réservation au serveur. Le serveur fixe l’échéance de cette fenêtre et traite les demandes dans l’ordre où elles entrent dans la file du salon. La première demande valide réserve le couple question suivante et cible et consomme l’objet dans la même transition. Le serveur diffuse immédiatement les identifiants des cibles déjà réservées aux téléphones concernés, sans publier l’objet utilisé ni l’identité de l’attaquant. Chaque téléphone grise la cible dès réception. Si une demande concurrente est refusée parce que la cible a déjà été réservée, l’objet reste disponible. L’interface indique que la cible est déjà prise et permet de choisir quelqu’un d’autre jusqu’à l’échéance. L’effet s’applique à l’ouverture de la prochaine question. La fenêtre d’utilisation se ferme avant que l’animateur lance la question. À ce moment-là seulement, les réponses deviennent disponibles et le chrono qui détermine le bonus de rapidité démarre pour tous. Cinq secondes constituent une première piste pour l’interlude. La recette doit vérifier le temps nécessaire pour lire les cibles, lancer l’objet et éventuellement changer de cible. Le barème de rapidité et la résolution des défenses restent à définir.

La recette du Perturbateur utilise `SOFA_SABOTAGE_TEST_ITEMS=1` avec `npm run start:lab`. Chaque joueur de la partie reçoit un objet de test au lancement. Après l’écran de récompense, l’interlude dure cinq secondes et le Perturbateur change la place de chaque réponse une fois par seconde sur le téléphone ciblé, jusqu’à sa réponse ou à l’échéance. L’ordre de départ des choix est tiré au sort par question pour chaque partie. L’option `SOFA_SABOTAGE_FAST_TEST=1` démarre directement à l’épreuve Mémoire circulaire en mode labo. Le score reste celui du quiz de recette. Le Bouclier protège uniquement son propriétaire et le 50/50 réduit les choix de son propriétaire. Voir le document du plateau pour la résolution des effets. Le bonus de rapidité reste à intégrer.

Chaque épreuve définit configuration, horloge, commandes, état et règle de succès/échec. Jauge, bonneteau, tape-taupe et logique peuvent partager le contrat de récompense sans partager leur simulation. La mémoire propose une seule séquence, 5–7 éléments à tester, symboles en plus des couleurs et validation serveur de la réponse selon l’échéance. La présence d’une séquence au client est inhérente au jeu et sa copie reste un risque d’automatisation.

Le shoot’em up est un mini-jeu original en Canvas 2D. Il dure 15 s, donne 3 PV, permet le déplacement horizontal tactile et le tir manuel via deux boutons symétriques. Suivre chaque pointerId par fonction et traiter capture, relâchement, pointercancel et perte de visibilité. Tester deux doigts simultanés et les zones tactiles au bord des écrans. Les tirs ennemis, dégâts et collisions font partie des règles de l’épreuve. Les réglages de cadence, trajectoires, PV ennemis, seuil de réussite, invulnérabilité et survie intégrale restent paramétrables selon la validation de gameplay. Proposition : simulation à pas fixe, graine et version émises par le serveur, rejeu serveur d’une liste d’entrées bornée avec contrôles de durée, de cadence, de cohérence et de réutilisation. Le rendu et les projectiles s’exécutent localement. Un rejeu cohérent limite les faux scores simples et ne prouve pas qu’un humain a joué. Déterminer le niveau de validation selon la valeur des récompenses et mesurer son coût CPU.

#### Thèmes et publics culturels

Une partie choisit une langue commune, un ou plusieurs thèmes et un profil de public. Les premiers thèmes envisagés sont **jeux vidéo**, **films et séries** et **chansons**. Le profil de public sert à sélectionner les références que les joueurs sont susceptibles de connaître. L’hôte le choisit explicitement. La langue du téléphone, le pays de connexion et la nationalité supposée des joueurs ne déterminent pas ce profil.

| Dimension | Exemple | Rôle dans la sélection |
|---|---|---|
| Thème | Films et séries | Détermine le sujet du quiz. |
| Langue du contenu | Français ou anglais | Détermine les versions complètes des questions et réponses utilisables pendant la partie. |
| Origine de la référence | France, États-Unis ou plusieurs pays | Permet de rechercher ou de composer un quiz ciblé, par exemple sur le cinéma américain. |
| Public culturel | International, France, États-Unis, ou plusieurs publics définis éditorialement | Indique quels publics peuvent raisonnablement reconnaître la référence. |
| Difficulté | Facile, intermédiaire ou difficile | Règle la difficulté de la question pour le public retenu, indépendamment de la portée de la référence. |

Une question en français sur un film américain grand public peut faire partie du catalogue international. Une question traduite en français sur une émission américaine très locale peut rester réservée aux joueurs qui choisissent le public « États-Unis ». À l’inverse, une question sur un film français connu à l’étranger peut viser un public international. *Les Trois Frères*, IAM ou Shérifa Luna illustrent des références dont le classement dépend de la question et de la connaissance attendue. Ces exemples ne fixent pas le classement définitif des œuvres ou artistes.

**Modèle de données proposé.** La question possède un identifiant stable. Sa version publiée porte ses thèmes, l’origine éventuelle de la référence, sa portée internationale ou ses publics culturels ciblés, et son niveau de difficulté. Un profil de public est une entrée du catalogue éditorial et peut couvrir plusieurs pays ou une communauté culturelle. Les traductions restent liées à cette version. Si l’adaptation modifie les connaissances requises ou le sens de la question, publier une variante éditoriale avec sa propre portée et sa propre difficulté. Un contenu sans public confirmé reste en brouillon. Une classification s’applique à la question précise, y compris à ses choix de réponse.

**Sélection côté serveur.** Proposer « International » par défaut. Un profil culturel inclut les questions internationales et celles destinées au public choisi. Un profil strictement local peut être ajouté si les joueurs souhaitent une soirée thématique. Une fois la langue, le thème et le public appliqués, le serveur tire des questions admissibles et fige leurs versions pour la partie. Avant le lancement, si le nombre de questions disponibles est insuffisant, l’hôte peut réduire la longueur ou élargir explicitement ses filtres. En cas de public mixte, garder la sélection internationale ou demander à l’hôte de choisir un public partagé.

**Recette.** Vérifier qu’un quiz francophone international accepte une question sur un film américain de portée internationale et écarte une émission américaine de niche, même traduite. Vérifier qu’un profil France peut ajouter des références françaises locales, qu’un thème filtre indépendamment du public, et qu’un manque de questions ne déclenche aucun élargissement automatique. Tester qu’un changement de langue d’interface ne modifie pas les questions de la partie.

### Murder Party

Définir un scénario publié avec vérité narrative, personnages, lieux, vues fixes, zones interactives, objets, indices, graphes de prérequis, variantes et chemins alternatifs. La plupart des scènes peuvent utiliser des images et zones DOM interactives. Séparer contenu narratif stable, placements autorisés et état instancié. L’aléatoire peut déplacer certains objets et mécanismes cohérents, selon I. Générer côté serveur avec graine, valider l’accessibilité des indices essentiels par au moins un chemin indépendant d’un objet détenu et vérifier l’absence de cycles bloquants. Vérifier également l’effet des sabotages autorisés et l’existence d’une issue jouable. Si génération invalide, réessayer dans une limite puis utiliser une configuration prévalidée.

Le premier paramétrage décrit 4–8 joueurs, 6 pièces dans le manoir, 4 tours et durées initiales 90/80/70/60/60 s de 4 à 8 joueurs. Chaque partie commence par une introduction, assigne les rôles et alterne investigation et réunion avant le débat final. Aucun joueur n’est éliminé pendant la partie. Les paramètres restent ajustables après essais. Le serveur décide de la fin des déplacements et des actions temporisées, indépendamment de la durée réelle du rendu. La TV reçoit les effectifs par pièce et les informations révélées par les règles. Le smartphone reçoit les personnages de sa pièce, son inventaire et son carnet. Une zone d’inspection possède un verrou court avec propriétaire et expiration, libéré à la sortie, à la déconnexion ou en fin de phase. La collecte vérifie la position, le verrou applicable et la capacité, puis change atomiquement le propriétaire de l’objet.

Rôle privé montré après avertissement de 5 s, visible 3 s, puis consultable par appui maintenu. Remasquer immédiatement lors du relâchement, d’une annulation tactile, d’un changement d’écran ou de visibilité. Éviter les variations publiques et les indices involontaires via notifications ou vibration. Le joueur peut toujours photographier volontairement son écran : la protection couvre la distribution et l’affichage par l’application.

L’inventaire ordinaire comporte initialement 3 objets. Donner et échanger entre joueurs pendant les réunions, avec contrepartie obligatoire pour l’échange sous contrainte. Les échanges sources retiennent deux fouilles approuvées par réunion, avec divulgation de l’inventaire ordinaire et conservation de sa propriété. Le carnet et l’inventaire spécial restent privés. Une tentative d’échange contraint par réunion, après refus et vote favorable, déplace les deux objets en une seule mutation. Revalider propriétaires, phase et capacité au dénouement. Le périmètre exact du vote, la durée de visibilité de la fouille et les règles d’égalité nécessitent confrontation avec la fin du cahier.

Le meurtrier dispose initialement de 3 objets compromettants, 2 sabotages et au plus une action spéciale par tour. Déclenchement seul dans la pièce et durée initiale de 3 s, sans annulation par l’arrivée d’un joueur. Si un détective arrive effectivement pendant la fenêtre, il reçoit une notification personnelle de comportement suspect. Le serveur matérialise les bornes temporelles. Si le meurtrier quitte définitivement, les échanges privilégient la fin de partie et cette sortie doit éviter de révéler le rôle prématurément. Le final collecte des résolutions individuelles sur le suspect, l’objet et le mobile, puis un vote collectif. Les échanges retiennent un second vote en cas d’égalité et l’absence d’arrestation si elle persiste. Les critères de meilleur détective et de départ en cours de vote restent à valider.

## 9. Modèle de menaces et sécurité

Actifs sensibles : comptes, sessions, droits, état d’une partie, secrets de jeu, opérations administratives et paiement. Frontières : navigateur et TV vers serveur public, administration vers fonctions privilégiées, prestataire vers webhook, serveur vers PostgreSQL. Un joueur légitime peut modifier son client et émettre des intentions arbitraires. Le rôle d’hôte donne des permissions de salon. Les opérations commerciales et administratives ont leurs propres autorisations.

| Menace | Contrôles de conception | Vérification |
|---|---|---|
| Usurpation de compte ou de session | HTTPS/WSS, cookies Secure, HttpOnly et SameSite adaptés, sessions opaques aléatoires, rotation, invalidation et limites sur connexions/récupérations. Pour le mot de passe, bibliothèque éprouvée avec Argon2id si compatible, jetons de réinitialisation uniques et courts. Protection renforcée des admins avec second facteur. | Déconnexion, réinitialisation, révocation, chevauchement de connexions et permissions lors de chaque commande. |
| Entrées non autorisées dans les salons | PIN/approbation, quotas serveur après trois erreurs, fenêtre 30 s, combinaison de clés session/appareil provisoire, cible et réseau pour limiter les abus en ménageant les IP partagées. IP à considérer seulement derrière un proxy de confiance. Invités bloqués ne polluent pas les files d’approbation. | Rafraîchissement, NAT, tentatives réparties, verrouillage et révocation d’invitations. |
| XSS, CSRF, requêtes de sites tiers et injection | Échappement des pseudos et contenu riche assaini, CSP adaptée à l’origine et à Cast, validation stricte Zod et requêtes paramétrées. Sur HTTP, Origin et CSRF pour opérations concernées. Vérifier Origin côté serveur à l’ouverture Socket.IO, y compris WebSocket, et maintenir une liste d’origines autorisées. Borner tailles et fréquence. | Tests défensifs sur audiences et origines, modèles de rendu, permissions et paramètres. |
| Divulgation ou manipulation en jeu | Règles, temps, tirages et scores côté serveur. Projections positives par audience, contrôle par commande, événements idempotents, limitation des métadonnées et redaction. Pas de secrets dans les bundles, URL, alertes ou outils d’observabilité. | Capturer les réponses et vérifier les champs autorisés, incluant la TV, la reprise et les erreurs. Tester concurrence, rejeu et commandes de phase périmée. |
| Faux paiement ou double octroi | Checkout hébergé. Corps brut et vérification de signature du webhook, cohérence commande/montant/devise, paiement effectivement confirmé, transactions et unicités. Aucun stockage direct de données bancaires. | Événements dupliqués, hors ordre, signature invalide, paiement asynchrone, remboursement et incidents. [Webhooks Stripe](https://docs.stripe.com/webhooks) |
| Abus administratifs ou fuite opérationnelle | Rôles minimaux, audit des attributions et révocations, secrets serveur séparés selon environnement, droits SQL réduits, sauvegardes chiffrées, accès production limité. Masquer tokens, PIN, secrets et infos privées dans Pino. | Accès admin avec compte normal, entrées d’audit, redaction et exercice de restauration. |

Séparer bases, domaines et clés de développement, test et production. Collecter le minimum pour les invités. Définir les finalités, durées de rétention, processus d’accès/suppression et exigences de facturation avant mise en vente. Documenter les responsabilités des sous-traitants, l’emplacement des données et la politique de cookies. La comptabilité et la suppression du profil peuvent suivre des obligations différentes à vérifier selon le modèle commercial et les pays de lancement. [Principes de protection des données de la CNIL](https://www.cnil.fr/fr/les-principes-cles-du-rgpd).

## 10. Compatibilité TV et smartphone

La compatibilité documentée décrit la plateforme ou le protocole. La compatibilité Sofa So Fun requiert un essai du modèle, de son firmware et de son mode d’accès. Aucun appareil de ce tableau n’a été testé pendant la phase 0.

| Équipement ou chemin | Capacité documentée ou attendue | Qualification matérielle et alternative |
|---|---|---|
| Navigateur Smart TV Samsung Tizen | Samsung publie les moteurs et fonctionnalités par millésime. Le moteur, le navigateur livré et l’application TV sont des surfaces distinctes. | Tester une TV récente et une des générations cibles plus anciennes : ouverture d’URL, HTTPS, JavaScript, Socket.IO, QR, focus, plein écran et veille. [Samsung Developer](https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html) |
| Navigateur Smart TV LG webOS | LG décrit plusieurs moteurs selon la version webOS. | Tester l’ouverture réelle dans le navigateur, la mémoire et le rendu. Tester une compilation TV adaptée avant de fixer une génération minimale. [LG webOS Developer](https://webostv.developer.lge.com/develop/specifications/web-api-and-web-engine) |
| Android TV / Google TV | Google documente des émetteurs et récepteurs Cast web et Android TV. L’accès direct dépend du navigateur présent. | Prioriser Custom Web Receiver sur appareil compatible. Examiner navigateur utilisable à la télécommande, puis application réceptrice installable seulement si la couverture le justifie. [Google Cast](https://developers.google.com/cast/docs/overview) |
| Freebox Pop et Galaxy S23 Ultra | Free documente le Cast de médias pour des appareils compatibles, dont le Player TV Free 4K. Cela confirme une piste de recette, tandis que le récepteur interactif tiers reste à qualifier. | Première paire matérielle prévue. Relever modèle et firmware, découvrir le récepteur, enregistrer l’app de test, vérifier lancement, reprise, changement de source et expiration de l’appairage. Tester ensuite Player Pop et versions de Player réellement disponibles. [Assistance Free](https://assistance.free.fr/articles/1874) · [Inscription Cast](https://developers.google.com/cast/docs/registration) |
| Autres box Orange, Bouygues, SFR et Free | Compatibilité dépendante du modèle, du firmware, du navigateur et de la capacité réceptrice effective. | Relever le modèle exact, vérifier sa fiche officielle puis essayer le récepteur interactif. Classer chaque appareil par mode validé et mode de secours. |
| Google Cast depuis Android ou ordinateur | Web Sender est documenté pour les navigateurs Cast compatibles, avec HTTPS. Le Custom Web Receiver est approprié à un écran interactif. | L’émetteur lance le récepteur. Ce dernier télécharge la vue TV, s’appaire et établit sa propre connexion. Le téléphone reste hôte et contrôleur. Vérifier la découverte et les contraintes de réseau local pour la diffusion. [Web Sender](https://developers.google.com/cast/docs/web_sender) · [Web Receiver](https://developers.google.com/cast/docs/web_receiver) |
| iPhone / iPad | Safari sert le parcours joueur. La documentation Google propose un SDK émetteur iOS natif et indique que Chrome iOS ne prend pas en charge le Web Sender. | Aucun engagement de lancement Cast depuis Safari iOS. Utiliser l’association directe sur TV ou un émetteur compatible pour lancer l’écran. Étudier une application émettrice iOS si la recette le justifie. [Émetteurs Cast](https://developers.google.com/cast/docs/overview) |
| AirPlay, Miracast, Smart View, HDMI et console | Pistes pour afficher une vue publique. La duplication d’écran est liée à l’appareil source et peut interrompre ou exposer son index de navigation. | Essayer un appareil dédié à la vue publique, jamais le téléphone montrant les secrets. HDMI ordinateur et sortie vidéo mobile compatible en secours. Appairage direct dans un navigateur de console uniquement après essai. |
| Safari iOS / Chrome Android, téléphones et tablettes | Navigateurs de référence. Page Visibility, événements de transport et Screen Wake Lock sont des signaux avec disponibilité variable. | Tester multitouch, pointercancel, veille, appels, arrière-plan, rotation, reprise réseau, son après geste utilisateur, tailles et contraste. Wake Lock demandé en contexte compatible et renouvelé au retour visible. Une pause manuelle couvre les interruptions non détectées. [Screen Wake Lock](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API) |

Priorité de validation : accès direct HTTPS et association d’un écran sans PC, puis récepteur Google Cast, puis secours indépendant. Une TV sans fonction utilisable peut afficher un appareil de secours déjà possédé. Séparer la découverte locale de l’écran du trafic de partie via Internet. Les invités sur réseau mobile doivent rejoindre et continuer indépendamment de la découverte Cast de l’hôte. Mesurer l’instant de disparition détectée, le délai de pause, la reprise et la lisibilité à distance. Le menu TV audio doit tolérer la lecture automatique bloquée, avec indications visuelles équivalentes. Tester son et vidéo selon l’appareil.

Après validation de l’architecture, prévoir trois essais techniques ciblés : affichage TV léger et test des fonctionnalités, récepteur Cast public appairé, puis smartphone en arrière-plan avec récupération de session et essai de deux gestes simultanés. Partir d’un contenu de démonstration neutre. Un essai réussit si l’écran reste public, les joueurs conservent leur état, la commande hôte reste mobile et la solution de secours fonctionne lorsque le mode principal échoue. Un profil de compilation TV peut baisser la cible ou ajouter les polyfills requis, selon les résultats. Le support de modules JavaScript, des APIs ou des codecs doit être testé séparément. [Cibles de compilation Vite](https://vite.dev/guide/build).

## 11. Internationalisation et référencement

**Cadrage SEO.** Quiz Sabotage est commercialisé en premier. Murder Party est annoncé dès le lancement et ouvre à la commercialisation sur la même URL. Chaque jeu public dispose d’une route localisée au sein du salon. Le défilement garde le chemin courant. L’activation de l’objet navigue côté client et un accès direct cadre immédiatement l’objet. La flèche de retour mène au meuble TV, quel que soit le point d’entrée.

**Rendu proposé.** Conserver React et Vite et prérendre les routes publiques au build. React Router Framework Mode génère le HTML public au build. Le salon constitue le layout commun et les cartes du présentateur ou le dossier fournissent le HTML public. Le registre produit aussi navigation, métadonnées, canonical, hreflang, sitemap et statuts éditoriaux. Le frontal distingue les réponses publiques exactes, le repli des routes opérationnelles connues et les vraies réponses 404. La spécification, les mots-clés par marché et la recette figurent dans le [Cahier des charges SEO et navigation immersive](./Cahier%20des%20charges%20SEO%20et%20navigation%20immersive.md).


- **Traductions UI.** FR et EN, espaces de noms plateforme, compte, erreurs, notifications et jeu. Composants utilisent des clés et formats Intl. Le serveur émet des codes et paramètres. Les traductions s’appliquent après autorisation de la projection. Une préférence utilisateur s’applique aux menus, une langue de référence au salon et à la TV.
- **Contenus.** Les questions, réponses, scénarios, textes commerciaux et supports ont un cycle éditorial versionné. Localiser sens, longueur, références culturelles et lisibilité. Une partie fixe une langue commune pour les contenus qui influent sur les règles. La traduction de l’interface peut rester personnelle. Si un contenu manque dans la langue commune, utiliser une version complète explicitement acceptée par l’hôte ou un autre contenu. Éviter les mélanges imprévus entre indices ou réponses. Les médias et les descriptions accessibles suivent les versions de contenu.
- **Pages publiques.** Le domaine canonique est sofasofun.com, avec /fr/ et /en/. Proposition de redirection permanente de sofasofun.fr vers la page française correspondante, selon une table de routes. HTML statique lisible sans JS, titres et descriptions propres, canonical en propre, très peu de JS pour le public, liens FR/EN réciproques via hreflang, x-default éventuel pour la racine, sitemap des URL canoniques et robots.txt cohérent. Ajouter des données structurées pertinentes pour le contenu réel. Le build et les tests vérifient les URL localisées, les liens, les statuts 404 et l’absence de duplications. [Variantes localisées Google](https://developers.google.com/search/docs/specialty/international/localized-versions).
- **Périmètre privé.** Routes de salon, jeu, compte, invitations et administration exclues du sitemap. Authentification et autorisation sur les données, puis noindex dans le HTML ou X-Robots-Tag pour les pages techniques publiquement visibles. Une entrée robots.txt ne remplace ni l’autorisation ni la directive d’indexation. HTTPS, réponses privées sans cache partagé et politique de referrer des liens d’invitation. [Directive noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

### Extension à de nouvelles langues

- **Registre des locales.** Déclarer les langues dans un registre commun au format BCP 47, avec libellé natif, sens de lecture et disponibilité par surface et par jeu. Le français et l’anglais sont les premières langues de référence. Ajouter une langue revient à déclarer sa locale et à publier ses traductions et contenus. Les règles du jeu, le protocole et les identifiants de question et de réponse restent indépendants de la langue.
- **Choix de la langue.** L’URL fixe la langue des pages publiques. Pour les autres vues, mémoriser le choix explicite sur le compte ou sur l’appareil pour un invité, puis utiliser les préférences du navigateur au premier accès. La TV utilise par défaut la langue de la partie. Un joueur peut changer la langue de ses menus sans changer les questions, indices ou réponses enregistrées de la partie.
- **Publication et repli.** Suivre les traductions par locale et version, avec états brouillon, relu et publié. Couvrir les menus, les jeux, les messages d’erreur et d’accessibilité, l’aide, l’administration et les e-mails transactionnels. Formater nombres, dates et pluriels selon la locale. La langue de repli dépanne l’interface. Une partie fixe un contenu de jeu complet dans une seule langue et une version donnée. Seules les variantes publiques publiées figurent dans les liens hreflang et le sitemap.
- **Recette.** Après validation de la phase 0, ajouter une troisième locale de test sans toucher aux règles métier. Vérifier un salon en français avec un téléphone en anglais, le changement de langue en cours de partie, les textes longs, le sens de lecture de droite à gauche et le comportement lorsqu’une traduction manque.

## 12. Hébergement prévisionnel et performance

**Schéma proposé.** Héberger le public statique et les ressources au frontal HTTPS, et le backend Node dans une région proche des joueurs, avec PostgreSQL dans la même région sur réseau privé. Conserver les domaines et le DNS chez OVH. Souscrire séparément le calcul, la base, les sauvegardes, l’observabilité et la messagerie transactionnelle si nécessaire. Pour l’e-mail, configurer SPF, DKIM et DMARC. Provisionner TLS sur les deux domaines, y compris pour la redirection .fr. Aucun choix fournisseur n’est arrêté.

| Option | Support et vérifications | Coût et exploitation |
|---|---|---|
| PaaS Node persistant avec PostgreSQL géré, exemple Render payant | Render documente WebSockets. Faire un essai HTTPS/WSS, polling, latence, reconnection et déploiement avec plusieurs joueurs. Vérifier délais du proxy, contraintes de remise en service et sauvegardes de l’offre choisie. | Calcul, base, trafic, sauvegardes et journaux selon l’offre. Charge d’exploitation modérée. [Render WebSockets](https://render.com/docs/websocket) |
| VPS avec reverse proxy, chez OVHcloud ou ailleurs | Une VM permet d’installer Node et un proxy compatible Upgrade et HTTP long-polling. Qualifier les réglages effectifs du proxy et la procédure de redémarrage. PostgreSQL géré proposé si le budget le permet. | Location, stockage, sauvegardes, correctifs OS et astreinte portent le coût total. Comparer à un PaaS selon le temps disponible. [VPS OVHcloud](https://www.ovhcloud.com/fr/vps/) |
| Instance gratuite | Render documente notamment la veille de son offre gratuite après inactivité et le démarrage à froid au prochain accès. La présence d’une connexion sans trafic ne doit pas servir de garantie de continuité. | Adaptée à une démonstration avec perte acceptable. Revalider quota, veille, durée de la base, sortie réseau et limites avant usage. [Render Free](https://render.com/docs/free) |

Prévoir des sondes de vie et disponibilité, un retour d’erreur compréhensible en cas de panne, sauvegardes automatisées avec restauration répétée, journaux corrélés et alertes de latence et de taux d’erreur. Le backend cesse d’accepter les nouveaux salons avant arrêt planifié et traite les parties existantes selon le niveau de persistance défini. Mesurer les temps de connexion et de resynchronisation depuis Wi-Fi et mobile. Définir les objectifs de rétablissement et de perte de données avant paiement réel.

Priorité performance : routes chargées à la demande, assets versionnés et cache long pour le public, tailles de messages et de files bornées, nettoyage des écouteurs, timers, boucles Canvas et salons. Mesurer le CPU, la mémoire par salon, le retard de boucle événementielle, l’intervalle entre commande et accusé, le débit sortant, les connexions reconnectées et le coût par session. Fixer la capacité après essais de charge représentatifs. CDN ou stockage objet lorsque le poids des médias ou les besoins de distribution le justifient. Plusieurs instances si une seule ne tient pas les objectifs mesurés ou si la disponibilité l’impose. Une architecture multi-instance doit régler l’affinité de transport lorsque nécessaire, le routage des commandes, le propriétaire unique de chaque salon, le transfert avec génération de propriété, la reprise et les réservations durables. Un adaptateur de diffusion Socket.IO ne partage pas l’état métier par lui-même. Éviter microservices et Kubernetes au démarrage. [Socket.IO sur plusieurs nœuds](https://socket.io/docs/v4/using-multiple-nodes/).

## 13. Stratégie de tests

Les outils et contrôles de la phase 0, leurs périmètres, les vérifications locales et les critères avant commercialisation figurent dans la [stratégie de sécurité et assurance qualité](./docs/Strategie%20de%20securite%20et%20assurance%20qualite.md).

| Niveau | Cas et critères |
|---|---|
| Vitest | Horloge injectée, machines à états, permissions et scores. Tests des bornes d’échéance, 3/10/15 min, égalités et droits expirés. Inventaire de quiz, boîte cachée, attaque unique, échanges atomiques, conflits d’inspection et invariants de génération de scénarios. Vérifier un seul propriétaire par objet à chaque étape. |
| Intégration HTTP/Socket.IO/PostgreSQL | Base isolée et migrations depuis état vide et version précédente. Comptes et droits gratuits, webhook signé et doublons, réservation concurrente, déconnexions, resynchronisation et changement d’hôte. Capturer les réponses par audience et les comparer à leurs schémas positifs. Essayer pertes de réponse, connexions concurrentes et deux requêtes sur le dernier emplacement. |
| Playwright | Contextes indépendants pour TV, hôte, deux ou plusieurs joueurs et admin selon scénario. Parcours par code, QR et lien, PIN/approbation, refus, actualisation, changement de réseau simulé, reprise, transfert, renouvellement du salon, changement de jeu. Valider que les secrets sont absents des réponses et de la TV, y compris lors de la reconnexion. Vérifier HTML statique SEO et bascule FR/EN. |
| Matériel réel | Freebox Pop et Galaxy S23 Ultra en premier, puis TV Tizen et webOS représentatives et iPhone Safari. Lancer Cast, associer, suspendre, redémarrer, changer de source, débrancher et reprendre. Tester appareil mobile hors Wi-Fi, accessibilité et double geste. Enregistrer modèle, firmware, navigateur, mode, résultat et alternative. |
| Charge et exploitation | Salons actifs et inactifs, réponses simultanées, mini-jeux, interruption/reprise de masse, sorties longues et restauration. Mesurer p50/p95 du temps de réponse et mémoire, pertes et erreurs. Exécuter un déploiement et une restauration en préproduction avant publication payante. |

## 14. Décisions, risques et contradictions

| Priorité | Sujet et statut | Résolution proposée / preuve attendue |
|---|---|---|
| Chantier Murder Party | La fin du cahier gameplay M à partir du §14.3 reste à vérifier. | Réconcilier les règles lors de la reprise du jeu. |
| Prioritaire | Le prototype E fait de la TV l’hôte, utilise le LAN, un code hexadécimal et une session liée au socket. M et T exigent des rôles et un cycle distincts, le code numérique et la reprise. | Référence d’architecture : smartphone hôte, Internet HTTPS, code numérique, TV en lecture seule et identité stable. Sélectionner la réutilisation ponctuelle du prototype après approbation. |
| Prioritaire | Inactivité et exceptions définies dans T §13. | Tester fin de partie inactive, phase orale, pause avec joueurs présents et fermeture après 15 min de déconnexion complète. |
| Prioritaire | Reprise collective requise par T §11, compte à rebours de 3 s proposé. | Valider le compte à rebours et les délais de détection. Tester retraits de confirmation, interruptions simultanées et transfert concurrent. |
| Prioritaire | T §14 fixe l’activation à la création du premier salon, la durée de référence de 24 h et la continuité après changement d’hôte. | Valider les futures offres, les tarifs et les règles de remboursement. Les 10 € sont indicatifs. Tester le refus de deux salons simultanés et les tentatives de prolongation abusive. |
| Prioritaire | Compatibilité Freebox Pop et Cast tiers, lancement depuis iOS et couverture des TV anciennes inconnus en pratique. | Recette matérielle, profil de compilation TV si nécessaire, accès navigateur ou sortie HDMI comme secours. Les modèles et versions supportés sont annoncés après les essais. |
| Prioritaire | Continuité après redémarrage et coûts de sauvegarde ou d’exploitation d’une partie longue. | Accepter la perte d’état pour l’essai mémoire. Définir une exigence de restauration pour la bêta avant de promettre une partie payante sans interruption. |
| Par jeu | Maquette M2 avec identité sur la carte versus effectifs anonymes dans M §6.3. Anciens échanges sur confiscation et règles ajustées ensuite. | Appliquer les effectifs agrégés à la TV, préserver l’inventaire lors de la fouille, réserver le transfert d’objets aux mécanismes prévus. Vérifier les derniers chapitres. |
| Par jeu | Paramètres du shoot’em up, priorité d’attaque/défense, fenêtre de réponse, difficulté mémoire, seuils et égalités de vote. | Porter les paramètres dans des configurations versionnées. Qualifier équilibrage, accessibilité et cas limites avant implémentation définitive. |
| Par jeu | Le scénario peut être rendu incohérent par le hasard, un objet gardé, un sabotage ou le départ d’un rôle indispensable. | Valider le graphe et les variantes, prévoir un scénario de repli, tester les axes de concurrence et faire valider les règles de départ et de score. |

Décisions d’architecture proposées à consigner après validation : monolithe single-instance et un écrivain par salon, projections publiques et privées explicites, identité invitée indépendante, droits distincts du paiement et de l’hôte, public statique et interfaces de jeu Vite, écran TV associé par capacité de lecture seule. La section de traçabilité et les tests justifient chacune de ces décisions.

## 15. Feuille de route

| Jalon | Travaux et conditions |
|---|---|
| Clôture de la phase 0 | Socle et recette Cast A/B validés sur le Player Pop depuis le Galaxy S23 Ultra. |
| Moteur multijoueur | Qualifier avec un jeu neutre l’appairage en lecture seule, l’hôte sur téléphone, l’admission par code et QR, les projections par audience, la pause, la reprise et le transfert. |
| Quiz Sabotage | Développer en premier, après accord, les contenus localisés, les règles et la première boucle de jeu. Maintenir Murder Party au catalogue avec le statut prochainement disponible. |
| Intégration des ressources Blender | Reprendre la validation de GSAP et ScrollTrigger avec un rendu représentatif, un parcours clavier, le mouvement réduit et les budgets de performance sur mobile et TV. |
| Comptes utilisateurs | Reprendre la validation de Better Auth avec PostgreSQL, cookies HTTPS, invalidation de session et configuration des origines. Intégrer les droits avant Checkout. |
| Préparation du déploiement | Configurer le domaine HTTPS définitif et sa valeur VITE_PUBLIC_ORIGIN. Valider HTTPS/WSS, canonicals, alternates, sitemap et indexation. Qualifier les conditions de diffusion du récepteur personnalisé s’il est retenu. |
| Murder Party | Reprendre la conception du gameplay dans un chantier ultérieur et compléter son cahier des charges à ce moment. |

## 16. Clôture de la phase 0

Le socle et la recette Cast A/B sur le matériel cible sont validés. La projection temps réel du jeu et les validations de GSAP, de Better Auth et du domaine HTTPS relèvent des jalons indiqués dans la feuille de route.
