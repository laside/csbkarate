# AGENTS.md — briefing pour toute IA qui travaille sur ce dépôt

Site du club **CSB Karaté Brétigny** (association, Wado-ryu). HTML + Tailwind + **Vanilla JS**, données dans **Supabase** (Postgres + RLS, Auth, Storage), hébergement **Vercel**.

## Structure du dépôt (depuis la scission T-103)

- `site/` — **vitrine publique** (projet Vercel `csbkarate` → csbkarate.com), lecture seule.
- `gestion/` — **application de gestion** (projet Vercel `csbkarate-gestion` → gestion.csbkarate.com) : Espace Bureau, Espace Famille, inscription.
- `supabase/` — migrations SQL versionnées, scripts DEV, Edge Functions.
- `docs/reprise/` — plan, méthode, tickets. `docs/archive/` — rapports historiques.
- `archive/` — fichiers historiques non servis.
- Quelques fichiers sont **dupliqués à l'identique** dans `site/` et `gestion/` (miroirs : `assets/js/supabase.js`, `saisons.js`, `files.js`, `tailwind.js`, `tailwind.config.js`) : une CI vérifie qu'ils restent identiques — les modifier des deux côtés.

## À lire avant d'écrire une ligne

1. [CLAUDE.md](CLAUDE.md) : règles du projet (stack, charte graphique, interdits). Elles s'appliquent à **toutes** les IA, pas seulement à Claude.
2. [docs/reprise/WORKFLOW.md](docs/reprise/WORKFLOW.md) : méthode de travail (branches, définition de « terminé », sécurité, fichiers réservés).
3. [docs/reprise/PLAN-REPRISE.md](docs/reprise/PLAN-REPRISE.md) : architecture cible et feuille de route.
4. Le ticket qu'on t'a confié, dans [docs/reprise/tickets/](docs/reprise/tickets/).

## Interdits absolus

- npm, bundler, build local, framework (React/Vue…), SPA.
- Créer un `vercel.json` ou modifier la config Vercel.
- Commiter un secret (mot de passe, clé `service_role`, clé API).
- Modifier la palette ou les polices.
- Exécuter un script SQL destructif ailleurs que sur la base **DEV**.
- Modifier des fichiers hors du périmètre de ton ticket, notamment les fichiers réservés listés dans WORKFLOW.md §3.
- Choisir toi-même un numéro de migration : il est réservé dans le ticket.

## Git

Plusieurs agents partagent ce dépôt. Travaille **uniquement dans ton propre worktree**, ne pousse rien, et suis le protocole de [WORKFLOW.md §3 bis](docs/reprise/WORKFLOW.md).

## En cas de doute

Arrête-toi et pose la question. Une hypothèse silencieuse sur la sécurité, l'argent ou les données de mineurs coûte plus cher qu'une question.
