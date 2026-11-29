# T-307 — En-têtes de sécurité (CSP) — optionnel

| Champ | Valeur |
|---|---|
| Statut | À faire — ⏳ attend la décision ADR-8 |
| Lot | 3 — sécurité (défense en profondeur) |
| Type | 🤝 mixte |
| Taille | S |
| Dépend de | ADR-8, T-302 (vitrine sans code admin), T-109 (CDN épinglés) |
| Branche | `t-307-csp` |
| Migration réservée | — |

## Contexte
Sans en-têtes HTTP, une injection de script éventuelle ne serait pas contenue. L'échappement `esc()` est en place partout, ce qui rend le risque faible. Les vrais en-têtes (`Content-Security-Policy`, `X-Frame-Options`, `Referrer-Policy`) demandent un **`vercel.json`** par projet, ce que CLAUDE.md interdit sans accord. L'alternative est une balise `<meta http-equiv="Content-Security-Policy">`, qui offre moins de possibilités (pas de `frame-ancestors`).

## Tâches (selon la décision)
1. Inventorier les origines nécessaires par appli :
   - Supabase (REST, Storage, Auth, Functions) ;
   - esm.sh, cdnjs, jsDelivr ;
   - Google Fonts ;
   - Vercel Insights.
2. Déplacer les scripts inline dans des fichiers : le snippet Tailwind du `<head>` et le JS inline de `competitions.html`. Sinon, utiliser des empreintes `sha256-`.
3. Option A (sans `vercel.json`) : `<meta>` CSP sur chaque page. Option B (avec accord) : un `vercel.json` par projet avec `headers`.
4. Commencer en mode observation si l'option B est retenue (`Content-Security-Policy-Report-Only`).

## Critères d'acceptation
- [ ] Zéro violation CSP dans la console, sur toutes les pages des deux applis.
- [ ] La CSP de la vitrine n'autorise que la lecture Supabase nécessaire.
