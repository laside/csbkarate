# T-110 — SEO et partage : meta, OG, favicon, robots, sitemap, `noindex` sur la gestion

| Champ | Valeur |
|---|---|
| Statut | **Fait — mergé sur `main` le 29/11/2026 (PR #52, merge `58da543`)** : meta/OG/Twitter uniques 8 pages, favicon + apple-touch + og-image, robots/sitemap site, noindex gestion, JSON-LD accueil. Vérifié en prod : sitemap/robots 200, noindex servi sur gestion.csbkarate.com. Rapport : `docs/reprise/pr/T-110.md`. Reste : recette Lighthouse preview |
| Lot | 1 — vitrine |
| Type | 🤖 agent |
| Taille | M |
| Dépend de | T-105 ; domaine public de T-104 (placeholder `https://DOMAINE` accepté en attendant) |
| Branche | `t-110-seo` |
| Migration réservée | — |
| Constat d'origine | Mise en ligne publique |

## Tâches
1. Sur chaque page de `site/`, dans le `<head>` :
   - `<html lang="fr">` ;
   - un `<title>` unique (« Page — CSB Karaté Brétigny ») ;
   - `<meta name="description">` (150–160 caractères, contenu réel de la page) ;
   - `<link rel="canonical">` ;
   - Open Graph : `og:title`, `og:description`, `og:url`, `og:image` (1200×630, dans `site/assets/photos/`, à créer à partir d'une photo existante du club), `og:type`, `og:locale=fr_FR` ;
   - `twitter:card=summary_large_image`.
2. Favicon (à partir du logo) + `apple-touch-icon` 180×180, référencés sur toutes les pages.
3. `site/robots.txt` (tout autorisé, avec la ligne `Sitemap:`) et `site/sitemap.xml` (les 8 pages, URL absolues).
4. Accueil : un bloc JSON-LD `SportsOrganization` (nom, ville, URL, logo). Pas d'adresse ni de téléphone tant que T-111 n'a pas fourni les données.
5. Gestion : `<meta name="robots" content="noindex, nofollow">` sur toutes les pages de `gestion/`, et `gestion/robots.txt` avec `Disallow: /`.

## Critères d'acceptation
- [ ] Chaque page de `site/` a un titre et une description uniques (vérifier avec `grep -c`).
- [ ] L'aperçu de lien (débogueur de partage d'un réseau social, ou extension d'aperçu OG) montre image, titre et description.
- [ ] Lighthouse SEO ≥ 90 sur l'accueil (mobile).
- [ ] Les pages de gestion répondent avec la meta `noindex`.
