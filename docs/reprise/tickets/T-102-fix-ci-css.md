# T-102 — Réparer la CI CSS

| Champ | Valeur |
|---|---|
| Statut | **Code intégré** (`docs/plan-reprise`, merge `324d952`) — ⏳ reste à vérifier au premier push (onglet Actions + déploiement Vercel du commit du bot) |
| Lot | 1 — vitrine |
| Type | 🤖 agent |
| Taille | S |
| Dépend de | — (à faire **avant** T-103) |
| Branche | `t-102-fix-ci-css` |
| Migration réservée | — |
| Constat d'origine | F1 |

## Contexte
`.github/workflows/build-css.yml` régénère `assets/css/tailwind.min.css` (le CSS purgé servi en preview et en prod) à chaque push. Depuis le commit `cfb66b2` (24/06/2026), il déclare **à la fois** `branches` et `branches-ignore` sur l'événement `push`. GitHub refuse cette combinaison, donc le workflow ne tourne plus.

Le dernier commit du bot date du 24/06. Depuis, au moins 22 classes utilisées sont absentes du CSS de prod, parmi lesquelles : `bottom-6`, `z-[70]`, `border-transparent`, `-mb-px`, `disabled:opacity-40`, `font-medium`, `justify-end`, `py-6`, `gap-x-4`, `mt-0.5`.

## Objectif
Le workflow tourne à nouveau, et le CSS généré contient toutes les classes utilisées.

## Fichiers concernés
- Modifiable : `.github/workflows/build-css.yml` (fichier réservé, explicitement autorisé ici).
- Généré par le bot, pas à la main : `assets/css/tailwind.min.css`.

## Tâches
1. Supprimer le bloc `branches: - '**'` et garder `branches-ignore` (sans filtre `branches`, toutes les branches sont incluses).
2. Ajouter `workflow_dispatch:` pour pouvoir relancer à la main depuis l'onglet Actions.
3. Demander à l'humain si la branche `deploy-toile-libre` sert encore. Sinon, supprimer `branches-ignore` aussi, et signaler la branche pour suppression.
4. Pousser la branche, puis vérifier dans l'onglet **Actions** que le job passe et que le bot pousse un commit `chore: régénère tailwind.min.css [skip ci]` sur la branche.

## Critères d'acceptation
- [ ] Le workflow apparaît en succès dans l'onglet Actions pour la branche.
- [ ] Dans le `tailwind.min.css` régénéré, les sélecteurs échappés existent : `.bottom-6`, `.z-\[70\]`, `.border-transparent`, `.-mb-px`, `.disabled\:opacity-40:disabled`, `.font-medium`.
- [ ] Preview Vercel de la branche : les toasts de l'Espace Bureau apparaissent en bas de l'écran, et les onglets ont leur soulignement.

## Point à vérifier au premier push (relevé en revue)
Le bot commite avec `[skip ci]`. Si **Vercel** ignore lui aussi ce commit, la prod sera déployée depuis le commit précédent, donc **sans** le CSS régénéré.
- **Vérification :** dans la liste des déploiements Vercel, le commit du bot doit apparaître comme déployé.
- **Sinon :** retirer `[skip ci]` du message. C'est sans risque, car un push fait avec le `GITHUB_TOKEN` ne relance pas de workflow, et le job garde sa condition `if: github.actor != 'github-actions[bot]'`.

## Hors périmètre
- L'adaptation à deux applis (`site/`, `gestion/`), faite dans T-103.
- L'interaction avec la protection de branche (T-003) : si le push du bot sur `main` est refusé, le signaler.
