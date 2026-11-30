# T-508 — SEC-H : garde-fous des scripts SQL (transaction explicite, ops/*.sql)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 5 — sécurité post-audit V1 |
| Type | 🤖 agent |
| Taille | S |
| Dépend de | — |
| Branche | `t-508-sec-h-garde-fous-sql` |
| Migration réservée | — (pas de migration, scripts ops) |
| Constat d'origine | AUD-13 — audit sécurité 2026-11-30 |

## Contexte
Le garde-fou `app_env` de `rebuild_database.sql:40-47` (et `seed_*`, `setup_*`) repose sur « le SQL Editor exécute le script entier en UNE transaction ». Hors SQL Editor (psql sans `ON_ERROR_STOP`, outils qui splittent les `;`), l'exception du `DO $$` n'empêche **pas** les `DROP TABLE ... CASCADE` suivants. Par ailleurs `supabase/ops/photos_webp.sql` et `photos_webp_galerie.sql` n'ont **aucun** garde-fou `app_env` — `photos_webp_galerie.sql` a même été exécuté en PROD le 2026-11-29 et écrase tout le JSONB `galerie` avec un JSON en dur (perte silencieuse des photos ajoutées entre-temps). PROD est bien marquée `env='prod'` (vérifié le 2026-11-30) et DEV `env='dev'`.

## Objectif
Aucun script destructif ne peut tourner sur une mauvaise base, même hors SQL Editor ; les scripts `ops/` portent le même garde-fou.

## Fichiers concernés
- Modifiables : `supabase/rebuild_database.sql`, `supabase/seed_test_adherents.sql`, `supabase/setup_test_admin_account.sql`, `supabase/ops/mark_env.sql`, `supabase/ops/photos_webp.sql`, `supabase/ops/photos_webp_galerie.sql`, `supabase/ops/purge_test_data_prod.sql`, `supabase/MIGRATIONS_LOG.md` (note de méthode).
- Interdits : exécuter quoi que ce soit sur PROD (sauf lecture).

## Tâches
1. Encadrer chaque script destructif de `BEGIN;` … `COMMIT;` **explicites** (l'exception du garde-fou annule alors toute la transaction, partout) + en-tête : exécuter avec `psql --single-transaction -v ON_ERROR_STOP=1` si hors SQL Editor.
2. Ajouter le garde-fou `app_env` (même modèle `DO $$ … raise $$`) en tête de **tous** les `ops/*.sql` : `mark_env.sql` et `photos_webp*.sql` exigent `dev` ; `purge_test_data_prod.sql` exige `prod` (déjà le cas — vérifier).
3. `photos_webp_galerie.sql` : remplacer l'`UPDATE galerie SET data = '<JSON en dur>'` par un UPDATE ciblé (`regexp_replace` sur les noms de fichiers), pour ne jamais écraser des photos ajoutées après la génération du script.
4. Documenter la règle dans l'en-tête de `rebuild_database.sql` et dans `MIGRATIONS_LOG.md`.

## Critères d'acceptation
- [ ] Test (DEV) : lancer `rebuild_database.sql` via `psql --single-transaction -v ON_ERROR_STOP=1` contre une base marquée `prod` (copie DEV marquée prod) → le script s'arrête à la première instruction, **aucun DROP exécuté** (vérifier `select count(*) from pg_tables where schemaname='public'` avant/après).
- [ ] `grep -L "app_env" supabase/ops/*.sql supabase/seed_*.sql supabase/setup_*.sql supabase/rebuild_database.sql` → aucun fichier (tous ont le garde-fou).
- [ ] `photos_webp_galerie.sql` ne contient plus de JSONB en dur.
- [ ] Rejouer `rebuild_database.sql` en DEV normalement (marquée dev) → fonctionne, idempotent.

## Hors périmètre
- Le contenu des migrations 0001-0021 (T-505 pour le hardening 0028).

## Vérification / scénario de test
- Scénario ci-dessus en DEV uniquement. Jamais de test destructif sur PROD.
