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
4. **Supabase > Authentication > URL Configuration**, dans *Redirect URLs* :
   - les deux domaines de prod, au format `https://…/**` ;
   - le motif des previews Vercel des deux projets ;
   - `http://127.0.0.1:5500/**` et `http://localhost:5500/**` (Live Server).

   Site URL = domaine de la gestion, car les emails Auth (mot de passe oublié) concernent surtout la gestion.
5. Communiquer les URL définitives à l'intégrateur. Il ouvre une PR qui renseigne `SITE_URL` (dans `gestion/assets/js/main.js`), plus tard `GESTION_URL` côté site (T-403), et les URL absolues du sitemap (T-110).

## Critères d'acceptation
- [ ] Un commit qui ne touche que `gestion/` ne redéploie pas la vitrine (vérifier dans la liste des déploiements Vercel), et inversement.
- [ ] Les deux URL de prod répondent. Le lien « mot de passe oublié » de la gestion ramène bien sur la gestion.
