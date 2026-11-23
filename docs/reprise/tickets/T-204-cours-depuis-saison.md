# T-204 — Types de cours de l'inscription tirés de la saison active

| Champ | Valeur |
|---|---|
| Statut | **Code intégré (merge T-203+T-204) — ⏳ reste à tester en navigateur (Live Server)** |
| Lot | 2 — gestion |
| Type | 🤖 agent |
| Taille | S |
| Dépend de | T-203 |
| Branche | `t-204-cours-saison` |
| Migration réservée | — |
| Constat d'origine | F4 — cotisation à 0 € silencieuse |

## Contexte
Les options de cours du formulaire d'inscription (`gestion/inscription.html`, `<select data-field="coursType">`) et de l'ajout d'adhérent (`COURS_OPTIONS` dans `adherent.js`) sont écrites en dur : Baby, Enfant, Adulte, Self-Defense.

Si la saison active n'a pas de cours de l'un de ces types, `CSBTarifs.cotisationBase` (`tarifs.js`) se rabat sur l'ancien barème, qui ne connaît pas `Baby`. Résultat : un cours Baby compté à 0 €, ou des tarifs de 2022 pour les autres, sans aucune erreur.

## Tâches
1. Construire les options des deux formulaires à partir des lignes `cours` de la saison active qui ont un `cours_type` : une option par type, libellé `cours.libelle`, ordre `position`.
2. `tarifs.js` : quand `config.cotisations` existe mais ne contient pas le type demandé, **ne plus** utiliser l'ancien barème. Renvoyer une ligne marquée `inconnu: true`, et faire remonter `detail.erreurs`. Les appelants bloquent la soumission et affichent « Tarif introuvable pour le cours X : contactez le club ».
3. Garder l'ancien barème uniquement quand aucune config dynamique n'existe (aucun `cotisations`).

## Critères d'acceptation
- [ ] DEV : supprimer le cours Baby de la saison active. L'option disparaît des deux formulaires, et un dossier existant avec Baby affiche une erreur explicite côté bureau au lieu de 0 €.
- [ ] Les 4 types présents : comportement et montants identiques à aujourd'hui.
- [ ] Les classes Tailwind générées en JS restent des littéraux.
