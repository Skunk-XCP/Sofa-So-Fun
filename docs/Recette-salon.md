# Recette du salon sur le réseau local

## Démarrer

Depuis la racine, avec Node 24, npm et Docker Desktop installés, exécuter `npm ci` après un nouveau clonage, puis `npm run recette`. Cette commande démarre PostgreSQL via Compose si DATABASE_URL est absente, compile les pages et lance Fastify en mode laboratoire. Laisser le terminal ouvert. Pour relancer après modification, arrêter cette commande avec Ctrl+C puis la relancer. Le redémarrage perd les salons actifs. Les résultats restent dans le volume Docker. Ne pas exposer ce serveur de développement à Internet.

Ouvrir http://localhost:3001/fr sur le PC ou le même chemin avec l’IPv4 du PC sur un téléphone connecté au même Wi-Fi. La route /api/status doit indiquer que la base répond. L’accueil, le choix du jeu, le dossier fermé et les commandes de salon peuvent se tester sans Google Cast.

1. Faire défiler vers le meuble puis orienter le regard avec les flèches. Le dossier de gauche annonce Murder Party. Revenir aux jeux et choisir le buzzer de droite.
2. Saisir un pseudo ou conserver celui par défaut. Jouer lance le raccord vers la TV puis la création du salon en mode approbation. Une session encore valide est restaurée en priorité. Modifier la confidentialité dans la salle d’attente si besoin.
3. Depuis un autre navigateur, utiliser Connexion puis Rejoindre un salon, ou ouvrir directement /jouer. Entrer le code à six chiffres. Accepter sur le téléphone. Pour simuler la TV, ouvrir sur le PC le lien TV unique généré dans le salon, puis lancer la partie.
4. Après le classement final, vérifier le retour collectif. La table match_results conserve l’identifiant de la partie, le jeu, la date de fin et les scores ordonnés. Aucune identité ni réponse privée. Sauvegarde asynchrone sans reprise de partie après un arrêt du serveur.

## Paramètres facultatifs

Placer les valeurs locales dans .env.recette à la racine, ignoré par Git. Les variables VITE_ sont publiques. Ne jamais y mettre une clé privée.

- VITE_PUBLIC_ORIGIN est l’origine publique sans chemin. La compilation produit alors canonical, hreflang, JSON-LD et sitemap. En local, elle peut rester absente. FAQ et aide TV sont référencées en français et anglais. Paiement, connexion, Murder Party et vues opérationnelles restent hors index. L’indexation effective attend le déploiement.
- VITE_CAST_RECEIVER_ID est l’identifiant public du récepteur personnalisé enregistré pour /tv?cast=1. Utiliser une origine HTTPS de recette protégée, accessible au téléphone et au récepteur. Sans configuration ou contexte sécurisé, Diffuser ouvre l’aide. Le récepteur n’accepte que les scènes publiques prévues et une progression bornée, puis le jeton à usage unique du salon. Tester le lanceur Android et la reprise sur la Pop en conditions réelles. Voir [la procédure matérielle](./Recette%20materielle%20-%20Phase%201.md).
- Le paiement est réservé au laboratoire. Pour un essai Stripe, définir SOFA_TEST_ORIGIN (origine HTTPS exacte sans barre finale), STRIPE_TEST_SECRET (clé de test), STRIPE_TEST_PRICE (identifiant du prix test ponctuel) et STRIPE_TEST_WEBHOOK (secret de signature de test). Configurer /api/pass/webhook pour checkout.session.completed et checkout.session.async_payment_succeeded. Le paiement utilise Stripe Checkout hébergé. Un retour navigateur ne donne aucun droit. Seuls les événements de test signés et payés correspondant au prix configuré alimentent test_checkouts, une ligne par session. Aucun débit réel, pass commercial ou compte personnel. [Checkout](https://docs.stripe.com/api/checkout/sessions/create) et [confirmation](https://docs.stripe.com/checkout/fulfillment).

## Vérification automatisée

Le workflow de qualité utilise une origine fictive et un identifiant Cast factice. Les messages du récepteur et de l’émetteur sont simulés par Playwright. Les tests de signature Stripe sont locaux. La validation matérielle reste indépendante. Pour tester avec PostgreSQL, transmettre DATABASE_URL au processus Playwright. Les connexions du laboratoire ne doivent jamais utiliser la base de production.
