# T-304 — Dossier famille par saison, montant calculé côté serveur

| Champ | Valeur |
|---|---|
| Statut | À faire — ⏳ attend la décision ADR-7 |
| Lot | 3 — gestion |
| Type | 🤖 agent (spécification validée par 👤 + bureau) |
| Taille | L |
| Dépend de | ADR-7, T-202, T-305 (remises en base) |
| Branche | `t-304-dossier-famille` |
| Migration réservée | à attribuer par l'intégrateur (0027+) |
| Constat d'origine | F3 (remise famille limitée à un ajout) + fin de la limite C4 (montant calculé par le client) |

## Contexte
Aujourd'hui :
- chaque soumission d'inscription crée **un dossier** avec seulement les adhérents du formulaire, si bien que la remise famille ne porte pas sur tout le foyer ;
- l'ajout depuis l'Espace Famille ne crée **aucun** dossier ;
- le montant est calculé dans le navigateur (`tarifs.js`).

## Proposition à valider (ADR-7)
- **Un dossier par (famille, saison)**, contrainte `unique (famille_id, saison)`.
- Une RPC `public.recalculer_dossier(p_famille_id bigint, p_saison text)` (`SECURITY DEFINER`) qui calcule **en SQL** :
  - les cotisations : prix du `cours` de la saison + licence ; 37 € fixe si `membre_bureau` ;
  - la remise famille ;
  - le Pass'Sport.

  Elle écrit `montant_total` et `detail_calcul`. Elle est appelée par l'inscription, par l'ajout ou la suppression d'un adhérent, et par le bureau. Elle refuse de modifier un dossier déjà facturé (`factures`).
- Le **moteur JS `tarifs.js` reste**, pour l'affichage en direct. Un test de cohérence compare JS et SQL sur des cas types.
- Migration des dossiers existants : regrouper par (famille, saison) et garder les paiements. Plan détaillé à rédiger dans la PR.

## Critères d'acceptation (après validation)
- [ ] Une famille qui inscrit 1 enfant puis en ajoute un 2e a **un seul** dossier, avec la remise « 2 inscrits ».
- [ ] La famille ne peut plus écrire `montant_total` (insert ou update) : seule la RPC le fait.
- [ ] Mêmes totaux JS et SQL sur au moins 8 cas types (1 à 5 adhérents, Pass'Sport, membre du bureau, Baby).
