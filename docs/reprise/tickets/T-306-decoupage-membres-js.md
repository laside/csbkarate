# T-306 — Découper `membres.js` en modules (sans bundler)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 3 — maintenabilité |
| Type | 🤖 agent |
| Taille | M |
| Dépend de | T-301, T-303 (pour éviter les conflits) ; aucune autre branche ne touche `membres.js` pendant ce temps |
| Branche | `t-306-decoupage-membres` |
| Migration réservée | — |
| Constat d'origine | `membres.js` fait environ 2 040 lignes (liste, dossier, paiements, admins, saisons, profil) |

## Tâches
1. Découper par domaine, en scripts classiques chargés en `defer` dans l'ordre et partageant un espace de noms `window.CSBBureau` (état + helpers) :
   - `bureau-core.js` : état, chargement, `esc`, formats ;
   - `bureau-liste.js` : tableau, filtres, pagination, export CSV, sélection multiple ;
   - `bureau-dossier.js` : modale famille, pièces, validation, paiements, facture ;
   - `bureau-admins.js` : rôles ;
   - `bureau-saisons.js` : saisons et cours ;
   - `bureau-profil.js`.
2. **Refactor pur** : aucun changement de comportement, ni de texte, ni de classe CSS.
3. Aucun module ES nécessaire. S'il en faut, le justifier, car `supabase.js` est déjà un module.

## Critères d'acceptation
- [ ] Aucun fichier de plus de 600 lignes.
- [ ] Tour complet de l'Espace Bureau sur DEV, identique avant et après (liste de contrôle des actions jointe à la PR).
- [ ] Zéro erreur console.
