# T-203 — Saison dynamique partout

| Champ | Valeur |
|---|---|
| Statut | **Code intégré (merge T-203+T-204) — ⏳ reste à tester en navigateur (Live Server)** |
| Lot | 2 — gestion |
| Type | 🤖 agent |
| Taille | S |
| Dépend de | T-103 |
| Branche | `t-203-saison-dynamique` |
| Migration réservée | — |
| Constat d'origine | F2 — bloquant pour les inscriptions 2027-2028 |

## Contexte
Plusieurs valeurs de saison sont codées en dur :
- `gestion/assets/js/membres.js` : `const SAISON = '2026-2027'`, utilisée pour étiqueter les dossiers créés par le bureau (`createDossier`) et pour le repli sur la table `tarifs` ;
- `gestion/assets/js/inscription.js` : `ANNEE_RENTREE = 2026` (âge au 1er septembre : self-défense ≥ 13 ans, mineurs) ;
- `gestion/assets/js/adherent.js` : `ANNEE_RENTREE = 2026` (même calcul).

La saison active est lisible via `CSBSaisons.loadActive()`, qui renvoie `{ saison: { label, date_debut, … }, cours }`.

## Tâches
1. Ajouter dans `saisons.js` (fichier **miroir** : modifier les deux copies à l'identique) un helper pur `CSBSaisons.anneeRentree(saison)` :
   - année de `date_debut` si elle est renseignée ;
   - sinon le premier nombre à 4 chiffres du `label` ;
   - sinon `null`.
2. `inscription.js` et `adherent.js` : `ANNEE_RENTREE` vient de la saison active.
   - Si aucune saison n'est active, on affiche « Inscriptions fermées » et on bloque la soumission, au lieu de calculer silencieusement sur 2026.
3. `membres.js` :
   - `SAISON` est remplacée par le libellé de la saison active ;
   - `createDossier` est refusé, avec un message clair, s'il n'y a pas de saison active ;
   - le repli sur la table `tarifs` utilise le même libellé.

## Critères d'acceptation
- [ ] `grep -rn "2026" gestion/assets/js` ne renvoie plus que des commentaires ou des exemples.
- [ ] DEV : créer et activer une saison `2027-2028` (date de début 01/09/2027). Une naissance au 15/03/2014 donne alors **13 ans** et la self-défense est **acceptée**, alors que la valeur codée en dur (2026) donnait 12 ans et la refusait. Un dossier créé par le bureau porte bien le libellé `2027-2028`.
- [ ] Sans saison active : inscription bloquée avec un message explicite, aucune erreur console.
