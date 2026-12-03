-- 2026-12-03 (T-509) : emails personnels pseudonymisés pour le dépôt public ; ce fichier ne reflète plus littéralement ce qui a été exécuté.
-- =====================================================================
-- Migration 0021 — Écriture du contenu public réservée au bureau (T-101)
-- =====================================================================
-- POURQUOI (faille C2)
--   Les policies d'écriture du CMS (0001→0005) et des buckets Storage
--   `news` / `galerie` (0011, 0012) étaient « to authenticated … (true) » :
--   tout compte connecté pouvait écrire. Or l'inscription publique
--   (`signUp`) crée des comptes `authenticated` : n'importe qui pouvait,
--   par un simple appel API avec la clé anon publique, vider les actualités,
--   modifier les grades ou supprimer les photos.
--
-- QUOI
--   Les policies d'écriture (insert/update/delete) de `news`, `competitions`,
--   `galerie`, `grades`, `saison` et de `storage.objects` (buckets `news`,
--   `galerie`) passent à `public.is_bureau()` (fonction de 0006).
--   Les NOMS de policies sont conservés (compatibilité rebuild_database.sql).
--   `grades_select_auth` passe de `using (true)` à `using (public.is_bureau())` :
--   les grades masqués ne sont plus visibles que du bureau.
--   Les policies de lecture publique ne sont pas modifiées, SAUF
--   `grades_select_public` : elle visait `anon` seul ; comme `grades_select_auth`
--   ne couvre plus que le bureau, un compte connecté non-bureau (ex. adhérent)
--   ne verrait plus AUCUN grade. On l'étend donc à `anon, authenticated`
--   (toujours `hidden = false`). Les policies permissives s'additionnent :
--   le bureau voit toujours tout.
--
-- PRÉREQUIS (à vérifier AVANT d'exécuter)
--   Au moins un compte `bureau` doit exister, sinon plus personne ne pourra
--   éditer le CMS :
--     select p.user_id, p.email, p.role from public.profiles p where p.role = 'bureau';
--   ATTENTION : le mode admin du site se connecte avec window.CSB_ADMIN_EMAIL
--   (assets/js/supabase.js, actuellement admin@csbk.com). CE compte précis doit
--   figurer dans le résultat ci-dessus (la migration 0006 ne promeut que
--   user1@exemple.test). Sinon, le promouvoir d'abord :
--     update public.profiles set role = 'bureau'
--     where user_id in (select id from auth.users where email = 'admin@csbk.com');
--   (Exécuter après 0006, qui définit public.is_bureau().)
--
-- COMMENT TESTER
--   1. Exécuter le script deux fois de suite : aucune erreur (idempotent).
--   2. Lancer la requête de vérification en fin de fichier.
--   3. Rejouer le scénario d'attaque en fin de fichier (transaction annulée).
--   4. Se connecter en admin sur news.html : ajout/modif/suppression d'une
--      actualité et téléversement d'image doivent toujours fonctionner.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Tables du CMS
-- ---------------------------------------------------------------------

-- news (0001) : insert / update / delete
drop policy if exists "news_insert_auth" on public.news;
create policy "news_insert_auth"
    on public.news for insert
    to authenticated
    with check (public.is_bureau());

drop policy if exists "news_update_auth" on public.news;
create policy "news_update_auth"
    on public.news for update
    to authenticated
    using (public.is_bureau()) with check (public.is_bureau());

drop policy if exists "news_delete_auth" on public.news;
create policy "news_delete_auth"
    on public.news for delete
    to authenticated
    using (public.is_bureau());

-- competitions (0002) : insert / update / delete
drop policy if exists "competitions_insert_auth" on public.competitions;
create policy "competitions_insert_auth"
    on public.competitions for insert
    to authenticated
    with check (public.is_bureau());

drop policy if exists "competitions_update_auth" on public.competitions;
create policy "competitions_update_auth"
    on public.competitions for update
    to authenticated
    using (public.is_bureau()) with check (public.is_bureau());

drop policy if exists "competitions_delete_auth" on public.competitions;
create policy "competitions_delete_auth"
    on public.competitions for delete
    to authenticated
    using (public.is_bureau());

-- galerie (0003, singleton id = 1) : insert / update (pas de delete à l'origine)
drop policy if exists "galerie_insert_auth" on public.galerie;
create policy "galerie_insert_auth"
    on public.galerie for insert
    to authenticated
    with check (public.is_bureau());

drop policy if exists "galerie_update_auth" on public.galerie;
create policy "galerie_update_auth"
    on public.galerie for update
    to authenticated
    using (public.is_bureau()) with check (public.is_bureau());

-- grades (0004) : lecture connectée + insert / update / delete
drop policy if exists "grades_select_auth" on public.grades;
create policy "grades_select_auth"
    on public.grades for select
    to authenticated
    using (public.is_bureau());

-- Lecture publique : étendue aux connectés non-bureau (cf. en-tête).
-- Même filtre `hidden = false` qu'à l'origine.
drop policy if exists "grades_select_public" on public.grades;
create policy "grades_select_public"
    on public.grades for select
    to anon, authenticated
    using (hidden = false);

drop policy if exists "grades_insert_auth" on public.grades;
create policy "grades_insert_auth"
    on public.grades for insert
    to authenticated
    with check (public.is_bureau());

drop policy if exists "grades_update_auth" on public.grades;
create policy "grades_update_auth"
    on public.grades for update
    to authenticated
    using (public.is_bureau()) with check (public.is_bureau());

drop policy if exists "grades_delete_auth" on public.grades;
create policy "grades_delete_auth"
    on public.grades for delete
    to authenticated
    using (public.is_bureau());

-- saison (0005, table OBSOLÈTE remplacée par saisons/cours, verrouillée quand même)
drop policy if exists "saison_insert_auth" on public.saison;
create policy "saison_insert_auth"
    on public.saison for insert
    to authenticated
    with check (public.is_bureau());

drop policy if exists "saison_update_auth" on public.saison;
create policy "saison_update_auth"
    on public.saison for update
    to authenticated
    using (public.is_bureau()) with check (public.is_bureau());

-- ---------------------------------------------------------------------
-- 2) Storage : buckets publics `galerie` (0011) et `news` (0012)
--    (les policies de lecture publique ne changent pas)
-- ---------------------------------------------------------------------

-- galerie : insert / update / delete
drop policy if exists "galerie_insert_auth" on storage.objects;
create policy "galerie_insert_auth"
    on storage.objects for insert
    to authenticated
    with check ( bucket_id = 'galerie' and public.is_bureau() );

drop policy if exists "galerie_update_auth" on storage.objects;
create policy "galerie_update_auth"
    on storage.objects for update
    to authenticated
    using ( bucket_id = 'galerie' and public.is_bureau() );

drop policy if exists "galerie_delete_auth" on storage.objects;
create policy "galerie_delete_auth"
    on storage.objects for delete
    to authenticated
    using ( bucket_id = 'galerie' and public.is_bureau() );

-- news : insert / update / delete
drop policy if exists "news_insert_auth" on storage.objects;
create policy "news_insert_auth"
    on storage.objects for insert
    to authenticated
    with check ( bucket_id = 'news' and public.is_bureau() );

drop policy if exists "news_update_auth" on storage.objects;
create policy "news_update_auth"
    on storage.objects for update
    to authenticated
    using ( bucket_id = 'news' and public.is_bureau() );

drop policy if exists "news_delete_auth" on storage.objects;
create policy "news_delete_auth"
    on storage.objects for delete
    to authenticated
    using ( bucket_id = 'news' and public.is_bureau() );

-- =====================================================================
-- VÉRIFICATION (à exécuter après la migration)
-- =====================================================================
-- Liste des policies concernées et leur expression :
--
--   select schemaname, tablename, policyname, cmd, roles, qual, with_check
--   from pg_policies
--   where (schemaname = 'public'  and tablename in ('news','competitions','galerie','grades','saison'))
--      or (schemaname = 'storage' and tablename = 'objects'
--          and (policyname like 'news\_%' or policyname like 'galerie\_%'))
--   order by schemaname, tablename, cmd, policyname;
--
-- Attendu : toutes les policies *_auth (insert/update/delete) et
-- grades_select_auth contiennent is_bureau() ; seules les lectures publiques
-- valent « true » (ou « hidden = false » pour grades_select_public).
-- Contrôle direct (doit renvoyer 0 ligne) :
--
--   select tablename, policyname, cmd from pg_policies
--   where schemaname in ('public','storage')
--     and tablename in ('news','competitions','galerie','grades','saison','objects')
--     and policyname like '%\_auth'
--     and coalesce(qual,'') not like '%is_bureau%'
--     and coalesce(with_check,'') not like '%is_bureau%';
--
-- SCÉNARIO D'ATTAQUE (DEV, ou transaction annulée) : un adhérent connecté
-- ne doit rien pouvoir écrire. Récupérer l'id d'un compte adhérent :
--   select user_id from public.profiles where role = 'adherent' limit 1;
--
--   begin;
--   set local role authenticated;
--   select set_config('request.jwt.claims',
--     json_build_object('sub', '<uuid adhérent>', 'role', 'authenticated')::text, true);
--
--   insert into public.news (id, title) values (999999, 'test');   -- ERREUR attendue : violates row-level security policy
--   rollback;
--
-- Relancer begin + set local role + set_config pour CHAQUE tentative suivante
-- (une erreur annule la transaction en cours) :
--   delete from public.competitions;                                -- attendu : DELETE 0
--   update public.grades set hidden = true;                         -- attendu : UPDATE 0
--   update public.galerie set data = '{}'::jsonb where id = 1;      -- attendu : UPDATE 0
--   insert into public.saison (id, data) values (2, '{}');          -- ERREUR attendue (RLS)
--   insert into storage.objects (bucket_id, name) values ('galerie', 'x');  -- ERREUR attendue (RLS)
--   delete from storage.objects where bucket_id = 'news';           -- attendu : DELETE 0
--   select count(*) from public.grades where hidden = true;        -- attendu : 0 (masqués invisibles)
--
-- Contre-test : même transaction avec le `sub` d'un compte bureau
-- (select user_id from public.profiles where role = 'bureau') : les écritures
-- passent. Toujours terminer par rollback.
