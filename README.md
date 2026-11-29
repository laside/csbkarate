# CSB Karaté Brétigny — site web du club

Site officiel du **CSB Karaté Brétigny** (association loi 1901, karaté Wadō-Ryū, Brétigny-sur-Orge) : une **vitrine publique** et une **application de gestion** séparées, dans un même dépôt.

- **Vitrine** — `https://csbkarate.com` (projet Vercel `csbkarate`, racine `site/`) : accueil, Wadō-Ryū, club, actualités, compétitions, galerie, grades, mentions légales. Lecture seule pour le public.
- **Gestion** — `https://gestion.csbkarate.com` (projet Vercel `csbkarate-gestion`, racine `gestion/`) : Espace Bureau, Espace Famille, inscription en ligne. Accès protégé (Supabase Auth + rôles), pages en `noindex`.

## Stack

HTML5 sémantique + Tailwind CSS + **Vanilla JS ES6+** (aucun framework, aucun build local, aucun npm). Données : **Supabase** (Postgres + RLS + Auth + Storage). Hébergement : **Vercel** (config zéro, déploiement auto sur push `main`).

Le CSS Tailwind purgé/minifié est généré par la CI GitHub Actions (`.github/workflows/build-css.yml`) ; le CDN Tailwind n'est chargé qu'en local (`localhost`).

## Lancer en local

Ouvrir `site/` (ou `gestion/`) avec **Live Server** (extension VS Code) → `http://localhost:5500`. Hors domaines de production, l'appli se connecte automatiquement à la base Supabase **DEV** (badge « DEV » en bas à gauche).

## Documentation

- [CLAUDE.md](CLAUDE.md) — règles du projet (stack, charte graphique, interdits, sécurité).
- [AGENTS.md](AGENTS.md) — briefing pour toute IA travaillant sur le dépôt.
- [docs/reprise/PLAN-REPRISE.md](docs/reprise/PLAN-REPRISE.md) — architecture cible et feuille de route par lots.
- [docs/reprise/WORKFLOW.md](docs/reprise/WORKFLOW.md) — méthode de travail multi-IA (branches, PR obligatoires, tickets).
- [docs/reprise/tickets/](docs/reprise/tickets/) — tickets en cours.
- [docs/archive/](docs/archive/) — rapports historiques.
