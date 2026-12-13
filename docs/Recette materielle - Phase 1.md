# Recette matérielle du moteur multijoueur

Le parcours ordinaire et les délais sont testés automatiquement. Cette recette couvre uniquement les comportements liés au matériel, au système mobile et au réseau réel. Deux téléphones et un PC suffisent. Utiliser des pseudonymes fictifs.

## Résultat du test de base

Le 12 décembre 2026, le Galaxy S23 Ultra a hébergé le salon et accepté le joueur PC. Un onglet sur le PC a joué le rôle d’écran collectif et affiché le QR. La partie Signal collectif s’est terminée avec un signal enregistré. Le second téléphone a été remplacé par le joueur PC. Le serveur de recette a ensuite été arrêté.

Le 13 décembre 2026, Chrome sur Windows a diffusé uniquement l’onglet Écran TV vers le Freebox Player Pop. Le Samsung a rejoint le salon. Une action dans la partie Signal collectif a fait passer le compteur de 0 à 1 sur la télévision, résultat confirmé sur place. La vue TV place le score au-dessus du QR et masque ce dernier pendant la manche.

Après correction du numéro de série Cast et redémarrage du Player Pop, le récepteur personnalisé a démarré depuis Chrome sur Windows et a rejoint le salon. Le code du salon et le passage du compteur de zéro à un ont été confirmés sur la télévision. La coupure du Wi-Fi du Samsung, la pause à 18 secondes, la reconnexion et le décompte de reprise à la télévision ont été vérifiés. Le chronomètre a repris avant une nouvelle pause à 12 secondes lorsque le joueur est redevenu absent. Le redémarrage de la diffusion après la veille du Player Pop a également été vérifié.

## Critère d’affichage TV

La vue TV utilise toute la largeur en paysage. Sans défilement, le code et le QR doivent rester visibles au moment de rejoindre, puis le score, le chronomètre et les informations de pause ou de reprise pendant la partie. Le QR reste dans le panneau gauche sous les informations de partie, y compris pendant la pause. Le code du salon est centré sous le QR et les participants restent à droite. Vérifier également les marges sur la télévision réelle. La nouvelle disposition a été testée dans Chromium en 854 × 480, 1280 × 720 et 1920 × 1080.

## Configuration locale

1. Sur le PC Windows, dans le dépôt, lancer `npm ci`, puis `npm run build` et `npm run start:lab`.
2. Connecter les deux smartphones au Wi-Fi domestique et relever l’IPv4 du PC avec `ipconfig`. Ouvrir `http://IP-DU-PC:3001/hote` dans Chrome sur le Samsung. Si Windows demande l’accès réseau, choisir le réseau privé. Laisser le serveur tourner.
3. Créer le salon, appuyer sur **Associer l’écran TV** et ouvrir ce lien dans un navigateur sur le PC. Le lien TV est à usage unique et valable deux minutes. L’affichage sur le PC permet de vérifier les interruptions réelles avant de configurer le récepteur Cast.
4. Sur le second téléphone, scanner le QR affiché, entrer un pseudo et accepter la demande sur le Samsung. Garder les deux pages de jeu au premier plan et lancer **Signal collectif**.

## Interruptions réelles

| Action | Résultat attendu |
|---|---|
| Verrouiller le second téléphone ou passer une autre application au premier plan. | Le PC affiche la pause et le chrono se fige. En revenant, le même joueur et son signal sont conservés. Appuyer sur Reprendre sur les deux téléphones pour reprendre après le décompte. |
| Couper réellement le réseau du second téléphone (mode avion avec Wi-Fi désactivé), patienter jusqu’à ce que sa perte de connexion soit détectée, puis rétablir le Wi-Fi. | La partie se met en pause, puis récupère le joueur au retour. Vérifier la reprise collective. Le délai de détection dépend du navigateur et des battements Socket.IO. |
| Verrouiller le Samsung ou provoquer un appel si c’est pratique. | Observer la pause, puis le retour du même hôte. Consigner ce que la visibilité du navigateur détecte réellement. |
| Refaire en affichage Cast et quitter le récepteur avec la télécommande. | Dès que le serveur détecte la perte de la TV, le jeu passe en pause. Réassocier la TV et confirmer la reprise sur les deux smartphones. |

## Projection Google Cast personnalisée

La recette A/B de phase 0 vérifiait le récepteur média Google. Le récepteur de phase 1 affiche le salon en direct. Les tests automatisés simulent son SDK et vérifient l’association, la projection Socket.IO et sa révocation.

Pour la recette réelle, prévoir une origine de test HTTPS joignable par le Player Pop et le Samsung, un identifiant de **Custom Web Receiver** et le Player de test enregistré dans la console Cast. Garder cette origine de recette distincte du futur domaine de production. Utiliser exclusivement des données de test. [Prérequis Google Cast](https://developers.google.com/cast/docs/registration)

1. Dans la console Cast, renseigner l’URL `https://ORIGINE-DE-RECETTE/tv?cast=1`. Enregistrer le Player comme appareil de test selon la procédure Google.
2. Sur le PC, dans PowerShell, définir `$env:VITE_CAST_RECEIVER_ID = "ID_DU_RECEPTEUR"`, puis relancer `npm run build` et `npm run start:lab`. Rendre ce serveur joignable sur l’origine de recette choisie.
3. Sur le Samsung, ouvrir `/hote` à cette même origine HTTPS et choisir **Diffuser sur Google Cast**. Sélectionner le Player Pop. Sur le second téléphone, scanner le QR de la TV et rejoindre. Lancer une partie, envoyer un signal, mettre en pause et vérifier sur la télévision que le score et les états changent.
4. Tenter une reconnexion en fermant puis relançant la diffusion. Noter le modèle du Player, la version de Chrome, le délai de détection et le résultat. Arrêter la diffusion et fermer le serveur de recette.

Le récepteur non publié et la projection directe ont été validés sur le Player Pop. Le 13 décembre 2026, Chrome sur le Galaxy S23 Ultra a lancé le récepteur personnalisé via le bouton natif du SDK Cast, depuis une origine HTTPS temporaire protégée. Après correction du changement de salon côté récepteur, le même code de salon a été confirmé sur le Samsung et sur la télévision. Le tunnel temporaire a été fermé après l’essai. [Web Receiver](https://developers.google.com/cast/docs/web_receiver) · [Messages personnalisés](https://developers.google.com/cast/docs/web_receiver/core_features#custom_messages)
