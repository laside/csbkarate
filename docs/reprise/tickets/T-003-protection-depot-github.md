# T-003 — Protéger le dépôt : visibilité, détection de secrets, protection de `main`

| Champ | Valeur |
|---|---|
| Statut | En cours — 24/11/2026 : visibilité décidée (public, ADR-6 noté), 18 branches mergées supprimées (distantes) ; reste : secret scanning + push protection + ruleset `main` (UI GitHub, tâches 2–3) |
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
2. **Settings > Code security** : activer *Secret scanning* et *Push protection* si l'option est disponible pour ce type de dépôt. ⏳ UI : https://github.com/laside/csbkarate/settings/security_analysis (gratuit sur repo public ; le scan API avancé nécessite GHAS payant — non requis ici)
3. **Settings > Rules > Rulesets**, sur la branche `main` : ⏳ UI : https://github.com/laside/csbkarate/settings/rules/new
   - PR obligatoire avant merge ;
   - interdire les force-push et la suppression ;
   - ⚠️ **ajouter GitHub Actions dans la liste de contournement (bypass)**. Le workflow CSS (T-102) pousse un commit de bot sur `main` : sans contournement, il échouera. Si ce n'est pas possible, le signaler à l'intégrateur, qui adaptera T-102.
4. ✅ Supprimer les branches déjà mergées : fait le 24/11 — 18 branches distantes supprimées (`git branch -r --merged origin/main` + `git push origin --delete`). Conservées : `main`, `docs/plan-reprise`, `deploy-toile-libre`, `feature/vercel-speedtrack`, `laside-patch-2`, `vercel/install-vercel-web-analytics-i-2twklh` (PR #14 ouverte).

## Test du 24/11/2026 (ruleset `main` id 17915314, enforcement active)
- Push direct `test/protect-main:main` par le propriétaire (rôle Admin) : **accepté** — le ruleset émet bien « Changes must be made through a pull request » mais le bypass `RepositoryRole 5 (Admin)` l'autorise. Pour un contributeur non-admin, le push sera refusé. Commit test annulé (force-push admin, `main` revenu à `d8719f1`).
- ⚠️ **Deux corrections à faire dans le ruleset** :
  1. Retirer la règle `required_status_checks` avec le check « completed » (aucun workflow ne s'appelle comme ça → bloquerait tous les merges de PR).
  2. Ajouter **GitHub Actions** (app, ID 15368) dans la liste bypass — l'actuelle `Integration 8329` n'est pas GitHub Actions ; sans ce bypass, le bot CSS (T-102) sera bloqué au prochain push sur `main`.

## Critères d'acceptation
- [~] Un `git push` direct sur `main` est refusé — ✅ pour les non-admins (règle émise) ; l'admin reste bypassé (choix propriétaire, actor_id 5). À re-vérifier avec un compte non-admin si besoin.
- [ ] Le bot CSS peut toujours pousser sur `main`, à vérifier au premier merge qui suit T-102. ⏳ dépend de la correction bypass ci-dessus
- [x] La décision de visibilité est notée dans PLAN-REPRISE.md (ADR-6) par l'intégrateur. ✅ 24/11/2026
