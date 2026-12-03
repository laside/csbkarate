# État de la reprise — point d'étape

## V1.2 — sortie le 30/11/2026 (tag `v1.2` = `833071c` sur `main`)
- Audit sécurité complet post-V1 : `AUDIT-SECURITE-2026-11-30.md` + décisions `AUDIT-SECURITE-DECISIONS-2026-11-30.md` (PR #59, lot 5 = T-501…T-512).
- Correctifs mergés et vérifiés en prod (HTTP 200 + contenus servis) : #58 T-504 (CSV anti-formule), #60 T-502 (XSS galerie whitelist + esc(src), safeHex grades, migration 0029), #61 T-503 (sessionStorage, erreurs génériques, mdp min 10 front).
- PROD Supabase : 0029 exécutée (CHECK `couleur_hex` + policies Storage `galerie` préfixes ; scénarios RLS testés en transaction annulée), sessions Auth révoquées (0 session / 0 token), `app_env` = prod, 1 seul compte bureau.
- Reste 👤 (T-501) : Leaked Password Protection + min 10 dans Auth PROD/DEV, 2e compte bureau nominatif, rédiger l'ancien mdp des docs (T-001/ETAT).

**Mis à jour le :** 30/11/2026 · **Branche d'intégration :** `docs/plan-reprise` (poussée sur origin)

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
| T-103 | Scission `site/` + `gestion/` | ✅ mergée sur `main` le 29/11 (PR #39, `5adc336`) — recette navigateur reste à faire |
| T-203/T-204 | Saison dynamique, cours de la saison active | Recette navigateur |
| T-205 | Petits correctifs gestion | Recette navigateur |
| T-002 | Secrets retirés des scripts SQL (Mistral) | Rejouer le garde-fou sur DEV |
| T-112 | Cron keep-alive Supabase (Mistral) | Créer les variables `SUPABASE_PROD_URL` / `SUPABASE_PROD_PUBLISHABLE_KEY`, lancer à la main |
| T-004 | Journal des migrations (Mistral) | ✅ relevé PROD fait le 24/11 via connecteur Supabase (lecture seule) : 0001–0021 toutes présentes, `saisons_actives=1`, journal rempli, 62 policies exportées dans `supabase/ops/releve-policies-prod-2026-11-24.txt` |
| T-107 | Sélection DEV/PROD + `app_env` (Mistral) | ✅ fait le 29/11 : `mark_env.sql` 'prod' en PROD + 'dev' en DEV, `PROD_HOSTS` = csbkarate.com / csbkarate.vercel.app / gestion.csbkarate.com, `ENVS.dev` rempli (projet `jmvkfaiowhirkwijzpph`) |
| T-106 | Inscriptions fermées + purge PROD + DEV | ✅ A/B/C/E faits le 29/11 (signUp 422 ✅, backup JSON, purge PROD : 2 users restants, DEV créé et seedé). Reste D (comptes nominatifs) après T-108 + 5 objets storage orphelins à supprimer (dashboard) |
| T-105 | Vitrine publique, verrou retiré (Mistral) | Fiche PDF 2026-2027, contacts (T-111), recette navigateur |

## En cours au moment de la pause
Aucun ticket en cours.

## Bloquants / décisions du propriétaire
1. **Email des commits / Vercel** ✅ réglé le 24/11 : commits signés avec l'email Gmail du propriétaire (seul reconnu par Vercel Hobby sur dépôt privé), protection GitHub « Block command line pushes » décochée. Trois commits poussés avec l'adresse noreply restent dans l'historique, sans impact.
2. **T-001** ✅ fait le 24/11 : mot de passe `admin@csbk.com` changé en SQL, ancien ([mot de passe révoqué — masqué], exposé dans l'historique public) inactif. Aucun compte privilégié inconnu, aucune alerte dans les logs. À noter pour T-106 : 9 comptes de test non-seed (juin-juillet 2026) + 20 comptes `@seed.test` à purger en PROD.
3. **T-104** ✅ fait le 29/11 via MCP Vercel : 2 projets (`csbkarate` root `site` / `csbkarate-gestion` root `gestion`), domaines csbkarate.com + gestion.csbkarate.com OK (200), Ignored Build Step corrigé par dossier (`-- site` / `-- gestion`). Reste : Redirect URLs Supabase (Auth > URL Configuration) à faire dans le dashboard.
4. Dépôt passé en **privé** ✅. Variables `CI_GIT_NAME` / `CI_GIT_EMAIL` créées ✅.

## Prochains tickets délégables à Mistral
T-108 (débloqué par T-107), T-109, T-110, T-113, T-201, T-202. T-106, T-111 et T-115 demandent une action humaine.
