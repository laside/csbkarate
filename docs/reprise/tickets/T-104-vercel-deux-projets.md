# T-104 — Vercel : deux projets, domaines, URL de redirection Auth

| Champ | Valeur |
|---|---|
| Statut | **Fait — 29/11/2026** (via MCP Vercel) : projet `csbkarate` = vitrine (Root Directory `site`, Ignored Build Step `git diff HEAD^ HEAD --quiet -- site`, domaines csbkarate.com + csbkarate.vercel.app vérifiés) ; nouveau projet `csbkarate-gestion` (Root Directory `gestion`, même Ignored Build Step, domaine `gestion.csbkarate.com` vérifié) ; redéploiement prod fait → csbkarate.com et gestion.csbkarate.com répondent 200 |
| Lot | 1 — vitrine |
| Type | 👤 humain (dashboards Vercel + Supabase) |
| Taille | S |
| Dépend de | T-103 (à enchaîner **tout de suite** après son merge) |
| Branche | — (sauf la petite PR de la tâche 5) |
| Migration réservée | — |
| Constat d'origine | ADR-1 |

## Tâches
1. **Projet Vercel existant = vitrine** : Settings > General > **Root Directory = `site`**. Settings > Git > **Ignored Build Step** : commande `git diff HEAD^ HEAD --quiet -- .` (pas de rebuild si rien n'a changé dans `site/`).
2. **Nouveau projet Vercel = gestion** : importer le même dépôt, avec **Root Directory = `gestion`**, la même commande Ignored Build Step, et **Web Analytics** activé.
3. **Domaines** :
   - vitrine = domaine public du club ;
   - gestion = sous-domaine `gestion.` du même domaine, ou à défaut l'URL `*.vercel.app` du projet.
4. **Supabase > Authentication > URL Configuration** : ✅ fait le 29/11 — Redirect URLs : `https://csbkarate.com/**`, `https://csbkarate.vercel.app/**`, `https://gestion.csbkarate.com/**`, `https://*.vercel.app/**`, `http://localhost:5500/**`, `http://127.0.0.1:5500/**` ; **Site URL = `https://gestion.csbkarate.com`** (les emails Auth concernent la gestion, ADR-3). Test API : `POST /auth/v1/recover` avec `redirect_to=https://gestion.csbkarate.com/...` → 200 (email envoyé). Le rejet d'un redirect_to non listé se fait au verify (clic) — test humain : cliquer le lien du mail reçu → arrivée sur la gestion.

   Site URL = domaine de la gestion, car les emails Auth (mot de passe oublié) concernent surtout la gestion.
5. Communiquer les URL définitives à l'intégrateur. Il ouvre une PR qui renseigne `SITE_URL` (dans `gestion/assets/js/main.js`), plus tard `GESTION_URL` côté site (T-403), et les URL absolues du sitemap (T-110).

## Critères d'acceptation
- [x] Un commit qui ne touche que `gestion/` ne redéploie pas la vitrine, et inversement. ✅ Ignored Build Step scopé par dossier (`-- site` / `-- gestion`) sur les 2 projets
- [x] Les deux URL de prod répondent. ✅ 29/11 : csbkarate.com → 200 (vitrine `site/`), gestion.csbkarate.com → 200. Le lien « mot de passe oublié » ramène bien sur la gestion ✅ prouvé dans les logs auth : `GET /auth/v1/verify?…&type=recovery&redirect_to=https://gestion.csbkarate.com` → `action:"login"` + **303** vers gestion.csbkarate.com (16:44:53). Les `otp_expired` suivants sont les re-clics sur un token à usage unique (ou le prefetch Gmail) — comportement normal.
