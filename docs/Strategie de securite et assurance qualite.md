# Sofa So Fun — Stratégie de sécurité et assurance qualité

**12 décembre 2026 · Phase 0**

Le dépôt contient un prototype React, Vite et TypeScript, un serveur Node.js/Express et Socket.IO, un PostgreSQL facultatif dans Compose et des tests Vitest et Playwright. La cible documentée envisage Fastify. Le premier scénario Playwright fait démarrer automatiquement le frontend et le backend et joue une manche en mémoire. Les contrôles de cette phase couvrent le prototype et préparent le socle technique décrit dans l’architecture et le cahier technique.

## Inventaire et validation

| Outil | Version et statut | Périmètre et configuration | Contrôles et suite |
|---|---|---|---|
| Cloudflare Security Audit Skill | Déjà présent. Copie locale sans numéro de version déclaré. | Global, sous ~/.codex/skills/security-audit. Node.js 24.19.0 et Git 2.46.0 satisfont les prérequis publiés. Aucun changement de skill. | Présent dans un contexte Codex frais. Syntaxe des deux validateurs locaux vérifiée sans exécuter leurs workflows. Audit complet hors de cette recette. Aucun redémarrage de l’application nécessaire pour la découverte ici. |
| Agent Browser | 0.45.0 · installé et testé avec succès | Global npm utilisateur, paquet épinglé, scripts de cycle de vie désactivés à l’installation. Réutilise le Chromium de Playwright en lui donnant son chemin. | Sur serveur local isolé : ouverture, inventaire DOM, saisie, clic, assertion sur la réponse, navigation, viewport 390 × 844, capture et inspection des erreurs JS. |
| Gitleaks CLI | 8.30.1 · installé et testé avec succès | Binaire Windows x64 officiel SHA-256 vérifié, répertoire utilisateur et PATH. Binaire Linux x64 épinglé et vérifié dans la CI. | Fichiers suivis au dernier commit et deux commits disponibles analysés : 0 fuite détectée. Fixture fictive : jeton GitHub, jeton Stripe et URI de base détectés. |
| Dependabot | Service GitHub · configuré localement, état distant à confirmer | npm, GitHub Actions et Compose à la racine. Planification hebdomadaire, limites 3/2/1 pour les mises à jour ordinaires. | YAML chargé localement. Aucun workflow distant visible avant ce changement. Les points d’accès GitHub aux réglages de sécurité ont répondu 401. Activation à vérifier par un administrateur. |
| GitHub Actions | checkout 7.0.1 et setup-node 7.2.0, SHAs complets · configuré localement | Deux jobs Ubuntu 24.04, droits contents: read. Gitleaks, compilation et tests existants. | Workflow validé par actionlint 1.7.12. Exécution sur GitHub en attente de publication manuelle de la configuration. |
| TypeScript et Vite | 7.0.2 / 8.4.2 · déjà présents et testés | Scripts du projet et lockfile. | npm ci en copie temporaire, puis npm run build. TypeScript et compilation réussis. npm 12 a signalé un script post-install d’esbuild bloqué, sans empêcher les contrôles. |
| Vitest | 5.1.2 · déjà présent et testé | npm test. | 2 tests réussis. |
| Playwright | 1.66.0 · déjà présent et testé | npm run test:e2e. Chromium existant réutilisé localement. Le workflow installe le seul navigateur utilisé, avec ses dépendances Linux. | 1 test multijoueur réussi après ajustement du délai global de 30 à 60 s. Le premier essai avait atteint la limite pendant l’attente de la fin de manche. Le test et ses assertions ont été conservés. |

## Audits Cloudflare

L’installation officielle pour Codex consiste à copier le dossier skills/security-audit du dépôt Cloudflare dans ~/.codex/skills, avec les liens résolus. Pour une future mise à jour, identifier une révision, examiner les fichiers et conserver la copie précédente jusqu’à validation. L’installation existante est déjà découverte par Codex. L’inventaire et les contrôles de syntaxe ne constituent pas une revue indépendante de tous les scripts de la copie installée. Les rapports d’audit exhaustifs peuvent faire appel à des sous-agents et consommer du temps ou du quota de modèles. Confirmer périmètre, autorisations, destination des rapports et budget avant d’en déclencher un. Garder les permissions courantes et des comptes de test. [Installation et prérequis Cloudflare](https://github.com/cloudflare/security-audit-skill#install)

Dans Codex, demander par exemple « Utilise $security-audit pour une revue défensive ciblée des sessions et des permissions des salons, à partir du dépôt local ». Pour un contrôle de disponibilité, ouvrir un nouveau chat et vérifier que security-audit figure dans les skills proposés. Cadence proposée : revue ciblée à chaque évolution sensible et revue de mise en service avant la bêta payante, puis après un incident ou un changement d’architecture. Produire des résultats expurgés des secrets et des données joueurs. Les audits manuels couvrent les invariants propres au jeu, au-delà de la détection statique de dépendances.

## Agent Browser et Playwright

Installation utilisateur reproductible :

~~~powershell
npm install --global agent-browser@0.45.0 --ignore-scripts
agent-browser --version
~~~

Réutiliser une installation Chrome/Chromium autorisée via AGENT_BROWSER_EXECUTABLE_PATH ou --executable-path. Si aucun navigateur compatible n’est disponible, la commande officielle agent-browser install télécharge celui prévu par l’outil. Pour une application locale déjà démarrée :

~~~powershell
agent-browser --session sofa-qa open http://localhost:5173/
agent-browser --session sofa-qa snapshot -i
agent-browser --session sofa-qa fill '#selector' 'Camille'
agent-browser --session sofa-qa click '@e1'
agent-browser --session sofa-qa set viewport 390 844
agent-browser --session sofa-qa screenshot "$env:TEMP\sofa-mobile.png"
agent-browser --session sofa-qa errors
agent-browser --session sofa-qa close
~~~

Les références comme @e1 proviennent du dernier snapshot. Utiliser des données fictives et une session isolée. Agent Browser sert à découvrir des défauts de cadrage, scroll, transitions, formulaires, responsive et erreurs JS. Transformer les régressions répétables en scénarios Playwright. La compatibilité TV, télécommande, son et Cast reste à vérifier sur matériel réel. La capture de recette a été enregistrée hors dépôt. [Installation officielle Agent Browser](https://agent-browser.dev/installation)

## Gitleaks, secrets et pré-commit

Le CLI est distribué sous licence MIT. Son exécution directe dans la CI couvre aussi un usage commercial ou un dépôt privé, sous réserve des conditions générales des runners GitHub. L’action gitleaks-action suit ses propres modalités et demande notamment une clé de licence pour les organisations. Le workflow utilise le CLI officiel téléchargé et contrôlé par SHA-256, avec un token en lecture et sans rapport de valeurs sensibles publié. [Gitleaks et licence](https://github.com/gitleaks/gitleaks/blob/v8.30.1/LICENSE) · [Conditions de l’action dédiée](https://github.com/gitleaks/gitleaks-action)

~~~powershell
gitleaks version
gitleaks git . --log-opts='--all' --config .gitleaks.toml --redact=100
gitleaks git . --staged --config .gitleaks.toml --redact=100
~~~

Pour contrôler le contenu des fichiers suivis au dernier commit, exporter git archive HEAD dans un répertoire temporaire, puis analyser cet export avec gitleaks dir et le même fichier de configuration. Le workflow vérifie en plus que les fichiers .env et .env.* ne sont pas suivis, sauf modèles .env.example, .env.sample ou .env.template. Les modèles restent soumis à la détection de secrets.

La règle locale étend les règles standard aux URI de connexion qui contiennent un mot de passe. L’exception porte uniquement sur l’identifiant PostgreSQL de démonstration déjà documenté dans README.md et lié à la boucle locale. Ces valeurs existent pour la démonstration locale et doivent être remplacées par une configuration protégée pour toute autre exposition. Aucun fichier .env suivi détecté lors du contrôle initial. Si une alerte est réelle, ne conserver que le chemin, la ligne, le type et le commit. Confirmer l’exposition et obtenir l’autorisation requise avant révocation ou réécriture de l’historique. Une analyse sans alerte peut manquer certains secrets.

Un contrôle avant commit sur les fichiers indexés est rapide et utile en complément de la CI. Il reste opt-in pour éviter de remplacer des hooks ou d’imposer une dépendance supplémentaire à tous les contributeurs. Le raccourci manuel est la commande --staged ci-dessus. L’installation d’un hook devra respecter les hooks existants et utiliser un binaire vérifié. [Pré-commit Gitleaks](https://github.com/gitleaks/gitleaks#pre-commit)

## Dependabot et CI

Le dépôt GitHub est public et appartient à un compte personnel au moment de la vérification. Pour confirmer les réglages distants, ouvrir **Settings → Security and quality → Advanced Security**, vérifier **Dependency graph**, **Dependabot alerts** et **Dependabot security updates**, puis activer uniquement les fonctionnalités souhaitées si elles sont désactivées. Consulter les alertes dans **Security → Dependabot**. Le fichier .github/dependabot.yml devra être présent sur la branche par défaut après publication manuelle. Les limites 3/2/1 sont pour les mises à jour de version, les PR de sécurité ont une limite séparée. [Configuration des alertes](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-dependabot-alerts) · [Mises à jour de version](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-version-updates) · [Mises à jour de sécurité](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-security-updates)

Avec npm Workspaces, conserver la surveillance à la racine tant que le lockfile reste commun. Ajouter d’autres chemins uniquement si des manifestes deviennent autonomes. Compose surveille l’image de développement. Les mises à jour majeures de Vite, React, Socket.IO, des actions ou de PostgreSQL exigent l’approbation explicite du mainteneur avant fusion. Évaluer la compatibilité des navigateurs TV et les migrations de données. Le workflow ne fusionne aucune PR.

CI proposée à chaque PR, à chaque push sur main et sur déclenchement manuel. npm run build enchaîne le contrôle TypeScript et Vite. Vitest et Playwright utilisent les scripts existants, sans accès à des secrets ni base distante. Le scénario actuel démarre Vite et Node et n’exige pas PostgreSQL. Introduire une base éphémère dans un futur job d’intégration quand les parcours persistent effectivement des données. Pour vérifier le workflow après publication, suivre **Actions → Qualité et sécurité** et vérifier les deux jobs. [Actions checkout](https://github.com/actions/checkout/releases/tag/v7.0.1) · [Actions setup-node](https://github.com/actions/setup-node/releases/tag/v7.2.0)

## Outils différés

| Outil | Quand et pourquoi | Prérequis, coûts et complémentarité |
|---|---|---|
| CodeQL | Après mise en place des modules HTTP et de persistance. Complète les revues manuelles par une analyse statique des chemins de données JavaScript/TypeScript. | Valider licence et éligibilité GitHub. Pour les dépôts privés, Code Security peut nécessiter un plan et un produit GitHub payants. Distinct du suivi de dépendances. [CodeQL privé](https://docs.github.com/en/code-security/reference/code-scanning/troubleshooting-code-scanning/cannot-enable-codeql-in-a-private-repository) |
| Helmet | Au moment de fixer les en-têtes HTTP. Examiner CSP, chargement des médias et compatibilité TV. | Express utilise Helmet, tandis que Fastify demande une intégration compatible ou un traitement au frontal. Pas de service payant par principe. Les en-têtes peuvent être redondants avec le proxy. [Helmet](https://github.com/helmetjs/helmet) |
| OWASP ZAP | Après création d’une préproduction autorisée, pour examiner le trafic HTTP et les en-têtes en mode passif. | Application de test, parcours et comptes fictifs, outil local open source ou image officielle. Coût d’exploitation éventuel. Complète les tests Playwright et la revue statique. [Baseline ZAP](https://www.zaproxy.org/docs/docker/baseline-scan/) |
| k6 | Après stabilisation du cycle des salons, pour mesurer connexions, reconnexions, débit et latence sur environnement isolé. | CLI open source et cibles autorisées. Éventuel coût cloud évitable en local. WebSocket natif disponible, mais Socket.IO nécessite de vérifier le protocole et le scénario. Complète le test fonctionnel. [WebSockets k6](https://grafana.com/docs/k6/latest/using-k6/protocols/websockets/) |

## Critères avant commercialisation

- **Identités et accès.** Tester authentification, sessions et déconnexion, permissions hôte et admin, isolation entre salons, droits de jeu et transferts atomiques du rôle d’hôte.
- **Temps réel et jeu.** Vérifier confidentialité des projections par joueur et par écran, origines Socket.IO, validation, limites de débit, idempotence, concurrence, reprise, arbitrage du score et protections contre la triche.
- **Entrées et paiements.** Vérifier paramètres SQL, protections XSS/CSRF, vérification des événements de paiement signés, répétitions autorisées, réservation et expiration du pass.
- **Exploitation.** Valider gestion et rotation des secrets, segmentation des environnements, surveillance, récupération et persistance, nettoyage après inactivité, capacité mesurée et comportement en surcharge. Utiliser des valeurs et comptes de test.
- **Feu vert.** Tous les contrôles du commit de livraison ont réussi, aucune fuite confirmée, les vulnérabilités critiques connues sont corrigées, les risques restants ont un responsable et une décision documentée. Vérifier la compatibilité des appareils cibles, le consentement, les journaux et la procédure d’incident.
