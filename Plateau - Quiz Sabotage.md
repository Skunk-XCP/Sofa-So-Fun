# Plateau TV de Quiz Sabotage

## Déroulement

Le serveur fixe les échéances dans le protocole v2. Le parcours normal commence par 7,6 secondes d’accueil. Pendant cette séquence, la TV anime l’entrée du présentateur, puis révèle le plateau dans la pénombre. Le téléphone invite à regarder la TV. Le serveur ne transmet ni le texte de la question ni les choix et refuse les réponses anticipées. La recette de développement qui démarre au mini-jeu conserve son raccourci.

Chaque question dispose ensuite de 20 secondes. Les projecteurs balayent le décor et la jauge se vide de gauche à droite. Après fermeture des réponses, la TV affiche « La réponse est… » pendant 1,5 seconde. Le serveur publie alors la solution et les scores. La TV présente la réponse en doré pendant 4,5 secondes, avec le geste du présentateur et les projecteurs dirigés vers le cadre. Le temps total entre la clôture des votes et la suite du jeu reste de six secondes.

## Placement

Chaque membre admis reçoit côté serveur un numéro de silhouette aléatoire disponible. Il est lié à son identité dans le salon, sans information de genre. Une déconnexion conserve le numéro. Un départ définitif le libère. Les demandes en attente ne réservent aucune silhouette.

Les joueurs prennent place dans l’ordre du salon, en commençant par le premier rang. Les fauteuils vides restent visibles sans nom ni silhouette. Chaque rangée compte quatre places jusqu’à huit joueurs, cinq pour neuf ou dix joueurs et six pour onze ou douze. Une rangée incomplète est centrée au siège près. Les pseudos du fond se placent au-dessus des têtes, ceux de devant sur la façade des fauteuils.

## Recette

Les tests de placement couvrent les effectifs de 2 à 12. Les tests moteur utilisent une horloge contrôlée. Playwright couvre le parcours TV et téléphones dans des contextes indépendants. Pour la validation matérielle, contrôler sur Freebox Pop la fluidité des faisceaux, le freinage du présentateur et la lisibilité à distance, en particulier avec des pseudos longs.
