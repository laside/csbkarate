# T-101 — Migration 0021 : écriture du contenu public réservée au bureau

| Champ | Valeur |
|---|---|
| Statut | **Exécutée en PROD le 23/11/2026** (projet Supabase actuel ; pas encore de DEV). ⏳ reste : test d'attaque avec un compte adhérent, et ligne à ajouter dans `MIGRATIONS_LOG.md` (T-004) |
| Lot | 1 — vitrine |
| Type | 🤖 agent (exécution en base = 👤) |
| Taille | S |
| Dépend de | T-004 (connaître les policies réellement en place) |
| Branche | `t-101-rls-cms-bureau` |
| Migration réservée | **0021** → `supabase/migrations/0021_rls_cms_bureau.sql` |
| Constat d'origine | C2 — sécurité |

## Contexte
Les policies d'écriture du CMS (migrations 0001→0005) et des buckets Storage `news`/`galerie` (0011, 0012) sont du type `to authenticated with check (true)` : **tout compte connecté** peut écrire. Or le module Gestion permet de créer un compte (`signUp`). N'importe qui peut donc vider les actualités ou supprimer les photos par un simple appel API.

La fonction `public.is_bureau()` existe déjà (migration 0006, `SECURITY DEFINER`). Le compte admin du CMS a le rôle `bureau`.

## Objectif
Seul un compte `bureau` peut écrire dans `news`, `competitions`, `galerie`, `grades`, `saison` (table obsolète, à verrouiller quand même) et dans les buckets `news` et `galerie`. La lecture publique ne change pas.

## Fichiers concernés
- Créer : `supabase/migrations/0021_rls_cms_bureau.sql`.
- À lire : `0001`→`0005`, `0011`, `0012` (noms exacts des policies), `0006` (`is_bureau`).
- Interdit : `rebuild_database.sql` (l'intégrateur l'y ajoutera), le JS.

## Tâches
1. Pour chaque policy d'écriture existante, `drop policy if exists` + `create policy` **sous le même nom**, avec :
   - tables : `using (public.is_bureau())` et/ou `with check (public.is_bureau())` selon la commande ;
   - `storage.objects` : `bucket_id = 'news' and public.is_bureau()` (idem `galerie`).
2. `grades_select_auth` (0004) : remplacer `using (true)` par `using (public.is_bureau())`. Les grades masqués ne sont plus visibles qu'au bureau.
   - **Correction relevée à la réalisation :** `grades_select_public` ne visait que `to anon`. Elle est étendue à `to anon, authenticated`, sinon un adhérent connecté n'aurait plus vu aucun grade.
3. Ne **pas** toucher aux policies de lecture publique, ni à celles des tables de gestion (déjà correctes).
4. En-tête de fichier : pourquoi, quoi, prérequis (« vérifier qu'au moins un compte bureau existe, sinon plus personne ne pourra éditer »), et requête de vérification.
5. Fin de fichier : requête de vérification en commentaire, qui liste les policies d'écriture de ces tables et buckets et leur expression.

## Critères d'acceptation
- [ ] Le script est idempotent : deux exécutions de suite sans erreur.
- [ ] Après exécution, `select … from pg_policies` ne montre plus aucune policy d'écriture CMS dont l'expression vaut `true`.
- [ ] **Scénario d'attaque** (sur DEV, ou en transaction annulée) : un utilisateur `authenticated` de rôle `adherent` tente `insert into public.news …`, `delete from public.competitions`, `insert into storage.objects (bucket_id,name) values ('galerie','x')`. Les trois sont refusés.
  ```sql
  begin;
  set local role authenticated;
  select set_config('request.jwt.claims',
    json_build_object('sub', '<uuid d''un adhérent>', 'role', 'authenticated')::text, true);
  insert into public.news (id, title) values (999999, 'test');  -- doit échouer (RLS)
  rollback;
  ```
- [ ] Le bureau connecté sur `news.html` peut toujours ajouter, modifier et supprimer une actualité et téléverser une image.

## Hors périmètre
- Le login CMS par email (T-108), la suite de tests automatisée (T-206).
