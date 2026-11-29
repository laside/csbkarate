# T-112 — Maintenir Supabase PROD éveillé (cron GitHub Actions)

| Champ | Valeur |
|---|---|
| Statut | **Code intégré (Mistral) — ⏳ créer les variables SUPABASE_PROD_URL / SUPABASE_PROD_PUBLISHABLE_KEY puis lancer à la main** |
| Lot | 1 — vitrine |
| Type | 🤖 agent (+ 👤 pour créer les variables du dépôt) |
| Taille | S |
| Dépend de | — |
| Branche | `t-112-keepalive` |
| Migration réservée | — |
| Constat d'origine | Pause du plan gratuit Supabase après ~7 jours sans activité |

## Contexte
Un projet Supabase gratuit se met en pause après environ une semaine sans requête. La vitrine afficherait alors son contenu statique de secours, et la gestion serait inutilisable. Vercel Cron demande un `vercel.json`, interdit sans accord : on passe donc par GitHub Actions, déjà utilisé pour la CSS.

## Tâches
1. Créer `.github/workflows/keepalive-supabase.yml` :
   - `schedule: cron '0 6 */3 * *'` (tous les 3 jours) + `workflow_dispatch` ;
   - un `curl -fsS` en GET sur `${{ vars.SUPABASE_PROD_URL }}/rest/v1/saisons?select=id&limit=1`, avec les en-têtes `apikey` et `Authorization: Bearer` alimentés par `${{ vars.SUPABASE_PROD_PUBLISHABLE_KEY }}`. La table `saisons` est en lecture publique ;
   - le job échoue si la réponse n'est pas 200, et GitHub prévient le propriétaire par email.
2. 👤 Créer les variables de dépôt (Settings > Secrets and variables > Actions > *Variables*) : `SUPABASE_PROD_URL`, `SUPABASE_PROD_PUBLISHABLE_KEY`.
3. Documenter en tête du fichier : **GitHub désactive les workflows planifiés après 60 jours sans activité sur le dépôt.** Il faut donc surveiller l'email d'avertissement de GitHub et réactiver le workflow si besoin.

## Critères d'acceptation
- [ ] Un lancement manuel (`workflow_dispatch`) réussit.
- [ ] Le fichier ne contient aucune clé en dur.
