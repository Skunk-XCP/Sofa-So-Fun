# Cahier des charges — Contraintes techniques

**Projet :** Plateforme de jeux multijoueurs sur télévision et smartphones  
**Version :** 1.0  
**Date :** 10 décembre 2026  
**Périmètre :** Infrastructure commune, diffusion, multijoueur, sécurité et gestion des sessions.

---

# 1. Présentation du projet

## 1.1. Concept

Développer une plateforme de jeux multijoueurs permettant à plusieurs personnes réunies dans un même lieu de participer à des jeux collectifs diffusés sur une télévision, en utilisant leurs smartphones comme contrôleurs individuels.

La plateforme doit permettre de proposer plusieurs jeux reposant sur une infrastructure technique commune, indépendamment de leurs mécaniques et de leurs règles respectives.

## 1.2. Objectifs techniques

- Maximiser la compatibilité avec les équipements déjà possédés par les utilisateurs.
- Ne pas imposer l'achat d'un périphérique spécifique.
- Ne pas nécessiter la présence d'un ordinateur connecté à la télévision.
- Ne pas imposer l'installation d'une application aux joueurs invités.
- Simplifier au maximum la création et l'intégration d'un salon.
- Garantir la synchronisation des différents appareils.
- Assurer la continuité des parties malgré les interruptions.
- Sécuriser les accès aux salons et les droits d'utilisation.
- Permettre l'intégration de nouveaux jeux sans modification majeure de l'infrastructure commune.

---

# 2. Architecture générale

## 2.1. Séparation des interfaces

La plateforme doit reposer sur quatre composants indépendants.

| Composant | Responsabilité |
|---|---|
| Interface télévision | Affichage collectif du jeu |
| Interface joueur | Interactions individuelles depuis un smartphone |
| Interface hôte | Administration du salon et lancement des jeux |
| Serveur multijoueur | Gestion des états, synchronisation et validation des actions |

L'interface hôte et l'interface joueur doivent pouvoir cohabiter sur un même smartphone.

L'interface télévision constitue un dispositif d'affichage indépendant et ne doit pas être considérée comme un joueur supplémentaire.

## 2.2. Centralisation des données

Le serveur constitue la source de vérité de la plateforme.

Les smartphones et les télévisions ne doivent pas être responsables de la conservation de l'état principal d'une partie.

Le serveur doit notamment gérer :

- Les salons.
- Les participants.
- Les droits d'administration.
- Les états des parties.
- Les scores.
- Les chronomètres.
- Les interruptions.
- Les autorisations de reprise.
- Les règles des jeux.
- Les droits d'accès commerciaux.

---

# 3. Diffusion sur la télévision

## 3.1. Exigence principale

La plateforme ne doit pas dépendre exclusivement d'une technologie de diffusion ou d'un équipement spécifique.

Elle doit proposer plusieurs moyens d'afficher le jeu sur une télévision afin de couvrir le maximum de configurations matérielles.

## 3.2. Technologies de diffusion envisagées

| Technologie | Équipements concernés |
|---|---|
| Google Cast | Chromecast, Google TV, téléviseurs et décodeurs compatibles |
| Navigateur Internet | Smart TV disposant d'un navigateur compatible |
| Application TV | Android TV, Google TV, Tizen, webOS, tvOS et autres systèmes compatibles |
| AirPlay | Appareils Apple et téléviseurs compatibles |
| Miracast | Smartphones et téléviseurs compatibles |
| Samsung Smart View | Smartphones Samsung et équipements compatibles |
| Connexion HDMI depuis un ordinateur | Ordinateurs disposant d'une sortie vidéo |
| Connexion HDMI depuis un smartphone | Smartphones prenant en charge la sortie vidéo |
| Navigateur de console | Consoles disposant d'un navigateur compatible |

Ces solutions constituent des pistes d'intégration. Leur compatibilité effective devra être vérifiée.

## 3.3. Compatibilité avec les opérateurs Internet

Une attention particulière devra être portée aux décodeurs TV des principaux opérateurs français :

- Free.
- Orange.
- Bouygues Telecom.
- SFR.

La compatibilité devra être étudiée par modèle de décodeur et non uniquement par opérateur.

Le premier environnement de test sera constitué d'une Freebox Pop et d'un smartphone Samsung Galaxy S23 Ultra.

## 3.4. Google Cast

L'intégration de Google Cast devra permettre, lorsque cela est techniquement possible, d'exécuter une interface de jeu indépendante sur le récepteur.

L'objectif est d'éviter une simple duplication de l'écran du smartphone, afin que l'hôte puisse continuer à utiliser son appareil comme contrôleur et accéder aux fonctionnalités d'administration.

La compatibilité du lancement depuis Android et iOS devra être étudiée séparément.

## 3.5. Accès direct depuis un navigateur TV

Lorsqu'un téléviseur dispose d'un navigateur compatible, l'utilisateur doit pouvoir accéder directement à l'interface télévision depuis une adresse Internet dédiée.

Un mécanisme d'association sécurisé permettra de relier cette interface au salon de l'hôte.

## 3.6. Limites matérielles

Une télévision dépourvue de connectivité et de périphérique compatible ne pourra pas recevoir directement le jeu.

Les solutions de diffusion doivent maximiser la couverture matérielle sans promettre une compatibilité universelle techniquement impossible.

## 3.7. Déconnexion de la télévision

Les incidents suivants doivent être anticipés :

- Extinction de la télévision.
- Mise en veille.
- Changement de source vidéo.
- Déconnexion du système de diffusion.
- Redémarrage du décodeur.
- Perte de connexion Internet.
- Fermeture du navigateur TV.

Lorsqu'un incident est détectable, la partie doit être automatiquement mise en pause.

L'hôte doit pouvoir reconnecter l'écran collectif sans perdre l'état de la partie.

Dans la mesure du possible, il doit également pouvoir changer de méthode de diffusion pendant une partie.

Les incidents matériels qui ne peuvent pas être détectés automatiquement devront pouvoir être compensés par une pause manuelle.

---

# 4. Compatibilité des smartphones

## 4.1. Appareils pris en charge

Les interfaces individuelles doivent être accessibles depuis :

- Les smartphones Android.
- Les iPhone.
- Les tablettes Android.
- Les iPad.

Les invités doivent pouvoir participer depuis leur navigateur Internet, sans installer d'application dédiée.

## 4.2. Compatibilité des navigateurs

La plateforme doit prendre en charge les navigateurs modernes.

La prise en charge exhaustive des navigateurs anciens ou obsolètes ne constitue pas un objectif.

Lorsqu'une fonctionnalité secondaire est indisponible, une solution alternative doit être proposée dans la mesure du possible.

Une incompatibilité empêchant réellement le fonctionnement du jeu doit être signalée explicitement.

## 4.3. Connexion Internet

Les joueurs ne doivent pas obligatoirement être connectés au même réseau local.

Un participant utilisant une connexion mobile 4G ou 5G doit pouvoir jouer avec des participants connectés en Wi-Fi.

Certaines technologies de diffusion sur télévision pourront néanmoins nécessiter une connexion au même réseau local lors de leur initialisation.

## 4.4. Maintien de l'écran éveillé

Lorsque l'interface de jeu est active, la plateforme doit empêcher la mise en veille automatique du smartphone dans la mesure des possibilités offertes par le navigateur et le système d'exploitation.

La protection doit être réactivée lorsque cela est nécessaire après une interruption.

Un verrouillage manuel du smartphone doit rester possible et déclencher le système de pause collective lorsqu'il est détecté.

## 4.5. Prévention des pannes de batterie

Un message informatif doit être affiché dans le salon d'attente :

« Pensez à vérifier le niveau de batterie de votre smartphone avant de commencer la partie. »

Ce message ne doit pas bloquer l'accès au salon.

---

# 5. Gestion des salons et des parties

## 5.1. Distinction entre salon et partie

Un salon représente le groupe de joueurs réunis pour une session de jeu.

Une partie représente une instance d'un jeu spécifique lancée depuis ce salon.

Un même salon doit permettre d'enchaîner plusieurs parties et plusieurs jeux sans obliger les participants à se reconnecter systématiquement.

## 5.2. Création d'un salon

L'hôte doit pouvoir :

- Créer un salon.
- Configurer sa confidentialité.
- Connecter l'affichage télévision.
- Consulter la liste des participants.
- Inviter de nouveaux joueurs.
- Sélectionner un jeu.
- Lancer une partie.
- Administrer le salon.
- Transférer ses droits d'administration.
- Fermer définitivement le salon.

## 5.3. Code du salon

Chaque salon doit disposer d'un code numérique à six chiffres.

Le code doit :

- Être généré aléatoirement côté serveur.
- Utiliser un générateur aléatoire cryptographiquement sécurisé.
- Être unique parmi les salons actifs.
- Accepter les zéros initiaux.
- Rester valide pendant toute la durée de vie du salon.
- Être invalidé lors de la fermeture du salon.

## 5.4. Conditions de lancement d'une partie

Une partie ne doit pouvoir être lancée que si les conditions nécessaires sont réunies :

- Nombre minimal de joueurs atteint.
- Nombre maximal de joueurs respecté.
- Affichage collectif opérationnel.
- Participants nécessaires disponibles.
- Droits d'accès au jeu valides.
- Configuration conforme aux règles du jeu sélectionné.

Les conditions propres à chaque jeu doivent être vérifiées côté serveur.

## 5.5. Enchaînement des parties

À la fin d'une partie, les joueurs doivent pouvoir revenir dans le salon sans perdre leur identité.

L'hôte doit pouvoir relancer le même jeu ou sélectionner un autre jeu auquel il dispose d'un droit d'accès valide.

---

# 6. Connexion des joueurs

## 6.1. Connexion par QR code

La télévision doit afficher un QR code permettant de rejoindre directement le salon.

Le joueur doit pouvoir scanner ce QR code avec son smartphone, accéder à la page correspondante et renseigner son pseudonyme.

Aucune application dédiée ne doit être nécessaire.

## 6.2. Connexion par code manuel

Lorsqu'un joueur ne peut pas scanner le QR code, il doit pouvoir accéder manuellement au site de la plateforme et saisir le code à six chiffres du salon.

Le code doit être affiché de manière lisible sur la télévision.

## 6.3. Connexion par lien d'invitation

L'hôte doit pouvoir envoyer un lien d'invitation directement depuis son smartphone.

Le partage doit pouvoir s'effectuer par l'intermédiaire du système de partage natif de l'appareil, notamment vers :

- SMS.
- Messageries instantanées.
- E-mail.
- Autres applications compatibles.

Lorsque le partage natif est indisponible, l'hôte doit pouvoir copier le lien.

## 6.4. Validité des invitations

Les QR codes, codes manuels et liens d'invitation doivent rester valides pendant toute la durée de vie du salon.

Ils ne doivent pas expirer à chaque fin de partie ou changement de jeu.

Les liens d'invitation doivent utiliser un identifiant sécurisé indépendant du code numérique du salon.

Un ancien lien ne doit pas permettre d'accéder à un nouveau salon auquel le même code numérique aurait été attribué.

---

# 7. Confidentialité et sécurité des salons

## 7.1. Modes de confidentialité

L'hôte doit pouvoir choisir entre plusieurs modes de protection.

| Mode | Conditions d'accès |
|---|---|
| Sur approbation | Validation individuelle par l'hôte |
| Privé avec PIN | Saisie du code PIN du salon |
| Privé avec PIN et approbation | Saisie du PIN et validation par l'hôte |

Le mode sur approbation est proposé comme configuration par défaut.

## 7.2. Code PIN

L'hôte doit pouvoir définir un code PIN à quatre chiffres constituant le mot de passe du salon privé.

Ce code est indépendant du code à six chiffres identifiant le salon.

La connaissance du code du salon ne doit pas permettre de contourner la protection par PIN.

Le PIN ne doit pas être affiché publiquement sur la télévision ni inclus automatiquement dans les liens d'invitation.

## 7.3. Approbation des joueurs

Lorsqu'un joueur souhaite intégrer un salon nécessitant une approbation :

1. Le joueur renseigne son pseudonyme.
2. L'hôte reçoit une notification sur son smartphone.
3. L'hôte peut accepter ou refuser la demande.
4. Le joueur est informé de la décision.
5. Le joueur accepté intègre le salon.

Un joueur refusé ne doit pas pouvoir envoyer continuellement de nouvelles demandes.

## 7.4. Protection contre les tentatives d'intrusion

Après trois tentatives infructueuses de saisie d'un code de salon ou d'un PIN, une période de blocage de 30 secondes doit être appliquée.

Cette protection doit :

- Être gérée côté serveur.
- Résister à une simple actualisation de la page.
- Empêcher les tentatives automatisées répétitives.
- Éviter de pénaliser inutilement plusieurs joueurs partageant une connexion Internet.
- S'appliquer aux différents moyens d'accès concernés.

Des protections complémentaires contre les tentatives massives ou distribuées devront être mises en place.

## 7.5. Verrouillage du salon

L'hôte doit pouvoir interdire temporairement toute nouvelle admission.

Le verrouillage du salon ne doit pas empêcher les joueurs déjà autorisés de récupérer leur session après une déconnexion.

## 7.6. Modification des paramètres

L'hôte doit pouvoir modifier les paramètres de confidentialité depuis son interface d'administration.

Les modifications doivent être appliquées côté serveur.

---

# 8. Identification des joueurs

## 8.1. Pseudonymes

Chaque joueur doit disposer d'un pseudonyme unique à l'intérieur de son salon.

L'unicité ne doit pas être globale à la plateforme.

Deux joueurs appartenant à des salons différents peuvent utiliser le même pseudonyme.

Les différences de majuscules, minuscules ou espaces superflus ne doivent pas permettre de créer des doublons.

## 8.2. Identification technique

Le pseudonyme ne doit jamais constituer l'identifiant technique ou le moyen d'authentification principal du joueur.

Chaque participant doit disposer :

- D'un identifiant interne unique.
- D'un jeton de session individuel sécurisé.
- D'un statut au sein du salon.
- De permissions adaptées à son rôle.

## 8.3. Comptes utilisateurs

La création d'un compte ne doit pas être obligatoire pour les joueurs invités.

Les droits d'achat et l'identification du propriétaire d'un pass doivent être gérés indépendamment des sessions temporaires des invités.

## 8.4. Sessions simultanées

Un même joueur identifié ne doit pas pouvoir contrôler simultanément plusieurs sessions de jeu.

Un même pass ne doit pas permettre de lancer plusieurs parties simultanées.

L'ouverture de plusieurs onglets ou navigateurs ne doit pas permettre de contourner ces restrictions.

L'interface télévision constitue une exception puisqu'elle ne représente pas une session de joueur.

La détection universelle d'une même personne utilisant plusieurs appareils anonymes n'est pas garantie. Les restrictions doivent donc reposer sur les identités et les droits techniques disponibles, sans imposer une collecte excessive de données.

## 8.5. Récupération d'une session

Un joueur revenant après une interruption doit pouvoir récupérer son identité et sa progression.

Il ne doit pas être considéré comme un nouveau participant.

La récupération sur un autre appareil pourra faire l'objet d'une fonctionnalité complémentaire. Elle devra empêcher l'usurpation d'identité.

---

# 9. Gestion de l'hôte

## 9.1. Responsabilités

L'hôte dispose de permissions d'administration spécifiques.

Il doit pouvoir :

- Consulter la liste des joueurs.
- Accepter ou refuser des demandes d'accès.
- Inviter des participants.
- Verrouiller le salon.
- Modifier les paramètres du salon.
- Sélectionner et lancer les jeux.
- Gérer l'affichage télévision.
- Retirer un participant selon les règles applicables.
- Désigner un nouvel hôte.
- Mettre fin à une partie ou fermer le salon après confirmation.

## 9.2. Transfert volontaire

Depuis la liste des joueurs, l'hôte doit pouvoir sélectionner un participant et lui transmettre ses droits d'administration.

Le joueur désigné doit confirmer qu'il accepte cette responsabilité.

L'ancien hôte devient alors un joueur classique.

Il peut rester dans le salon ou le quitter.

## 9.3. Disparition imprévue de l'hôte

En cas de déconnexion de l'hôte :

1. La partie en cours est automatiquement mise en pause.
2. Un délai de trois minutes est déclenché.
3. Pendant ce délai, l'hôte conserve ses droits et peut récupérer normalement sa session.
4. Si l'hôte ne revient pas, une notification est envoyée aux autres joueurs connectés.
5. Cette notification leur propose de devenir le nouvel hôte.
6. Le premier joueur acceptant cette proposition récupère les droits d'administration.
7. Les autres notifications sont automatiquement annulées.

Si aucun joueur n'accepte, la partie reste en attente d'un hôte.

## 9.4. Retour de l'ancien hôte

Si l'ancien hôte revient après le transfert de ses droits, il récupère sa session en tant que joueur classique.

Le nouvel hôte peut lui restituer volontairement ses droits depuis l'interface d'administration.

## 9.5. Sécurisation du transfert

Le serveur doit garantir qu'un seul hôte est actif à un instant donné.

Le transfert des droits doit être effectué de manière atomique afin d'empêcher deux joueurs de devenir simultanément administrateurs.

Le transfert du statut d'hôte ne doit pas :

- Transférer la propriété du pass.
- Donner accès au compte personnel de l'acheteur.
- Donner accès aux informations de paiement.
- Réinitialiser la durée du pass.
- Autoriser plusieurs salons simultanés avec le même pass.

La récupération du statut d'hôte ne dispense pas de respecter les conditions de reprise du jeu en cours.

---

# 10. Gestion des interruptions

## 10.1. Pause automatique

Une interruption détectée affectant un joueur nécessaire à la partie doit déclencher une pause collective.

Les situations concernées comprennent :

- Verrouillage manuel du smartphone.
- Passage du navigateur en arrière-plan.
- Changement d'onglet.
- Réception d'un appel interrompant l'application.
- Perte de connexion Internet.
- Fermeture accidentelle du navigateur.
- Actualisation interrompant la session.
- Déconnexion de l'hôte.
- Déconnexion détectable de la télévision.

Une application web ne pouvant pas nécessairement détecter directement tous les appels téléphoniques ou incidents matériels, le système doit également reposer sur les changements de visibilité, les événements de connexion et la pause manuelle.

## 10.2. Pause manuelle

Chaque joueur doit pouvoir mettre volontairement la partie en pause.

Un bouton permanent doit être intégré à l'interface individuelle.

Caractéristiques du bouton :

- Forme circulaire.
- Icône représentant deux barres verticales.
- Position dans le coin supérieur droit.
- Zone tactile suffisamment grande.
- Présence indépendante du jeu sélectionné.
- Accessibilité pendant la partie.

La pause manuelle doit notamment permettre à un joueur de s'absenter temporairement.

## 10.3. Effets de la pause

Lorsqu'une partie est mise en pause :

- Les chronomètres sont suspendus.
- Les actions de jeu sont bloquées.
- Les scores sont conservés.
- Les réponses et décisions déjà enregistrées sont conservées.
- Les rôles et informations privées sont conservés.
- La progression du jeu est figée.
- Les animations et contenus audio concernés sont suspendus.

La télévision et les smartphones doivent afficher explicitement que la partie est en pause.

## 10.4. Gestion des interruptions multiples

Plusieurs joueurs peuvent devenir indisponibles simultanément ou successivement.

Le serveur doit conserver l'état individuel de disponibilité de chaque participant.

La reconnexion d'un joueur ne doit jamais provoquer automatiquement la reprise de la partie.

---

# 11. Reprise collective

## 11.1. Principe

Toute mise en pause, volontaire ou accidentelle, doit déclencher une procédure de reprise collective.

Tous les joueurs nécessaires à la poursuite du jeu doivent confirmer individuellement qu'ils sont prêts.

## 11.2. Bouton de reprise

Chaque joueur dispose d'un bouton « Reprendre » sur son smartphone.

Le bouton indique sa disponibilité personnelle et ne déclenche pas directement la reprise globale.

La télévision doit afficher la progression des confirmations, par exemple :

« 3 joueurs prêts sur 5 ».

## 11.3. Conditions de reprise

La partie ne peut reprendre que si :

- Tous les participants nécessaires sont disponibles.
- Tous ont confirmé leur volonté de reprendre.
- L'affichage collectif est opérationnel.
- Un hôte est disponible.
- Les règles du jeu autorisent sa continuation.

## 11.4. Annulation de la disponibilité

Un joueur ayant confirmé sa disponibilité doit pouvoir revenir sur sa décision tant que la partie n'a pas effectivement repris.

Une nouvelle interruption doit également invalider sa confirmation.

## 11.5. Compte à rebours de reprise

Un compte à rebours collectif de trois secondes est proposé avant la reprise effective.

Si un joueur redevient indisponible pendant ce compte à rebours, celui-ci doit être annulé.

La partie reste alors en pause.

---

# 12. Départ et abandon des joueurs

## 12.1. Distinction entre interruption et abandon

Le système doit distinguer :

- Une absence temporaire.
- Une déconnexion accidentelle.
- Un départ volontaire.
- Un abandon définitif.

Une interruption temporaire doit préserver la possibilité de récupérer la session.

## 12.2. Départ volontaire

Un joueur souhaitant quitter définitivement une partie doit confirmer son intention.

Un avertissement doit lui signaler que son départ peut empêcher les autres participants de continuer.

Cet avertissement ne doit pas révéler d'informations confidentielles relatives aux rôles secrets.

## 12.3. Analyse par le moteur de jeu

Les conséquences du départ doivent être déterminées par les règles du jeu concerné.

Le moteur doit notamment prendre en compte :

- Le nombre de joueurs restants.
- Le nombre minimal de participants.
- Le rôle du joueur absent.
- La composition des équipes.
- La phase actuelle du jeu.
- Les conditions de victoire.
- Les éventuelles possibilités de remplacement.

## 12.4. Résultats possibles

| Résultat | Comportement |
|---|---|
| Continuation possible | Retrait du joueur et reprise collective |
| Résolution particulière | Application des règles spécifiques du jeu |
| Continuation impossible | Interruption de la partie et retour au salon |

Par exemple, dans un jeu de type loup-garou, le départ du dernier loup-garou peut entraîner une résolution particulière ou une interruption de la partie.

Le moteur doit distinguer une victoire normale d'une partie interrompue par un abandon.

## 12.5. Absence prolongée

Si un joueur ne revient pas, l'hôte doit pouvoir décider de continuer à attendre, de retirer le joueur ou d'interrompre la partie.

La poursuite du jeu après retrait reste soumise à ses règles.

Aucune exclusion automatique ne doit être déclenchée uniquement en raison d'une durée d'absence.

## 12.6. Statuts spécifiques

Les jeux doivent pouvoir distinguer différents statuts :

- Joueur actif.
- Joueur éliminé.
- Spectateur.
- Joueur temporairement absent.
- Joueur ayant quitté le salon.

Un joueur éliminé peut rester dans le salon sans nécessairement être indispensable à la poursuite du jeu.

La nécessité de déclencher une pause ou de confirmer une reprise dépend alors des règles du jeu.

---

# 13. Fermeture automatique des salons

## 13.1. Durée d'inactivité

Un salon doit être automatiquement fermé après quinze minutes d'inactivité collective totale, lorsque son état autorise cette fermeture.

L'inactivité doit être déterminée par l'absence d'interactions humaines pertinentes sur les interfaces individuelles.

Les signaux techniques de maintien de connexion ne doivent pas réinitialiser ce délai.

## 13.2. Avertissement

Après dix minutes d'inactivité, un avertissement doit être affiché sur la télévision et les smartphones.

Cet avertissement doit comporter :

- Une indication explicite de l'inactivité.
- Un compte à rebours de cinq minutes.
- Un bouton « Maintenir le salon ouvert » sur les interfaces permettant une interaction.

## 13.3. Maintien du salon

Tous les joueurs doivent pouvoir maintenir le salon ouvert.

Lorsqu'un joueur confirme le maintien du salon :

- Le compte à rebours est annulé.
- Le compteur d'inactivité est réinitialisé.
- Un nouveau délai de quinze minutes commence.

## 13.4. Exceptions

| Situation | Fermeture automatique |
|---|---|
| Salon d'attente inactif | Oui |
| Partie terminée sans interaction | Oui |
| Partie en cours avec interactions | Non |
| Phase de jeu ne nécessitant pas d'interactions | Non |
| Partie en pause avec des joueurs connectés | Non |
| Tous les appareils déconnectés | Oui, après quinze minutes |

Les moteurs de jeu doivent pouvoir signaler les phases pendant lesquelles aucune interaction numérique n'est attendue.

## 13.5. Conséquences de la fermeture

La fermeture définitive du salon doit entraîner :

- L'invalidation du code du salon.
- L'invalidation du QR code.
- L'invalidation des liens d'invitation.
- La fermeture des sessions temporaires.
- La libération des ressources techniques associées.

La fermeture du salon ne doit pas faire perdre le temps restant d'un pass valide.

---

# 14. Gestion des droits d'accès et des pass

## 14.1. Indépendance commerciale

Le moteur multijoueur ne doit pas dépendre directement d'un modèle commercial unique.

L'infrastructure doit pouvoir prendre en charge, selon les offres retenues :

- Des jeux gratuits.
- Des démonstrations.
- Des achats individuels.
- Des packs de jeux.
- Des pass temporaires.

## 14.2. Pass soirée

Le modèle envisagé repose notamment sur un pass soirée valable pendant vingt-quatre heures.

Son prix indicatif est de 10 €, sans constituer un tarif définitif.

## 14.3. États du pass

| État | Description |
|---|---|
| Non activé | Pass acheté mais non utilisé |
| Actif | Période d'utilisation commencée |
| Expiré | Période d'utilisation terminée |

## 14.4. Activation

La durée de validité ne doit pas commencer au moment de l'achat.

Elle doit commencer lors de la création effective du premier salon utilisant le pass.

Un utilisateur doit donc pouvoir acheter un pass à l'avance et l'activer ultérieurement.

Une confirmation doit être présentée avant la première activation.

## 14.5. Durée de validité

Le pass soirée reste actif pendant vingt-quatre heures consécutives à partir de son activation.

Les événements suivants ne doivent pas réinitialiser sa durée :

- Fermeture d'un salon.
- Création d'un nouveau salon.
- Changement de jeu.
- Pause d'une partie.
- Transfert du statut d'hôte.
- Déconnexion du propriétaire.

## 14.6. Utilisation simultanée

Un pass ne doit autoriser qu'un seul salon actif à la fois.

Il doit permettre de lancer plusieurs parties successives pendant sa période de validité, dans la limite des jeux auxquels il donne accès.

## 14.7. Départ du propriétaire

Le propriétaire du pass doit pouvoir transférer le statut d'hôte à un autre joueur.

Les participants restants doivent pouvoir continuer à utiliser les droits associés au salon pendant la durée restante du pass.

La propriété du pass reste associée à son acheteur.

Le propriétaire ne doit pas pouvoir exploiter simultanément le même pass dans un autre salon.

## 14.8. Expiration pendant une partie

Une partie commencée avant l'expiration du pass doit pouvoir se terminer normalement.

Exemple :

- Début de partie à 19 h 40.
- Expiration du pass à 20 h 00.
- Fin normale de la partie à 20 h 15.

La partie ne doit pas être interrompue à 20 h 00.

Les fonctionnalités de pause et de reprise doivent rester disponibles.

En revanche, aucune nouvelle partie ne doit pouvoir être lancée après l'expiration du pass.

Le système doit empêcher qu'une partie soit artificiellement réinitialisée ou prolongée afin de contourner cette restriction.

## 14.9. Paiements

La validation des droits commerciaux doit être effectuée côté serveur.

L'infrastructure doit anticiper :

- Les paiements réussis.
- Les paiements échoués.
- Les remboursements.
- Les contestations de paiement.
- La récupération des achats.

Les coordonnées bancaires ne doivent pas être directement stockées par la plateforme.

---

# 15. Synchronisation et latence

## 15.1. Communication en temps réel

Le serveur doit assurer une communication bidirectionnelle en temps réel entre les différents appareils.

Les événements doivent être synchronisés entre :

- La télévision.
- Les smartphones des joueurs.
- L'interface d'administration.
- Le moteur de jeu.

## 15.2. Gestion des événements

Le système doit anticiper :

- Les actions simultanées.
- Les événements reçus en retard.
- Les événements reçus plusieurs fois.
- Les doubles pressions accidentelles.
- Les pertes temporaires de connexion.
- Les différences de latence entre participants.

## 15.3. Chronomètres

Les chronomètres doivent être déterminés par le serveur.

Les interfaces clientes doivent afficher un état synchronisé.

Les mises en pause et reprises doivent préserver le temps restant.

## 15.4. Équité

Les jeux reposant sur la rapidité doivent disposer d'une stratégie d'arbitrage prenant en compte les différences de latence.

La compensation de la latence ne doit pas introduire de possibilité de triche.

La stratégie exacte devra être définie selon les mécaniques des jeux concernés.

## 15.5. Reconnexion

Lorsqu'un appareil retrouve sa connexion, il doit récupérer l'état actuel de la session.

Les actions obsolètes ou incompatibles avec cet état doivent être rejetées.

---

# 16. Calcul des scores et sécurité du moteur

## 16.1. Autorité du serveur

Les résultats du jeu doivent être calculés et validés côté serveur.

Cela concerne notamment :

- Les scores.
- Les points.
- Les réponses.
- Les votes.
- Les tirages aléatoires.
- L'attribution des rôles.
- La distribution des cartes.
- Les chronomètres.
- Les conditions de victoire.
- Les autorisations de jeu.

## 16.2. Validation des actions

Les interfaces clientes doivent transmettre des demandes d'action et non des résultats faisant autorité.

Le serveur doit vérifier que chaque action est :

- Autorisée.
- Compatible avec l'état actuel du jeu.
- Effectuée par le bon participant.
- Conforme aux règles du jeu.
- Réalisée pendant une phase autorisant cette action.

Les actions invalides doivent être rejetées.

## 16.3. Protection contre les abus

Le système doit intégrer des protections contre :

- La modification frauduleuse des scores.
- L'usurpation d'identité.
- La manipulation des permissions.
- La répétition automatisée des actions.
- Le contournement des restrictions commerciales.
- L'exploitation des connexions multiples.

---

# 17. Confidentialité des informations de jeu

## 17.1. Informations publiques

La télévision doit uniquement recevoir les informations destinées à l'ensemble des participants.

Cela peut comprendre :

- Les instructions communes.
- Les scores publics.
- Les chronomètres.
- Les résultats publics.
- La progression collective.

## 17.2. Informations privées

Les smartphones doivent recevoir uniquement les informations auxquelles leurs utilisateurs sont autorisés à accéder.

Cela peut comprendre :

- Les rôles secrets.
- Les cartes personnelles.
- Les réponses individuelles.
- Les objectifs confidentiels.
- Les informations propres à une équipe.

## 17.3. Séparation des données

Une information confidentielle ne doit pas être simplement masquée visuellement.

Elle ne doit pas être transmise aux appareils non autorisés.

L'inspection du code client ou des communications réseau ne doit pas permettre de découvrir les informations privées des autres participants.

## 17.4. Duplication d'écran

Les méthodes de diffusion reposant sur une duplication complète de l'écran du smartphone doivent être utilisées avec prudence.

Elles ne doivent pas exposer les informations confidentielles d'un joueur sur la télévision.

Lorsque cette séparation est impossible, la méthode de diffusion concernée doit être signalée comme incompatible avec le jeu sélectionné.

---

# 18. Interfaces et affichage

## 18.1. Interface télévision

L'interface télévision doit être conçue pour un affichage collectif à distance.

Elle doit notamment prendre en charge :

- Le format paysage.
- Le ratio 16:9.
- Les différentes résolutions courantes.
- La lisibilité depuis plusieurs mètres.
- Des marges de sécurité adaptées aux téléviseurs.
- Des éléments graphiques suffisamment grands.
- Des indications visuelles explicites.

## 18.2. Interface smartphone

L'interface individuelle doit être responsive.

Elle doit notamment anticiper :

- Les différentes tailles d'écran.
- Les smartphones et tablettes.
- Les encoches et zones réservées au système.
- Les barres de navigation.
- Les changements d'orientation.
- Les différences de performances matérielles.

Le mode portrait constitue l'orientation par défaut envisagée.

Les jeux pourront définir une orientation différente si nécessaire.

## 18.3. Accessibilité

Les interfaces doivent privilégier :

- Des contrastes suffisants.
- Des textes lisibles.
- Des zones tactiles adaptées.
- Des informations ne reposant pas exclusivement sur les couleurs.
- Des alternatives visuelles aux informations sonores.
- Une limitation des animations lorsque cela est nécessaire.

---

# 19. Gestion sonore

## 19.1. Source sonore principale

La télévision doit constituer la principale source sonore collective.

Elle doit notamment diffuser :

- Les musiques d'ambiance.
- Les narrations.
- Les effets sonores collectifs.
- Les comptes à rebours.
- Les annonces communes.

## 19.2. Smartphones

Les smartphones peuvent diffuser des informations individuelles lorsque le jeu le nécessite, à condition de préserver leur confidentialité.

Les vibrations peuvent être utilisées comme confirmation tactile lorsque cette fonctionnalité est disponible.

## 19.3. Synchronisation sonore

Les contenus sonores associés au jeu doivent être compatibles avec le système de pause et de reprise.

Les restrictions de lecture automatique imposées par les navigateurs doivent être prises en compte.

---

# 20. Architecture multijeux

## 20.1. Infrastructure commune

Chaque nouveau jeu doit pouvoir exploiter les fonctionnalités communes de la plateforme :

- Création et administration des salons.
- Identification des joueurs.
- Diffusion télévision.
- Gestion des connexions.
- Pause et reprise.
- Sécurité.
- Droits d'accès.
- Synchronisation.
- Gestion des interruptions.

## 20.2. Moteurs spécifiques

Chaque jeu doit disposer de son propre ensemble de règles.

Il doit notamment pouvoir déclarer :

| Paramètre | Responsabilité |
|---|---|
| Nombre minimal de joueurs | Conditions de lancement et de continuation |
| Nombre maximal de joueurs | Capacité de la partie |
| Composition des équipes | Organisation des participants |
| Rôles | Attribution et confidentialité |
| Conditions de victoire | Résolution du jeu |
| Abandon | Conséquences du départ |
| Joueurs éliminés | Participation restante |
| Arrivée tardive | Autorisation d'intégration |
| Remplacement | Conditions de substitution |
| Chronomètres | Gestion des phases |
| Informations publiques | Données destinées à la télévision |
| Informations privées | Données destinées aux joueurs |
| Reprise | Participants nécessaires |
| Inactivité | Phases dispensées d'interactions |

## 20.3. Arrivée de nouveaux joueurs

L'intégration de nouveaux participants doit être possible dans le salon d'attente, sous réserve des paramètres de sécurité.

L'intégration pendant une partie doit dépendre des règles du jeu concerné.

La récupération d'une session existante ne doit pas être assimilée à l'arrivée d'un nouveau joueur.

## 20.4. Versionnement

Une partie commencée avec une version spécifique d'un moteur de jeu doit pouvoir se terminer avec cette même version.

Les mises à jour ne doivent pas modifier les règles d'une partie déjà commencée.

---

# 21. Résilience de l'infrastructure

## 21.1. Conservation des états

L'état des salons et des parties doit être conservé de manière à permettre la récupération après une interruption.

Les données nécessaires doivent être persistées selon une stratégie adaptée à leur importance.

## 21.2. Incidents serveur

Le système doit anticiper :

- Les redémarrages.
- Les interruptions d'hébergement.
- Les pertes de connexion à la base de données.
- Les surcharges.
- Les erreurs dans les moteurs de jeu.
- Les mises à jour de la plateforme.

Lorsque la continuation immédiate est impossible, les actions doivent être suspendues et les utilisateurs informés.

La récupération des parties doit être privilégiée lorsqu'elle est techniquement possible.

## 21.3. Déploiements

Les mises à jour de la plateforme ne doivent pas interrompre inutilement les parties actives.

Une stratégie de déploiement compatible avec les connexions persistantes et les sessions en cours devra être définie.

## 21.4. Gestion de la charge

L'infrastructure doit pouvoir évoluer en fonction du nombre de salons simultanés.

En cas de surcharge, la création de nouvelles parties pourra être temporairement limitée afin de préserver les parties existantes.

---

# 22. Protection des données personnelles

## 22.1. Principe général

La plateforme doit appliquer un principe strict de minimisation des données.

Seules les données indispensables au fonctionnement, à la sécurité et aux obligations commerciales ou légales doivent être traitées.

## 22.2. Joueurs invités

Les invités ne doivent pas être obligés de fournir :

- Leur identité réelle.
- Une adresse e-mail.
- Un numéro de téléphone.
- Une adresse postale.
- Une géolocalisation.
- Un profil public.

La création d'un pseudonyme et les informations techniques nécessaires à leur session doivent suffire pour participer.

## 22.3. Acheteurs

Les données relatives aux acheteurs doivent être limitées aux besoins d'identification, de gestion des achats, de facturation et de sécurité.

Les données commerciales doivent rester séparées des permissions d'administration des salons.

## 22.4. Conservation

Les données temporaires doivent être supprimées lorsqu'elles ne sont plus nécessaires.

Aucune collecte superflue ne doit être intégrée à la plateforme.

---

# 23. Technologies envisagées

Les technologies suivantes constituent une orientation technique et non une obligation définitive.

| Composant | Technologie envisagée |
|---|---|
| Interface web | React / Next.js |
| Interface télévision | HTML, CSS et JavaScript |
| Serveur multijoueur | Node.js |
| Communication temps réel | WebSocket / Socket.IO |
| Base de données | PostgreSQL |
| Gestion des états distribués | Redis, si nécessaire |
| Diffusion Google Cast | Custom Web Receiver |
| Maintien de l'écran éveillé | Screen Wake Lock API |
| Détection de visibilité | Page Visibility API |
| Partage des invitations | Web Share API |
| Paiements | Prestataire de paiement sécurisé, par exemple Stripe |

Le choix définitif des technologies devra prendre en compte les contraintes de compatibilité, de performances, de maintenance et d'hébergement.

Le serveur multijoueur devra disposer d'un environnement d'hébergement adapté aux connexions persistantes.

---

# 24. Tests et validation technique

## 24.1. Tests de diffusion

- Google Cast sur Freebox Pop.
- Diffusion depuis un smartphone Android.
- Diffusion depuis un iPhone.
- Chromecast et Google TV.
- Décodeurs compatibles des autres opérateurs.
- Navigateurs Smart TV.
- Solutions de diffusion alternatives.
- Reconnexion de la télévision.
- Changement de méthode de diffusion.

## 24.2. Tests multijoueurs

- Création d'un salon.
- Connexion par QR code.
- Connexion par code manuel.
- Connexion par invitation.
- Plusieurs joueurs sur un même réseau.
- Joueurs utilisant des réseaux différents.
- Synchronisation des chronomètres.
- Actions simultanées.
- Reconnexion après interruption.
- Ouverture de plusieurs onglets.

## 24.3. Tests des interruptions

- Verrouillage manuel du smartphone.
- Mise en arrière-plan.
- Appel téléphonique interrompant le navigateur.
- Fermeture accidentelle du navigateur.
- Perte de connexion.
- Pause manuelle.
- Plusieurs interruptions simultanées.
- Reprise collective.
- Annulation d'une confirmation de reprise.
- Déconnexion de la télévision.

## 24.4. Tests de gestion des salons

- Transfert volontaire du statut d'hôte.
- Disparition de l'hôte pendant trois minutes.
- Tentatives simultanées de récupération du statut.
- Retour de l'ancien hôte.
- Départ volontaire d'un joueur.
- Abandon empêchant la continuation du jeu.
- Déclenchement de l'avertissement après dix minutes.
- Maintien du salon ouvert.
- Réinitialisation du compteur d'inactivité.
- Fermeture après quinze minutes.
- Conservation d'un salon en pause.

## 24.5. Tests de sécurité

- Génération et unicité des codes.
- Tentatives répétées de saisie.
- Blocage après trois échecs.
- Cooldown de trente secondes.
- Protection par PIN.
- Approbation et refus des joueurs.
- Verrouillage du salon.
- Expiration des invitations.
- Usurpation de session.
- Manipulation des scores.
- Accès non autorisé aux informations privées.

## 24.6. Tests commerciaux

- Achat anticipé d'un pass.
- Activation lors de la création du premier salon.
- Expiration après vingt-quatre heures.
- Utilisation de plusieurs jeux successifs.
- Blocage des utilisations simultanées.
- Transfert du statut d'hôte.
- Départ du propriétaire du pass.
- Expiration pendant une partie.
- Interdiction de lancer une nouvelle partie après expiration.

---

# 25. Paramètres de référence

| Paramètre | Valeur |
|---|---|
| Longueur du code de salon | 6 chiffres |
| Longueur du PIN facultatif | 4 chiffres |
| Tentatives infructueuses avant blocage | 3 |
| Durée du blocage | 30 secondes |
| Délai de récupération de l'hôte | 3 minutes |
| Inactivité avant avertissement | 10 minutes |
| Durée de l'avertissement | 5 minutes |
| Inactivité avant fermeture | 15 minutes |
| Compte à rebours de reprise | 3 secondes, proposé |
| Durée du pass soirée | 24 heures |
| Prix indicatif du pass soirée | 10 €, non définitif |
| Activation du pass | Création du premier salon |
| Expiration en cours de partie | Fin de partie autorisée |
| Nombre de salons simultanés par pass | 1 |
| Nombre d'hôtes actifs par salon | 1 |
| Unicité des pseudonymes | Par salon |
| Expiration des invitations | Fermeture du salon |
| Installation obligatoire pour les invités | Non |
| Compte obligatoire pour les invités | Non |
| Reprise collective | Confirmation de tous les joueurs nécessaires |

---

# 26. Éléments restant à valider

Les exigences fonctionnelles principales sont définies. Les éléments suivants nécessitent encore des investigations ou des validations techniques :

- Compatibilité réelle des téléviseurs et décodeurs.
- Lancement de Google Cast depuis iOS.
- Méthodes alternatives de diffusion compatibles avec les informations privées.
- Fiabilité de la détection des interruptions selon les navigateurs.
- Délais de détection des pertes de connexion.
- Compensation de la latence dans les jeux de rapidité.
- Procédure sécurisée de récupération sur un autre smartphone.
- Stratégie de persistance et de récupération après une panne serveur.
- Hébergement et capacité de montée en charge.
- Encadrement des prolongations abusives après expiration d'un pass.
- Durées précises de conservation des données techniques.
- Conditions commerciales définitives des différentes offres.
- Validation des technologies retenues.
- Validation du compte à rebours de trois secondes avant reprise.
- Validation du mode de confidentialité par défaut.

Ces éléments ne remettent pas en cause les règles fonctionnelles établies. Ils devront être traités au cours de la conception détaillée et du développement.

---

# 27. Périmètre du premier prototype

Le premier prototype devra permettre de vérifier la faisabilité de l'infrastructure commune sans nécessiter le développement préalable d'un jeu complet.

Il devra notamment permettre de :

1. Créer un salon depuis un smartphone.
2. Connecter une télévision.
3. Afficher un QR code et un code de salon.
4. Connecter plusieurs smartphones.
5. Synchroniser une interaction collective simple.
6. Déclencher une pause manuelle ou automatique.
7. Confirmer collectivement la reprise.
8. Déconnecter et reconnecter un joueur.
9. Transférer le statut d'hôte.
10. Vérifier la sécurité des accès au salon.

La validation de ce prototype constituera le premier jalon technique du projet, avant le développement des véritables moteurs de jeu.

---

**Fin du cahier des charges — Version 1.0**

