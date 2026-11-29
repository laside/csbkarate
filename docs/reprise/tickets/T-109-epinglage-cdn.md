# T-109 — Épingler les versions des dépendances CDN

| Champ | Valeur |
|---|---|
| Statut | **Fait — mergé sur `main` le 29/11/2026 (PR #49, merge `b7e1986`)** : supabase-js@2.119.2 ×3, chart.js@4.6.2 + SRI, jsPDF 2.5.1 + SRI. Rapport : `docs/reprise/pr/T-109.md`. Reste : recette navigateur (radar, console, PDF DEV) à l'occasion |
| Lot | 1 — vitrine (et gestion) |
| Type | 🤖 agent |
| Taille | S |
| Dépend de | T-103 |
| Branche | `t-109-cdn-epingle` |
| Migration réservée | — |
| Constat d'origine | Robustesse et sécurité de la chaîne d'approvisionnement |

## Contexte
Dépendances chargées par CDN aujourd'hui :

| Dépendance | URL actuelle | Problème |
|---|---|---|
| supabase-js (`supabase.js` ×2, `supabase/functions/notify/index.ts`) | `https://esm.sh/@supabase/supabase-js@2` | Version flottante : une nouvelle 2.x arrive en prod sans aucun test |
| Chart.js (`site/wadoryu.html`) | `https://cdn.jsdelivr.net/npm/chart.js` | **Aucune** version : une future version majeure pourrait casser le radar |
| jsPDF (`gestion/assets/js/pdf.js`) | `cdnjs …/jspdf/2.5.1/…` | Épinglé, mais sans contrôle d'intégrité (SRI) |
| Tailwind CDN | `cdn.tailwindcss.com` | Local uniquement : ne pas toucher |

## Tâches
1. Épingler supabase-js sur une version **exacte** (`@2.x.y`, la plus récente 2.x au moment du ticket), dans les 3 fichiers. Les deux `supabase.js` restent identiques.
2. Chart.js : URL exacte du build UMD (`…/npm/chart.js@4.x.y/dist/chart.umd.min.js`), avec `integrity="sha384-…"` et `crossorigin="anonymous"`.
3. jsPDF : ajouter l'empreinte SRI. Si le chargement se fait par script injecté (lazy-load), positionner `script.integrity` et `script.crossOrigin`.
4. esm.sh ne permet pas vraiment de SRI pour un module ES (sous-imports). Le documenter en commentaire et se contenter de l'épinglage.
5. Récupérer les empreintes depuis la source officielle (cdnjs / jsDelivr). Ne pas les calculer « de mémoire ».

## Critères d'acceptation
- [ ] Aucune URL CDN sans version exacte, hors Tailwind local.
- [ ] Le radar de `wadoryu.html` s'affiche, la connexion Supabase fonctionne sur les deux applis, et une attestation PDF se génère (DEV).
- [ ] Zéro erreur console, en particulier aucune erreur d'intégrité.
