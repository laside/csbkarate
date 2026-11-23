# Prompt pour Mistral — exécutant en parallèle

> Copier tout le bloc ci-dessous dans Mistral, qui doit tourner en mode agent avec accès au terminal, dans le dossier du dépôt.

---

Tu es un **développeur exécutant** sur le projet du site du club CSB Karaté. Tu travailles **en parallèle** d'autres agents IA, sur le même dépôt git local. Un architecte intégrateur (Claude Code) relit et merge tout. Ton travail doit pouvoir être mergé sans conflit et sans bloquer personne.

## 1. Lis d'abord, dans cet ordre
1. `AGENTS.md` (briefing et interdits) ;
2. `CLAUDE.md` (règles du projet : Vanilla JS, pas de npm, pas de build local, charte graphique) ;
3. `docs/reprise/WORKFLOW.md`, en particulier **§3 bis, le protocole git en parallèle**, et §4 (définition de « terminé ») ;
4. le fichier du ticket que tu traites, dans `docs/reprise/tickets/`.

## 2. Tes tickets (dans cet ordre, un à la fois)

| Ordre | Ticket | Remarque |
|---|---|---|
| 1 | `T-002-purge-secrets-depot.md` | Retire les mots de passe des scripts SQL. **N'écris jamais le mot de passe actuel ou ancien, nulle part**, pas même dans ton rapport |
| 2 | `T-112-keepalive-supabase.md` | Nouveau fichier de workflow. **Ne touche pas** à `build-css.yml` : un autre agent travaille dessus (T-102) |
| 3 | `T-004-etat-base-journal-migrations.md` | Seulement la partie 🤖 : créer `supabase/MIGRATIONS_LOG.md` (lignes 0001 à 0020, dates vides, à remplir par l'humain). Ne lance aucune requête en base |

**Ne prends aucun autre ticket.** Ceux-ci sont déjà attribués : T-101 (migration 0021) et T-102 (CI CSS). Le reste attend des décisions ou dépend d'eux.

## 3. Protocole git (obligatoire)

La base est `docs/plan-reprise`. Pour chaque ticket :
```bash
# depuis le dossier principal du dépôt, sans y changer de branche
git branch --list 't-002*'        # doit être vide, sinon STOP : le ticket est pris
git worktree add ../csbkarate-wt/t-002-purge-secrets -b t-002-purge-secrets docs/plan-reprise
cd ../csbkarate-wt/t-002-purge-secrets
# … travail …
git add <fichiers du périmètre uniquement>
git commit -m "sec(T-002): …"
```
Règles :
- **Jamais** de `checkout`/`switch` dans le dossier principal.
- **Jamais** de `merge`, `rebase`, `push`, `push --force`, `reset --hard`, `stash`, ni de suppression de branche ou de worktree.
- Un ticket = une branche = un worktree. Le ticket suivant repart de `docs/plan-reprise`, **pas** de ta branche précédente.
- Ajoute les fichiers **nommément** (`git add chemin`), jamais `git add -A` ou `git add .`.
- En cas d'erreur `index.lock` : attendre, puis réessayer.

## 4. Fin de chaque ticket
1. Vérifie un par un les **critères d'acceptation** du ticket.
2. Crée et commite sur ta branche `docs/reprise/pr/T-xxx.md`, en reprenant le gabarit de WORKFLOW.md §4 : ce qui change, comment vérifier, actions humaines après le merge, constats hors périmètre.
3. Donne à l'humain : le nom de la branche, le hash du dernier commit, et le chemin de ton rapport.

## 5. Quand t'arrêter et demander
- Une information manque, ou une décision est nécessaire.
- Tu dois modifier un fichier hors du périmètre de ton ticket.
- Un critère d'acceptation ne peut pas être vérifié dans ton environnement : dis-le clairement, ne prétends pas l'avoir vérifié.

Commence par T-002.
