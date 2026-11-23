# État de la reprise — point d'étape

**Mis à jour le :** 24/11/2026 · **Branche d'intégration :** `docs/plan-reprise` (locale, **pas encore poussée**)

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

## En cours au moment de la pause
- **T-107** (séparation base de test / prod) : Mistral lancé dans `../csbkarate-wt/t-107-environnements`. Résultat à relire : diff + `docs/reprise/pr/T-107.md` ; journal dans le scratchpad de la session précédente (`T-107.log`), possiblement perdu.
- **T-105** (vitrine sans gestion + retrait du verrou) : **pas lancé**, bloqué par le contrôle de sécurité. La règle d'autorisation du script de lancement est ajoutée dans `.claude/settings.local.json` et sera active après redémarrage. Consigne à réécrire si le scratchpad est perdu (le ticket T-105 suffit à la régénérer).

## Bloquants / décisions du propriétaire
1. **Push de `docs/plan-reprise`** refusé jusqu'ici par le contrôle de sécurité. Les règles `git push` de `.claude/settings.local.json` devraient s'appliquer après redémarrage. Sinon, le propriétaire pousse lui-même.
2. **T-001** : changer le mot de passe de `admin@csbk.com` (si ce n'est pas fait).
3. **T-104** : réglages Vercel (2 projets, Root Directory `site` / `gestion`, Ignored Build Step, domaines, Redirect URLs Supabase), à faire au moment du merge sur `main`.
4. Dépôt passé en **privé** ✅. Variables `CI_GIT_NAME` / `CI_GIT_EMAIL` créées ✅.

## Prochains tickets délégables à Mistral
T-105, T-107 (en cours), puis T-108 (après T-107), T-109, T-110, T-113, T-201, T-202. T-106, T-111 et T-115 demandent une action humaine.
