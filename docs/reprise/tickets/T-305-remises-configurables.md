# T-305 — Remises Pass'Sport et famille configurables par saison

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 3 — gestion |
| Type | 🤖 agent (exécution = 👤) |
| Taille | M |
| Dépend de | T-203 |
| Branche | `t-305-remises-saison` |
| Migration réservée | **0025** → `supabase/migrations/0025_saisons_remises.sql` |
| Constat d'origine | F8 |

## Contexte
La remise Pass'Sport (50 €, **change chaque année**), le barème famille (2 → 10 €, 3 → 30 €, 4 → 50 €, 5+ → 70 €) et le tarif bureau (37 €) sont des constantes de `DEFAULT_CONFIG` (`gestion/assets/js/tarifs.js`). La table `saisons` (0016) n'a pas de colonne pour eux.

## Tâches
1. Migration : ajouter à `saisons` les colonnes `remise_passsport integer not null default 5000`, `remises_famille jsonb not null default '{"2":1000,"3":3000,"4":5000,"5":7000}'` et `tarif_bureau integer not null default 3700`. Idempotente.
2. `tarifs.js`, `configFromCours(coursRows, saison)` : prendre ces valeurs de la saison, en restant compatible avec l'ancienne signature `(coursRows, tarifLicenceCents)`, ou mettre à jour tous les appelants (`inscription.js`, `adherent.js`, `membres.js`).
3. Éditeur de saison (`membres.js`) : champs en euros pour ces valeurs, avec validation (entiers ≥ 0, barème croissant).

## Critères d'acceptation
- [ ] DEV : passer le Pass'Sport à 60 € dans la saison active modifie immédiatement le récapitulatif de l'inscription et le calcul côté bureau.
- [ ] Sans modification, les montants restent identiques à aujourd'hui.
