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

## Critères d'acceptation
- [ ] Un `git push` direct sur `main` est refusé. ⏳ à vérifier après le ruleset
- [ ] Le bot CSS peut toujours pousser sur `main`, à vérifier au premier merge qui suit T-102.
- [x] La décision de visibilité est notée dans PLAN-REPRISE.md (ADR-6) par l'intégrateur. ✅ 24/11/2026
