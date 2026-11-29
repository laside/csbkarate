# T-114 — Mettre à jour CLAUDE.md, README et AGENTS.md après la scission

| Champ | Valeur |
|---|---|
| Statut | **Fait — mergé sur `main` le 29/11/2026 (PR #51, merge `b27541d`)** : CLAUDE.md/README/AGENTS.md à jour, rapports archivés dans `docs/archive/`, statuts tickets corrigés |
| Lot | 1 — vitrine |
| Type | 🤖 agent — **réservé à l'intégrateur** (fichiers partagés) |
| Taille | S |
| Dépend de | T-103, T-105 (puis mises à jour au fil des lots) |
| Branche | `t-114-docs` |
| Migration réservée | — |
| Constat d'origine | Documentation périmée (rapport de revue, section dette) |

## Tâches
1. `CLAUDE.md`. C'est la mémoire du projet : le réorganiser sans perdre les décisions.
   - Nouvelle structure (`site/`, `gestion/`, miroirs, `archive/`), deux projets Vercel, DEV/PROD.
   - Workflow : **PR obligatoire**, plus de commit direct sur `main`. Renvoyer à `docs/reprise/WORKFLOW.md`.
   - Corriger les états périmés :
     - branche saisons/cours mergée ;
     - statut initial des dossiers `Incomplet` ;
     - modèle RLS bureau pour le CMS ;
     - verrou « en construction » retiré ;
     - plus de compte admin partagé.
   - Déplacer l'historique détaillé (archives Supabase, audit du 22/06) dans `docs/archive/` pour alléger le fichier.
2. `README.md` : le réécrire (présentation, deux applis, comment lancer en local, liens vers CLAUDE.md, AGENTS.md et docs).
3. Archiver `RAPPORT-*.md` (racine) dans `docs/archive/`.
4. `AGENTS.md` : ajuster les chemins si besoin.

## Critères d'acceptation
- [ ] Plus aucune mention d'un état périmé (revue croisée avec le rapport de revue).
- [ ] Tous les liens internes des docs fonctionnent.
