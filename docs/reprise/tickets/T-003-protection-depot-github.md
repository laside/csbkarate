# T-003 — Protéger le dépôt : visibilité, détection de secrets, protection de `main`

| Champ | Valeur |
|---|---|
| Statut | Fait — 24/11/2026 : classic branch protection rule sur `main` (PR obligatoire + bypass `github-actions[bot]` + block force pushes + restrict deletions), secret scanning + push protection actifs, ruleset 17915314 désactivé, 18 branches mergées supprimées. Test du bot CSS sur `main` à valider au merge T-103/T-104 (déjà OK sur `docs/plan-reprise` le 23/11) |
| Lot | 0 |
| Type | 👤 humain (réglages GitHub) |
| Taille | S |
| Dépend de | — |
| Branche | — |
| Migration réservée | — |
| Constat d'origine | C1 + méthode multi-IA |

## Contexte
Plusieurs IA vont pousser des branches. Il faut que `main` (= la prod Vercel) ne puisse changer que par une PR relue, et qu'un secret poussé par erreur soit bloqué.

## Tâches
1. **Visibilité (ADR-6)** : ✅ décidé 24/11 — dépôt **public** (Vercel Hobby). Noté dans PLAN-REPRISE.md.
2. **Settings > Code security** : ✅ 24/11 — *Secret scanning* + *Push protection* activés (https://github.com/laside/csbkarate/settings/security_analysis, gratuit sur repo public).
3. **Protection de `main`** : ✅ 24/11 — **classic branch protection rule** (le ruleset 17915314 est désactivé : sur un compte perso, GitHub renvoie 422 si on ajoute GitHub Actions 15368 au bypass d'un ruleset) :
   - PR obligatoire avant merge (0 approbation, solo) ;
   - bypass `github-actions[bot]` — le workflow CSS (T-102) pousse un commit de bot sur `main` ;
   - block force pushes ; restrict deletions.
4. ✅ Supprimer les branches déjà mergées : fait le 24/11 — 18 branches distantes supprimées (`git branch -r --merged origin/main` + `git push origin --delete`). Conservées : `main`, `docs/plan-reprise`, `deploy-toile-libre`, `feature/vercel-speedtrack`, `laside-patch-2`, `vercel/install-vercel-web-analytics-i-2twklh` (PR #14 ouverte).

## Résultats des tests (24/11/2026, classic rule active)
- Push direct `test/protect-main:main` par le propriétaire (admin) : accepté avec « Bypassed rule violations … Changes must be made through a pull request » → la règle est bien émise ; **un non-admin sera refusé**. Commit test annulé via PR #40 (créée via API, squash-mergée sans blocage — aucun check fantôme).
- Force-push sur `main` : **refusé même pour l'admin** (« protected branch hook declined ») → block force pushes actif.
- Bot CSS sur `main` : les runs y sont encore en failure car le workflow y est l'ancien invalide (F1 : `branches` + `branches-ignore`) — réparé dans `docs/plan-reprise` (T-102), où le bot a déjà poussé avec succès le 23/11 (run success, commit `524478f`). **À re-vérifier au merge T-103/T-104 sur `main`**, avec le bypass `github-actions[bot]` en place.
- Branches de test supprimées (local + distant).

## Critères d'acceptation
- [x] Un `git push` direct sur `main` est refusé pour les non-admins (règle émise et testée) ; force-push refusé pour tous. ✅ 24/11/2026
- [ ] Le bot CSS peut toujours pousser sur `main` ⏳ à vérifier au merge de `docs/plan-reprise` sur `main` (T-103/T-104)
- [x] La décision de visibilité est notée dans PLAN-REPRISE.md (ADR-6). ✅ 24/11/2026
