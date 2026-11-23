# État de la reprise — point d'étape

**Mis à jour le :** 24/11/2026 · **Branche d'intégration :** `docs/plan-reprise` (poussée sur origin le 24/11 jusqu'à `cbc58cc` ; T-105 et la suite en local)

## Organisation
- **Claude Code** = architecte, relecteur, intégrateur. Il n'écrit pas le code des tickets.
- **Mistral** = développeur. Il est piloté par Claude via le CLI **Mistral Vibe 3.1.3**, installé par `uv tool install mistral-vibe` dans `~/.local/bin/vibe.exe`, et lancé avec [outils/lancer-mistral.ps1](outils/lancer-mistral.ps1).
  - Un dossier de travail git par ticket, dans `../csbkarate-wt/<branche>`.
  - Mistral modifie les fichiers seulement : shell et web désactivés, donc aucun git.
  - Claude relit le diff, commite, merge dans `docs/plan-reprise` et nettoie le dossier de travail.
- Consignes des tickets : rédigées par Claude dans son scratchpad, au format de `docs/reprise/PROMPT-MISTRAL.md`, adapté (pas de shell).

## Intégré dans `docs/plan-reprise`
| Ticket | Sujet | Reste à faire (humain) |
|---|---|---|
| T-101 | Migration 0021 : CMS réservé au bureau | ✅ exécutée en PROD le 23/11 — test d'attaque fait |
| T-102 | CI CSS réparée | Vérifier au 1er push (Actions + déploiement Vercel du commit du bot) |
| T-103 | Scission `site/` + `gestion/` | Merge sur `main` **en même temps** que T-104 (Vercel) |
| T-203/T-204 | Saison dynamique, cours de la saison active | Recette navigateur |
| T-205 | Petits correctifs gestion | Recette navigateur |
| T-002 | Secrets retirés des scripts SQL (Mistral) | Rejouer le garde-fou sur DEV |
| T-112 | Cron keep-alive Supabase (Mistral) | Créer les variables `SUPABASE_PROD_URL` / `SUPABASE_PROD_PUBLISHABLE_KEY`, lancer à la main |
| T-004 | Journal des migrations (Mistral) | Lancer la requête de contrôle 0007→0020 |
| T-107 | Sélection DEV/PROD + `app_env` (Mistral) | Lancer `supabase/ops/mark_env.sql` ('prod') ; remplir `ENVS.dev` (T-106) et `PROD_HOSTS` (T-104) **avant le merge sur `main`** (sinon badge corail en prod) |
| T-105 | Vitrine publique, verrou retiré (Mistral) | Fiche PDF 2026-2027, contacts (T-111), recette navigateur |

## En cours au moment de la pause
Aucun ticket en cours.

## Bloquants / décisions du propriétaire
1. **Email des commits / Vercel** : les commits locaux ont été réécrits avec l'adresse noreply GitHub (protection « Block command line pushes »). Vercel Hobby (dépôt privé) a ensuite bloqué un déploiement (« commit author did not have contributing access »). Décision du propriétaire attendue : revenir au Gmail (décocher la protection GitHub) ou garder noreply. Sauvegarde : branche `backup/avant-reecriture-email`.
2. **T-001** : changer le mot de passe de `admin@csbk.com` (si ce n'est pas fait).
3. **T-104** : réglages Vercel (2 projets, Root Directory `site` / `gestion`, Ignored Build Step, domaines, Redirect URLs Supabase), à faire au moment du merge sur `main`.
4. Dépôt passé en **privé** ✅. Variables `CI_GIT_NAME` / `CI_GIT_EMAIL` créées ✅.

## Prochains tickets délégables à Mistral
T-108 (débloqué par T-107), T-109, T-110, T-113, T-201, T-202. T-106, T-111 et T-115 demandent une action humaine.
