# T-202 — Montants fiables : garde à l'INSERT des dossiers et PDF sur montants réels

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 2 — sécurisation gestion |
| Type | 🤖 agent (exécution = 👤) |
| Taille | M |
| Dépend de | T-201 |
| Branche | `t-202-montants-fiables` |
| Migration réservée | **0023** → `supabase/migrations/0023_dossiers_garde_montant.sql` |
| Constat d'origine | C4 — sécurité |

## Contexte
- À l'inscription, c'est la **famille** qui insère le dossier avec `montant_total` et `detail_calcul`, deux valeurs calculées côté navigateur.
- « Soldé » signifie que la somme encaissée est ≥ `montant_total`. Les paiements sont saisis par le bureau seul.
- L'**attestation** (`gestion/assets/js/pdf.js`, `attestation()`) imprime `detail_calcul.total`.
- La **facture** imprime `snapshot.detail.total`, recopié de `detail_calcul` par `emettre_facture`, au lieu de `factures.montant`.

Scénario d'abus : un dossier inséré avec `montant_total = 0` et `detail_calcul.total = 50000` est immédiatement « Soldé », et l'attestation CE/CAF indique « a réglé la somme de 500 € ».

## Tâches
1. **Migration 0023** :
   - trigger `BEFORE INSERT` sur `dossiers`, pour tout non-bureau :
     - `statut := 'Incomplet'` et `mode_paiement := 'au_club'` ;
     - exception si `montant_total <= 0` ou si `montant_total <> (detail_calcul->>'total')::int` ;
   - `create or replace function public.emettre_facture` (reprendre 0013 à l'identique) en ajoutant le refus quand `montant_total <= 0`.
2. `pdf.js` :
   - `facture()` : le total affiché = `fac.montant` (source qui fait foi). Si la somme des lignes du snapshot diffère, afficher quand même les lignes, mais le total reste `fac.montant` ;
   - `attestation(ctx)` : nouveau champ obligatoire `ctx.montantEncaisse` (centimes). Le texte « a réglé la somme de … » l'utilise.
3. `gestion/assets/js/adherent.js` :
   - `estSolde(d)` exige `d.montant_total > 0` ;
   - l'appel à `CSBPdf.attestation` passe `montantEncaisse: encaisseDe(d.id)`.
   - Côté bureau (`membres.js`), si une attestation y est générée, même traitement.
4. Documenter en en-tête la limite restante : la garde vérifie la **cohérence** entre `montant_total` et `detail_calcul`, pas l'**exactitude** du calcul. Le contrôle reste humain (le bureau) jusqu'au calcul serveur (T-304/T-402).

## Critères d'acceptation
- [ ] DEV, rôle adhérent : un insert de dossier `{montant_total:0, detail_calcul:{total:0}}` échoue ; `{montant_total:1000, detail_calcul:{total:50000}}` échoue ; un insert cohérent passe et est relu en `Incomplet`.
- [ ] L'inscription en ligne normale fonctionne toujours (DEV).
- [ ] Le montant de l'attestation = la somme encaissée. Le total de la facture = `factures.montant`.
- [ ] `emettre_facture` sur un dossier à 0 € renvoie une erreur explicite.
