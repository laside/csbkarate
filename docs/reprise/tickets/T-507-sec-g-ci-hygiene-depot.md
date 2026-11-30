# T-507 — SEC-G : hardening CI + hygiène du dépôt (branches, .gitignore, .vscode, FTP)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 5 — sécurité post-audit V1 |
| Type | 🤖 agent + 👤 (révocation secrets FTP, suppression branche) |
| Taille | M |
| Dépend de | T-506 (hash du vendor à vérifier en CI) |
| Branche | `t-507-sec-g-ci-hygiene` |
| Migration réservée | — |
| Constat d'origine | AUD-12, AUD-17 (CI/dépôt) — audit sécurité 2026-11-30 |

## Contexte
`.github/workflows/build-css.yml` cumule : `permissions: contents: write` au niveau workflow, `actions/checkout@v4` (tag mutable) avec `persist-credentials` par défaut (le token write reste dans `.git/config`), binaire Tailwind téléchargé en `curl` **sans empreinte SHA256**, et la protection de `main` laisse passer `github-actions[bot]` en bypass → une compromission du binaire ou de l'action = push direct sur `main` = déploiement prod auto sans review. Côté dépôt : `.vscode/settings.json` commité avec un champ `CodeGPT.apiKey` (valeur = libellé, pas un secret, mais le champ invite au commit) ; `.gitignore` ne couvre pas `.env.*`, `*.pem`, `*.key`, `id_rsa` ; branche `origin/deploy-toile-libre` avec workflow FTP actif (injection `${{ }}` dans un bloc `run`, action tierce taguée `SamKirkland/FTP-Deploy-Action@v4.3.4`, secrets `FTP_*` encore valides si hébergement abandonné).

## Objectif
La CI ne doit plus pouvoir déployer en prod sans review en cas de compromission ; le dépôt n'offre plus de place évidente à un secret ; les reliquats FTP sont nettoyés.

## Fichiers concernés
- Modifiables : `.github/workflows/build-css.yml`, `.github/workflows/keepalive-supabase.yml` (commentaire « jamais de set -x »), `.gitignore`, `.vscode/settings.json`.
- 👤 : supprimer la branche `origin/deploy-toile-libre` et révoquer les secrets `FTP_SERVER/FTP_USERNAME/FTP_PASSWORD` si l'hébergement Toile-Libre n'est plus utilisé.

## Tâches
1. `build-css.yml` : `actions/checkout@v4` → épinglé par **SHA de commit** + `persist-credentials: false` ; le push du CSS se fait via l'API GitHub (`curl` avec `Authorization: Bearer ${{ secrets.GITHUB_TOKEN }}` en header, jamais dans l'URL ni affiché) ou en gardant `persist-credentials` mais en poussant immédiatement après le checkout dans le même step — choisir la version la plus simple et la documenter ; ajouter `sha256sum` du binaire Tailwind avec empreinte figée (échec du job si écart) ; ajouter un step de vérification du hash du vendor supabase-js (T-506) ; `permissions:` au niveau **job** (write uniquement sur le job qui pousse).
2. `.gitignore` : ajouter `.env*`, `*.pem`, `*.key`, `id_rsa`, `.vercel/`, `.claude/settings.local.json` (déjà ? vérifier).
3. `.vscode/settings.json` : supprimer le champ `CodeGPT.apiKey` (garder la config en user settings local).
4. `keepalive-supabase.yml` : commentaire en tête — `vars.*` = valeurs publiques uniquement, jamais de `set -x`/`curl -v` (fuite de logs).
5. 👤 : `git push origin --delete deploy-toile-libre` (puis suppression du worktree local s'il existe) + révocation des secrets FTP si inutilisés ; consigner dans le rapport de PR.

## Critères d'acceptation
- [ ] `grep -n "uses: actions/" .github/workflows/*.yml` → chaque action épinglée par SHA (40 caractères).
- [ ] `grep -n "sha256" .github/workflows/build-css.yml` → empreinte présente ; test : modifier le hash attendu → le job échoue.
- [ ] `grep -n "persist-credentials: false" .github/workflows/build-css.yml` → présent.
- [ ] `grep -n "apiKey" .vscode/settings.json` → 0 ; `.gitignore` couvre `.env*` et `*.key`.
- [ ] Le workflow CSS tourne toujours (test sur la branche : push → build OK → CSS commité avec `[skip ci]`).
- [ ] Branche `deploy-toile-libre` supprimée sur origin (preuve dans le rapport de PR).

## Hors périmètre
- Le durcissement RLS/SQL (T-505), la CSP (T-512), la conformité RGPD des docs (T-509).

## Vérification / scénario de test
- Branche de test : pousser un commit → vérifier que le job build-css passe avec les nouvelles contraintes et que le CSS est bien commité. Ne PAS tenter de pousser sur main en direct (doit être refusé, sauf bot autorisé au seul job CSS).
