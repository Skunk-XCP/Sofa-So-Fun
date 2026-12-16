# Plateau TV de Quiz Sabotage

## Score

Chaque bonne réponse rapporte un point. Chaque joueur qui répond juste en moins de 2 000 ms gagne un point supplémentaire. À 2 000 ms exactement, seul le point de base est acquis. Le multiplicateur ×2 double le gain complet du joueur, soit deux ou quatre points. Une erreur ou une absence de réponse vaut zéro.

Le serveur mesure le temps actif à la réception de la première réponse valide, depuis l’ouverture des choix. La pause et le décompte de reprise sont exclus. Le sabotage Chrono avance la fermeture individuelle sans modifier le départ. La latence réseau reste comprise dans cette mesure. Aucun horodatage fourni par le téléphone ne fait foi.

Le classement évolue à la révélation. Chaque téléphone reçoit alors son propre gain et les bonus appliqués. La vue publique conserve uniquement les scores cumulés et les informations collectives.

## Déroulement

Le serveur pilote les échéances. L’ouverture dure 13,5 secondes. Le présentateur salue le public à droite avec son animation Accueil, s’écarte à 3,5 secondes pour présenter les candidats et reprend la parole à 8 secondes. Le téléphone invite à regarder la TV. Le serveur ne transmet ni le texte de la question ni les choix et refuse les réponses anticipées. La recette de développement qui démarre au mini-jeu saute la roue et conserve le décompte commun de trois secondes avant la première couleur.

Le chrono TV démarre à 24 secondes. Pendant les 4 premières secondes, la question est visible sur la TV et les téléphones affichent quatre boutons vides désactivés. Le serveur ne transmet aucun choix et refuse toute tentative de réponse. À 20 secondes restantes, il ouvre les choix, active les effets et démarre les 2 secondes du bonus de rapidité. Une pause fige aussi la lecture. Une fois les réponses verrouillées, le présentateur commente les votes pendant 5,1 secondes, déplacement inclus. « La réponse est… » reste ensuite à l’écran pendant 1,7 seconde. Le serveur publie alors la solution et les scores. La TV présente la réponse en doré pendant 4,4 secondes. Le présentateur dispose de 7 secondes pour réagir et relancer l’émission. Ces interventions utilisent les gestes Rive existants, sans piste de voix. Les pauses collectives suspendent la progression des étapes.

## Roue des mini-jeux

La roue reste centrée sur la TV. Le tirage côté serveur reste inchangé. La scène dure 14,4 secondes avant le décompte commun de trois secondes.

| Temps depuis le début | Action |
| --- | --- |
| 0 à 2,5 s | Présentation |
| 2,5 à 3,1 s | Prise de la poignée |
| 3,1 à 3,9 s | Abaissement du levier |
| 3,9 à 7,5 s | Rotation à vitesse constante |
| 7,5 à 11,5 s | Freinage progressif jusqu’au secteur choisi |
| 11,5 à 14,4 s | Annonce du mini-jeu et célébration |

Le fichier packages/shared/src/quiz.ts définit les repères de la roue. La position angulaire est calculée à partir du temps écoulé pour retrouver le bon secteur après une reconnexion, y compris si des images ont été sautées.

## Placement

Le présentateur regarde vers le contenu. À droite, son conteneur est inversé horizontalement pour les répliques et le classement. À gauche, il garde sa pose native. Les textes et les scores restent indépendants de cette transformation. La roue et les entrées animées gèrent déjà leur orientation.

Chaque membre admis reçoit côté serveur un numéro de silhouette aléatoire disponible. Il est lié à son identité dans le salon, sans information de genre. Une déconnexion conserve le numéro. Un départ définitif le libère. Les demandes en attente ne réservent aucune silhouette.

Les joueurs prennent place dans l’ordre du salon, en commençant par le premier rang. Les fauteuils vides restent visibles sans nom ni silhouette. Chaque rangée compte quatre places jusqu’à huit joueurs, cinq pour neuf ou dix joueurs et six pour onze ou douze. Une rangée incomplète est centrée au siège près. Les pseudos du fond se placent au-dessus des têtes, ceux de devant sur la façade des fauteuils.

## Recette

Les tests de placement couvrent les effectifs de 2 à 12. Les tests moteur utilisent une horloge contrôlée. Playwright couvre le parcours TV et téléphones dans des contextes indépendants. Pour la validation matérielle, contrôler sur Freebox Pop la fluidité des faisceaux, le freinage du présentateur et la lisibilité à distance, en particulier avec des pseudos longs.

## Guide et inventaire

« Comment jouer ? » ouvre un guide local depuis les écrans hôte et joueur avant la partie. Le guide propose 17 animations de six secondes et une liste des cinq mini-jeux, en français et en anglais. Les exemples utilisent des réponses fictives pour préserver les questions du quiz. Le lien direct `/jouer?guide=quiz` ouvre le guide sans connexion au salon. Le sélecteur permet de passer directement à la liste des mini-jeux ou à un objet. Les animations démarrent en pause si la réduction des mouvements est activée. La pression sur un objet dans le guide ne transmet aucune commande.

L’inventaire contient au plus un objet. Un échec ou une absence de résultat le laisse intact. Si un gagnant possède déjà un objet, le serveur ouvre une phase de décision privée de cinq secondes maximum. Le premier choix est définitif. Sans réponse, l’objet est conservé. Un échange abandonne l’objet avant le tirage aléatoire, qui peut redonner le même objet. Seuls les gagnants sans objet ou ayant confirmé un échange accèdent à la sphère. Si aucun tirage n’est nécessaire, le serveur passe directement à l’interlude.

Pendant l’interlude, toucher une cible prépare le tir et toucher l’icône le confirme. La première réservation valide grise la cible pour les autres attaquants. Les défenses et les bonus s’activent directement sur soi. Un refus ne consomme rien. Le prochain interlude permet de jouer un objet conservé, dans la limite de la partie.

## Interlude et classement

Les répliques françaises et anglaises dépendent de la question et des résultats collectifs. Le nombre d’erreurs est envoyé uniquement à la révélation. Au terme de la distribution, le présentateur surgit du coin et freine à droite. Les téléphones disposent simultanément de cinq secondes pour jouer un objet ou le conserver. Le dernier résultat déclenche immédiatement la suite, avec une limite de 18 secondes. Les joueurs déjà arrivés voient « En attente des autres joueurs… ». Sans gagnant, cette étape suit directement le mini-jeu. Sinon, le toucher ou le tirage automatique après trois secondes lance 3,8 secondes de freinage. Le défilement vertical ralentit jusqu’au centrage de l’objet. En mode mouvements réduits, une étoile reste fixe pendant le même délai. Le dernier tirage laisse encore 1,5 seconde pour lire l’objet après ce freinage.

Le Perturbateur vise un adversaire. Le Bouclier protège uniquement son propriétaire, indépendamment de l’ordre des actions. Tous les objets offensifs partagent la réservation exclusive d’un adversaire et sont tous bloqués par le Bouclier. Le 50/50 garde la bonne réponse et un distracteur aléatoire sur le téléphone de son propriétaire. Les réponses éliminées sont refusées côté serveur. Les effets concernent la question suivante uniquement.

Le présentateur reste à droite pendant la dernière réplique et conserve le même canevas lors du passage aux scores. Le classement TV regroupe les ex æquo au même rang et passe à deux colonnes dès sept joueurs. L’hôte ferme les résultats pour tous. Un invité peut seulement quitter ses résultats localement. Les tests Playwright utilisent le port local 3101 pour laisser le salon matériel sur 3001.

## Recette du Bouclier

En laboratoire uniquement, combiner SOFA_SABOTAGE_FAST_TEST=1 et SOFA_SABOTAGE_TEST_SHIELD=1 pour garantir un Bouclier après une victoire. Ajouter SOFA_SABOTAGE_TEST_ITEMS=1 pour équiper les joueurs d’un Perturbateur initial et permettre une attaque de contrôle par un perdant. Le Bouclier et le 50/50 ciblent leur propriétaire. La liste des adversaires est réservée aux attaques. Avec les trois options actives, choisir Échanger après la victoire pour tirer le Bouclier.

Les six derniers passages dans la sphère durent respectivement 200, 240, 310, 410, 580 et 830 ms. Le tirage reste privé. En mode mouvements réduits la durée reste identique.

Le serveur du laboratoire compare à chaque connexion le nom du module chargé par le navigateur au fichier compilé du salon. Redémarrer le laboratoire après compilation. Les clients compatibles tentent une actualisation en cas de décalage. Un ancien onglet sans ce contrôle doit être rouvert. Le nom du fichier sert uniquement à repérer une incompatibilité, les autorisations restent contrôlées par le serveur.

## Recette express des sabotages

Avec `npm run start:lab`, ouvrir `/labo-sabotages` sur le téléphone. La question et les choix sont locaux. Aucun salon, compte ou vote n’est nécessaire. Le composant de réponse du jeu affiche chaque objet du registre pendant cinq secondes, puis recommence. Pause et passage en arrière-plan suspendent la boucle.

Le Perturbateur déplace chaque choix toutes les secondes. Le Miroir réfléchit horizontalement les libellés. La Lecture inversée renverse leur ordre de caractères. Les identifiants des réponses restent inchangés. En salon, le serveur transmet l’effet uniquement à sa cible pendant la question suivante.

## Objets de Quiz Sabotage

Dans le labo, les catégories Attaque, Défense et Bonus permettent de sauter au premier objet du groupe. Le cycle complet dure 55 secondes. Les défenses et les points utilisent des exemples sans adversaire. Les tests du moteur vérifient leur résolution en partie.

- **Attaque** — Perturbateur, Rétrécissement (loupe, texte à 42 % avec un minimum de 10 px), Flou (lunettes), Renversement (180°), Miroir horizontal, Lecture inversée et Chronophage. Le délai personnel du Chronophage est réduit de 35 % à titre expérimental. Sur les 20 secondes de réponse, le serveur refuse la réponse dès 13 secondes écoulées hors pause. Le timer TV est inchangé. Dans le labo, l’échéance est à 3,25 secondes sur 5. Le lien `/labo-sabotages?effet=chrono` compare les deux chronos en temps réel. Le lien `/labo-sabotages?effet=shrink` compare le texte normal, l’ancien réglage et le réglage renforcé retenu. Le lien `/labo-sabotages?effet=blur` compare trois intensités. Le tirage inclut le Flou fort (0,085 em). Les deux effets restent à pleine intensité pendant la première moitié du temps actif, puis diminuent linéairement jusqu’à zéro. À 15 s sur 20, le flou est à moitié dissipé et la taille est à mi-chemin entre le minimum appliqué et la normale. La reprise utilise le temps restant du serveur. Le bouton Démarrer reproduit la question de 20 secondes.
- **Défense** — Le Bouclier bloque l’attaque. Le Miroir défensif la renvoie au lanceur encore en jeu, sauf s’il a déjà été ciblé. Dans ce cas l’attaque directe est prioritaire et la défense bloque tout de même l’attaque reçue.
- **Bonus** — Le 50/50 conserve deux choix dont la bonne réponse. Le multiplicateur ×2 double le gain d’une bonne réponse.

Défenses et bonus s’appliquent exclusivement à leur propriétaire. Chaque effet dure une question. Le Gel et le Brouillard ont été retirés du catalogue.

## Duel de défenses

Avec le serveur de développement, ouvrir `/labo-defenses` puis appuyer sur Commencer. Chaque connexion crée son propre essai, sans accès aux salons. Les deux manches de six secondes se suivent automatiquement. Les quatre premières secondes permettent d’activer le Bouclier, puis le Miroir défensif à la manche suivante. À 4 000 ms, le serveur envoie le Perturbateur du joueur PC et clôt l’interlude de test. L’activation doit être reçue avant cette limite. Les deux dernières secondes affichent les réponses avec les effets issus des vues privées du moteur, puis le bilan reste visible. Une manche sans activation sert de témoin et doit perturber le téléphone. La durée des interludes ordinaires ne change pas.
