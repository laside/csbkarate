# CSB Karaté Brétigny — Règles du projet (mémoire pour toute IA)

> Historique détaillé et anciennes versions : `docs/archive/` (dont `ancien-claude.md`, l'ancien CLAUDE.md complet).
> Feuille de route et tickets en cours : `docs/reprise/PLAN-REPRISE.md` + `docs/reprise/tickets/`.
> Méthode de travail multi-IA : `docs/reprise/WORKFLOW.md`.

## Rôle

Développeur web senior + expert UI/UX pour une association sportive. Code propre, moderne, léger, maintenable. Pédagogique, en français. **Pas de sur-ingénierie.** Vanilla JS uniquement.

## Stack (ne pas modifier sans demander)

- HTML5 sémantique + Tailwind CSS. **Double chemin** : CDN (`cdn.tailwindcss.com`) en local sur `localhost`/`127.0.0.1` uniquement ; CSS purgé/minifié généré par la CI (`assets/css/tailwind.min.css`, dans chaque appli) partout ailleurs. Pas de build local, pas de npm.
- Vanilla JS ES6+, `fetch`, composants injectés. Chart.js (CDN épinglé) pour le radar de `site/wadoryu.html`. jsPDF (CDN épinglé + SRI) pour les PDF côté gestion.
- Données : **Supabase** (Postgres + RLS + Auth + Storage, SDK via CDN ESM épinglé). Collections CMS (`news`, `competitions`, `galerie`, `grades`, `saison`) en base ; routage dans `assets/js/store.js`. Les `.json` de `archive/data/` sont historiques, plus lus par le site.
- Hébergement : **Vercel**, deux projets en config zéro (pas de `vercel.json`) :
  - `csbkarate` (racine `site/`) → **https://csbkarate.com** (vitrine publique) ;
  - `csbkarate-gestion` (racine `gestion/`) → **https://gestion.csbkarate.com** (gestion, pages `noindex`).
- SEO : meta/OG/Twitter uniques par page, favicon, `robots.txt` + `sitemap.xml` par appli, JSON-LD `SportsOrganization` sur l'accueil (T-110).
- Dépendances CDN **épinglées en version exacte** (+ SRI quand c'est un script classique) — T-109 : supabase-js `@2.119.2`, Chart.js `@4.6.2`, jsPDF `2.5.1`.

## Structure du dépôt

```
├── site/            ← vitrine publique (8 pages : index, wadoryu, club, news, competitions, galerie, grades, mentions-legales)
│   ├── components/  ← header.html / footer.html injectés par main.js
│   ├── assets/      ← css, js, photos, docs (fiche d'inscription PDF)
│   ├── robots.txt, sitemap.xml
│   └── tailwind.config.js
├── gestion/         ← application de gestion (index, membres = Espace Bureau, adherent = Espace Famille, inscription)
│   ├── assets/, robots.txt (Disallow: /)
│   └── tailwind.config.js
├── supabase/
│   ├── migrations/  ← 0001… versionnées, exécutées à la main dans le SQL Editor (DEV d'abord, PROD ensuite)
│   ├── rebuild_database.sql, seed_*.sql, setup_*.sql  ← DEV UNIQUEMENT (garde-fou d'environnement)
│   ├── functions/notify/  ← Edge Function email (Resend), déploiement manuel
│   └── MIGRATIONS_LOG.md  ← journal de ce qui a tourné, où, quand
├── docs/reprise/    ← PLAN, WORKFLOW, tickets, rapports de PR
├── docs/archive/    ← rapports historiques + ancien CLAUDE.md
└── archive/         ← fichiers historiques non servis (data/*.json, template.html…)
```

**Fichiers miroirs** (identiques dans `site/` et `gestion/`, vérifiés par la CI — modifier les deux) : `assets/js/supabase.js`, `assets/js/saisons.js`, `assets/js/files.js`, `assets/js/tailwind.js`, `tailwind.config.js`.

## Charte graphique (RESPECT STRICT)

**Couleurs** (classes Tailwind `csb-*` définies dans `assets/js/tailwind.js`) :
- `washi` `#FAF9F6` fond principal · `encre` `#0D1B2A` textes · `dojo` `#1B263B` fonds sombres · `corail` `#E63946` accents/boutons · `tatami` `#E0E1DD` bordures.

**Typographies** (Google Fonts) : `Cormorant Garamond` → H1 uniquement · `Barlow Condensed` → H2/H3/menus/boutons (UPPERCASE + tracking) · `Inter` → corps de texte.

**Design system :** architecture **Bento** (grilles de tuiles), coins arrondis, glassmorphism subtil, ombres légères.

## Règles de code

- Tailwind d'abord ; CSS custom dans `style.css` seulement si Tailwind ne couvre pas le cas. Classes Tailwind **littérales** dans le HTML et les template strings JS (jamais de concaténation) — le build CI les scanne.
- Pas de dépendance npm. HTML sémantique. Mobile-first. Commentaires en français, code en anglais. Toujours `defer` sur les scripts DOM.
- Pas de `<header>`/`<footer>` en dur dans les pages : placeholder injecté par `main.js`.
- Images externes : téléchargées dans `assets/photos/` (pas de hotlink) + bloc « Crédits iconographiques » si licence requise.
- Tout contenu dynamique injecté par `innerHTML` passe par `esc()`.
- Gestion : pas de `alert`/`confirm`/`prompt` (toasts/modales), chaque action async a un état de chargement et un message d'erreur en français, aucune erreur avalée en silence, les actions destructrices demandent une confirmation nommée, les états vides sont explicites. `label` sur chaque champ, Échap ferme les modales, `aria-expanded` sur les menus.

## Workflow Git (depuis T-003)

- **PR obligatoire sur `main`** (protection de branche active) — plus aucun commit direct, même pour une typo.
- Un ticket = une branche `t-<numéro>-<slug>` = une PR. Plusieurs agents = un **worktree par agent** (`git worktree add ../csbkarate-wt/t-xxx-slug -b t-xxx-slug main`), jamais de `checkout` dans le dossier principal, **pas de `git push` par les agents** (l'intégrateur pousse).
- Commits en français, préfixés `feat:`/`fix:`/`style:`/`docs:`/`sec:`/`chore:` et référençant le ticket (`feat(T-110): …`).
- Définition de « terminé » et gabarit de PR : `docs/reprise/WORKFLOW.md` §4. Rapport de PR déposé dans `docs/reprise/pr/T-xxx.md` sur la branche.

## Environnements DEV / PROD (T-106/T-107)

- **PROD** = projet Supabase historique (`xeagkreeuhppcrqtppfd`), données réelles, inscriptions Auth **fermées** (ADR-3 : inscription par dossier papier en V1).
- **DEV** = second projet Supabase (`jmvkfaiowhirkwijzpph`), données de test (`rebuild_database.sql` + seeds).
- `assets/js/supabase.js` choisit selon l'hôte : domaines de `PROD_HOSTS` (`csbkarate.com`, `csbkarate.vercel.app`, `gestion.csbkarate.com`) → PROD ; tout le reste (localhost, previews) → DEV, avec badge « DEV » à l'écran. Les scripts destructifs ne tournent que sur DEV (garde-fou `app_env`).
- Migrations : d'abord DEV, puis PROD (par l'humain), puis une ligne dans `supabase/MIGRATIONS_LOG.md`.

## Base de données Supabase

- Sécurité = **RLS uniquement** (la clé `anon`/`publishable` est publique par nature). Jamais de `service_role` côté client.
- CMS (`news`, `competitions`, `galerie`, `grades`, `saison`) : SELECT public (sauf `grades.hidden` filtré pour `anon`), écriture réservée au rôle **bureau** (migration `0021`, T-101). Le mode admin de la vitrine reste en V1 (ADR-2) mais se connecte en **nominatif** (email + mot de passe, rôle bureau vérifié — T-108) ; plus de compte admin partagé.
- Module gestion : tables `profiles` (rôles `bureau`/`enseignant`/`adherent`), `familles`, `adherents`, `dossiers`, `paiements`, `factures`, `saisons`, `cours`. Écriture `paiements`/`factures` = bureau uniquement. Bucket privé `dossiers` pour les pièces des mineurs (RGPD).
- `assets/js/store.js` route les 5 collections CMS vers Supabase ; le module gestion a ses propres modules (`inscription.js`, `membres.js`, `adherent.js`, `tarifs.js`, `saisons.js`, `pdf.js`, `files.js`).

## Module Gestion de club (état)

Phases 0, 1, 2, 4 livrées sur `main` : `gestion/inscription.html` (wizard famille → adhérents → autorisations → récap, moteur de tarif `CSBTarifs` en centimes), `gestion/membres.html` (Espace Bureau : portail connexion + check rôle, tableau de bord, liste filtrable, fiche dossier famille avec pièces/règlement/statut calculé, export CSV, administrateurs du site), `gestion/adherent.html` (Espace Famille : portail + mot de passe oublié, dossier RLS-scopé, attestation PDF générée client si dossier soldé). Facturation : fonction `emettre_facture` (numérotation atomique, une facture par dossier, bureau only).

Reste : **Phase 3** (paiement HelloAsso — fonction serverless Vercel, le `client_secret` ne vit jamais côté navigateur), **Phase 5** (validation des grades par l'enseignant), relances auto, appli mobile (écartée : web responsive + email).

Tarifs : source de vérité = saison active (`saisons`/`cours`, prix en centimes) via `CSBSaisons.loadActive()` + `CSBTarifs.configFromCours()` ; fallback `DEFAULT_CONFIG`. Membre du bureau = 37 € fixe. Remise famille 2→10 € · 3→30 € · 4→50 € · 5+→70 € ; Pass'Sport 50 € (configurable). Règlement 3× max par chèque. Attestation/facture bloquées tant que le dossier n'est pas soldé.

## Build CSS Tailwind (CI)

`.github/workflows/build-css.yml` : à chaque push, télécharge le binaire CLI Tailwind standalone (version figée, pas de npm), régénère `site/assets/css/tailwind.min.css` et `gestion/assets/css/tailwind.min.css`, recommit si changé (`[skip ci]`). Le scanner couvre `*.html`, `components/*.html` et `assets/js/**/*.js` des deux applis. Si la charte change, répercuter dans **les deux** fichiers de config (`assets/js/tailwind.js` et `tailwind.config.js` de chaque appli).

## Interdits absolus

- ❌ npm, bundler, build local, framework (React/Vue…), SPA.
- ❌ Créer un `vercel.json` ou modifier la config Vercel sans demander.
- ❌ Commiter un secret (mot de passe, `service_role`, clé Resend, `client_secret` HelloAsso). Un secret commité est compromis pour de bon : on le change.
- ❌ Modifier la palette ou les polices.
- ❌ Exécuter un script SQL destructif ailleurs que sur la base **DEV**.
- ❌ Modifier des fichiers hors du périmètre du ticket (fichiers réservés : `docs/reprise/WORKFLOW.md` §3).
- ❌ Choisir soi-même un numéro de migration (réservés dans WORKFLOW.md §3).
- ❌ Modifier les `.json` de `archive/data/` en pensant que ça change le site : l'édition passe par le mode admin → Supabase.

## TODO restants (pointeur : tickets dans docs/reprise/tickets/)

- T-111 : contenu légal (mentions légales, coordonnées du club, fiche d'inscription saison en cours) — **attend les données du bureau**.
- T-112 : créer les variables GitHub `SUPABASE_PROD_URL`/`SUPABASE_PROD_PUBLISHABLE_KEY` et lancer le workflow keepalive (humain).
- T-113 : recette qualité vitrine (perf, images, accessibilité, console, preview Vercel).
- T-115 : mise en ligne vitrine (check-list + bascule domaine, humain).
- Lot 2 (sécurisation gestion) : T-201…T-209 avant de rouvrir les inscriptions (T-403).
- Compléter `CLUB` dans `gestion/assets/js/pdf.js` (adresse, SIRET, contact) avant toute facture réelle.
- Déployer l'Edge Function `notify` + secrets Resend (T-208) avant les notifications email réelles.
