# Banque de Quiz Sabotage

## Sélection active

Le serveur charge 48 QCM dans `apps/server/src/engine/quiz-questions.ts`. Chaque entrée contient les deux formulations FR et EN, quatre propositions alignées et le même indice de bonne réponse dans les deux langues. Les identifiants sont stables et la source Wikidata figure sur chaque entrée.

Les faits structurés de [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) sont sous CC0. Les formulations du jeu ont été écrites à partir des relations suivantes.

| Thème | Nombre | Fait utilisé |
| --- | ---: | --- |
| Géographie | 23 | [P36](https://www.wikidata.org/wiki/Property:P36), pays et capitale |
| Chimie | 17 | [P246](https://www.wikidata.org/wiki/Property:P246), élément et symbole |
| Cinéma | 8 | [P57](https://www.wikidata.org/wiki/Property:P57), film et réalisation |

Une partie conserve quatre questions. Le serveur choisit les trois premiers thèmes sans répétition, puis tire la quatrième question parmi toutes les entrées restantes. Le tirage est commun à tous les joueurs. Une nouvelle partie peut retrouver des questions de la précédente. Les tests exécutés avec NODE_ENV=test utilisent une sélection reproductible. Les positions des réponses restent mélangées.

## Import ultérieur

Les données de travail restent à part. Aucun appel réseau, import PostgreSQL ou transfert de la banque complète aux joueurs pendant la partie. Les 327 QCM générés depuis Wikidata incluent les 48 retenus. Les variantes IT, ES, DE et JA attendent une relecture avant activation.

Les [données Open Trivia DB](https://opentdb.com/api_config.php) sont sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Conserver le crédit aux contributeurs, les liens, l’historique des modifications et la même licence pour les adaptations partagées. Séparer les vrai/faux du format à quatre choix, vérifier les réponses, les traductions et la portée culturelle avant toute inclusion. La langue d’une question ne détermine pas sa portée culturelle.

## Portée culturelle du tirage

Le serveur filtre la banque avant tout tirage. Seules les questions approuvées avec une version disponible dans la langue du salon sont admissibles. La portée `international` permet toutes les langues validées. Une portée absente ou nulle bloque la diffusion. Une question locale exige à la fois le marché du salon et sa langue associée (FR en français, US ou GB en anglais). Une traduction conserve la portée du sujet, y compris si la référence locale apparaît dans les choix.

La commande hôte `locale` accepte le champ facultatif `market`. Son omission rétablit le mode international. Une modification du marché réinitialise les votes. Le pays ne se déduit ni de la langue ni de la position des participants. Le sélecteur actuel de langue seul garde les salons en mode international. Les 48 questions publiées sont internationales. Le choix du marché dans l’interface pourra accompagner la publication des premiers lots locaux.

Les suggestions de classement automatique restent en attente de relecture. Examiner les références culturelles de la question et de chaque proposition avant approbation. Vérifier notamment les émissions, célébrités locales, championnats et expressions. Un film américain diffusé dans le monde peut relever du catalogue international.
