# Sofa So Fun — Direction artistique

## Du salon au meuble TV

Le visiteur découvre le salon à hauteur des yeux, comme s’il entrait dans la pièce. Au premier mouvement de scroll, la caméra s’abaisse légèrement vers la table basse. Au mouvement suivant, elle franchit visuellement le bord de la table et se stabilise devant un meuble bas en longueur, avec un écran plat posé dessus et une étagère ouverte à gauche. Le cadre englobe le plateau du meuble et l’étagère : c’est là que se trouvent les objets qui ouvrent les jeux.

Le trajet a trois cadrages fixes, quel que soit le nombre de jeux. Chaque transition vers un univers commence au choix d’un objet. [Référence observée](https://playbuzzin.com/fr)

[Voir la nouvelle planche du trajet](./Planche%20-%20Le%20meuble%20TV.png). La [première planche](./Planche%20-%20Le%20salon.png) reste une référence pour les raccords du buzzer vers le plateau et du dossier vers le manoir.

## Accueil et choix des jeux

| Moment | Ce que l’on voit | Ce que l’on peut faire |
|---|---|---|
| Le salon | Vue debout, canapé en profil, lampe allumée, téléviseur visible au fond. Le titre propose « On joue ce soir ? ». | **Découvrir les jeux** rejoint directement le meuble TV. **Rejoindre avec un code** ouvre la saisie. |
| La table basse | La caméra descend légèrement. Le bord de la table passe au premier plan et le meuble TV se rapproche. | Continuer à défiler mène à la scène de sélection. Le raccourci vers le catalogue reste disponible. |
| Le meuble TV | Vue stabilisée sur l’écran plat et les espaces autour. Le buzzer orange est posé dans un coin du meuble. Le dossier bleu pétrole est sur l’étagère à côté. | Chaque objet affiche le nom du jeu et sert de lien au clic, au toucher ou au clavier. Le retour depuis une fiche rétablit le cadrage et le focus sur l’objet du jeu. |

Le **buzzer** ouvre Quiz Sabotage. Le **dossier** ouvre Murder Party. La zone qui entoure l’écran reste assez aérée pour accueillir de futurs objets cliquables sur le meuble ou l’étagère. Si le catalogue dépasse les places lisibles dans le cadre, le lien **Tous les jeux** donne accès à une grille ou une liste compacte. La longueur du trajet reste fixe.

L’accueil donne à la scène son mouvement. Les fiches de jeu disposent d’URL localisées, partageables et accessibles directement, y compris au rechargement. Le défilement reste natif et la visite peut être parcourue au clavier. Une adresse d’invitation arrive directement au formulaire ou au salon.

## Raccords vers les jeux

- **Quiz Sabotage.** Le clic sur le buzzer mène à la route publique du jeu. L’anneau s’allume et la caméra se rapproche en 350 à 450 ms. Un raccord de 250 à 350 ms transforme l’anneau en projecteur de plateau et révèle les cartes du présentateur sur fond cobalt. Les cartes présentent le concept, les règles, les mécaniques et les possibilités de jeu. Le choix du thème et du public culturel appartient au parcours hôte.
- **Murder Party avant commercialisation.** L’activation du dossier mène à la route publique du jeu. La caméra s’arrête sur sa couverture fermée. Le tampon « CLASSÉ CONFIDENTIEL » et la banderole « Disponible prochainement » indiquent le statut. Le concept est lisible autour du dossier.
- **Murder Party disponible.** La même URL mène au dossier ouvert et à son menu interactif. La couverture s’ouvre avec un léger pli exagéré. Un raccord possible aligne la photo du dossier et le couloir du manoir lors du choix d’une présentation d’enquête.

Un accès direct montre immédiatement le bon objet au premier plan et son état approprié, dans le salon. Une flèche « Retour aux jeux » ramène au meuble TV, même depuis un lien externe. Le défilement du salon garde la même URL. Les objets sont reliés par de vrais liens HTML et les textes des cartes et du dossier sont des éléments HTML intégrés au décor.

Les durées sont indicatives. Si la destination tarde à charger, garder l’image de fin comme fond provisoire et rendre les commandes dès qu’elles sont disponibles. Le mouvement réduit remplace le travelling par un fondu bref ou une coupe directe, avec le même focus et le même contenu. Les états, routes et tests sont définis dans le [Cahier des charges SEO et navigation immersive](./Cahier%20des%20charges%20SEO%20et%20navigation%20immersive.md).

## Identité commune et écrans

La direction visuelle du site est **cartoon**, avec un rendu illustré et légèrement volumétrique. Le salon conserve son ambiance chaleureuse. Les formes sont simplifiées, les angles adoucis et les matières suggérées par quelques détails. Le canapé peut être un peu plus rebondi, le buzzer plus généreux et le dossier plus graphique pour que chaque objet se distingue au premier coup d’œil. Cette approche s’étend aux boutons, aux pictogrammes et aux illustrations des fiches de jeu.

Le mouvement prolonge ce style. À la sélection, le buzzer peut s’enfoncer puis rebondir avant que sa lumière devienne un projecteur. Le dossier s’ouvre avec un léger pli exagéré puis révèle le menu lorsque le jeu est disponible. Quiz Sabotage garde des couleurs franches et une animation vive. Murder Party conserve des volumes stylisés, des ombres plus marquées et un rythme plus posé.

Les planches existantes documentent le cadrage, le trajet et les raccords. Le rendu cartoon guidera les futurs visuels du site.

| Élément | Proposition |
|---|---|
| Palette | Crème chaud `#FFF4E4`, brun espresso `#251B17`, moutarde `#BD842E` et orange ambré `#F2A247`. Cobalt `#193C9F` pour le quiz. Bleu pétrole `#164047` et laiton `#BB915C` pour l’enquête. Vérifier les contrastes sur fond et sur image avant validation. |
| Typographie | Bricolage Grotesque pour les titres, Atkinson Hyperlegible Next pour l’interface et les codes. Prévoir des polices de repli adaptées à chaque langue. |
| Texture et son | Velours côtelé, noyer, papier et reflets de lampe. Actions libellées en texte. Éventuel son de transition après interaction et avec réglage. |
| Site public | Accueil immersif, fiches, mode d’emploi, aide et navigation de langue. Décors et objets extensibles au fil du catalogue. |
| Téléphone | Rejoindre, choisir, piloter et jouer. Sur mobile, trajet raccourci du salon vers le meuble TV et catalogue compact accessible dès l’accueil. Les commandes de partie gardent une hiérarchie stable, de grandes cibles et les informations privées propres à chaque joueur. |
| Écran TV | Décors par jeu, mais priorité à la lecture à distance du QR, du code, des consignes et des phases. Ajouter une transition courte à la sélection en salon. |
| Compte et administration | La palette, la typo et la navigation de la marque se prolongent sur des écrans denses avec une hiérarchie simple. |

## Principe de mise en œuvre à valider

Commencer avec trois plans de décor distincts (salon, table basse et meuble TV) et des déplacements coordonnés au défilement. Vérifier avec deux puis dix jeux que le trajet caméra garde la même longueur, que le raccourci ouvre le catalogue et que chaque jeu demeure sélectionnable sans rejouer le trajet. Une transition sur les formes, le masquage et la lumière suffit à produire le raccord visuel. L’image d’accueil s’affiche immédiatement, les ressources d’un jeu se préchargent quand son choix devient visible ou reçoit le focus, et la version mobile utilise des plans et recadrages plus légers. Mesurer la fluidité avant d’envisager une scène 3D temps réel. Vérifier clavier, retour navigateur, mouvements réduits, textes localisés longs et rendu mobile. La planche illustre deux raccords. Leur durée et leur fluidité doivent être évaluées dans une maquette animée ultérieure.

## Première planche et raccords

Générée avec l’outil intégré de génération d’images. Brief de génération utilisé :

~~~text
Scene: an original premium French party game website cinematic concept board, wide landscape triptych with three equal storyboard images arranged horizontally in narrow espresso gutters against a warm ivory paper background. Subject: how selecting a game from objects on a coffee table transports you to its world. Frame 1, three-quarter lateral view of a welcoming French apartment at dusk, a mustard corduroy sofa in profile to the left, cobalt throw, deep brown wood and round low table with two clearly distinguishable items, a sculptural translucent tangerine buzzer and a petrol-blue paper case file closed with brown cord. Orange mushroom lamp, realistic textiles, art-directed warmly lit decor, television in the far background off-axis. Frame 2, photoreal playful macro lens gliding just above the very same table towards that rounded tangerine buzzer, the orange ring and filament becoming a circular stage spotlight with a glimpse of a saturated royal-blue quiz stage behind it. Frame 3, dramatic near-overhead macro over the petrol-blue dossier on the same table, the dossier opening onto a printed image of a dimly lit old mansion corridor, the image plane convincingly extending into a real teal and walnut corridor under a brass lamp, quiet intriguing mood suitable for families, no violence. Important details: independent distinctive art direction, tactile photoreal practical props with a slightly magical editorial match-cut effect, deep wood, caramel, cobalt and warm cream, restrained styling, consistent lighting direction, clear large compositions and good detail. Use case: a storyboard for what a camera-on-scroll web landing page may feel like. Text under each frame only, perfectly spelled in clean dark humanist sans serif: "Le salon", "Quiz Sabotage", "Murder Party". No extra text, no navigation, no logos, no people, no neon green, no purple lighting, no string lights.
~~~

## Planche du meuble TV

Générée avec l’outil intégré de génération d’images à partir de ce brief :

~~~text
Original website cinematic storyboard in three widescreen frames side by side, for a sofa party game platform. Show three progressive viewpoints of ONE IDENTICAL warm contemporary French apartment at dusk with rich walnut, mustard corduroy, amber lamp and petrol blue accents. First frame: standing person's eye height from behind one end of the mustard couch. See a separate coffee table and, across the room, a horizontal low long walnut MEDIA CONSOLE with flat screen TV sitting upon it, and an open wall shelf just to the LEFT of it. Second frame: same perspective moving forward, slightly lower than the first, table edge passing low on the left foreground as camera approaches the TV console. Third frame: arrived, facing it, flat screen TV centrally on long low walnut media console and EMPTY screen with soft warm neutral reflection. A clearly recognizable orange translucent arcade push-button buzzer on the right corner of the MEDIA CONSOLE. A flat thick petrol-blue document dossier with brown cord tied round it, with a folded tab, sitting at hand height on the separate OPEN SHELF immediately LEFT of the TV console, visually distinct. Buzzer and dossier are the only interactive props. Never put either on the coffee table. Open negative space around both for future clickable props. Film still realism, natural practical lighting, room geography consistent across all three frames, clean restrained design, plain ivory board gutters. Under frames text exactly "Le salon", "La table basse", "Le meuble TV". No web interface, no additional text, no figurines, no violet neon, no reference website elements.
~~~