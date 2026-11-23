# T-003 — Protéger le dépôt : visibilité, détection de secrets, protection de `main`

| Champ | Valeur |
|---|---|
| Statut | À faire |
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
1. **Visibilité (ADR-6)** : décider public ou privé. Le privé limite l'exposition future. Vercel Hobby et GitHub Actions fonctionnent aussi en privé, avec un quota gratuit de minutes largement suffisant.
2. **Settings > Code security** : activer *Secret scanning* et *Push protection* si l'option est disponible pour ce type de dépôt.
3. **Settings > Rules > Rulesets**, sur la branche `main` :
   - PR obligatoire avant merge ;
   - interdire les force-push et la suppression ;
   - ⚠️ **ajouter GitHub Actions dans la liste de contournement (bypass)**. Le workflow CSS (T-102) pousse un commit de bot sur `main` : sans contournement, il échouera. Si ce n'est pas possible, le signaler à l'intégrateur, qui adaptera T-102.
4. Supprimer les branches déjà mergées (local + distant). L'intégrateur fournit la liste avec `git branch -r --merged origin/main`.

## Critères d'acceptation
- [ ] Un `git push` direct sur `main` est refusé.
- [ ] Le bot CSS peut toujours pousser sur `main`, à vérifier au premier merge qui suit T-102.
- [ ] La décision de visibilité est notée dans PLAN-REPRISE.md (ADR-6) par l'intégrateur.
