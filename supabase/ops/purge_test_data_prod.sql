-- =============================================================
-- PURGE DES DONNÉES DE TEST EN PROD — purge_test_data_prod.sql
-- T-106-C. À exécuter dans Supabase Dashboard > SQL Editor (projet PROD).
--
-- ⚠️ LIRE AVANT : exécuter d'abord la PARTIE 1 (aperçu), vérifier les
-- chiffres avec le propriétaire, puis décommenter la PARTIE 2.
-- =============================================================

-- =============================================================
-- GARDE-FOU D'ENVIRONNEMENT (T-107) — version PROD autorisée
-- =============================================================
do $$
begin
    if not exists (select 1 from public.app_env where env = 'prod') then
        raise exception 'Ce script ne tourne que sur une base marquée ''prod'' (public.app_env). Refus.';
    end if;
end $$;

-- =============================================================
-- PARTIE 1 — APERÇU (lecture seule) : ce qui serait supprimé
-- =============================================================
with test_users as (
    select id, email from auth.users
    where email like '%@seed.test'
       or email in ('a.b@c.com','a@f.com','ab@dot.com','test@test.com',
                    'lorenz911@hotmail.com','madjid.outenah@free.fr','f@m.vp',
                    'a.a@a.com','global.idfproject@gmail.com')
),
test_fam as (
    select f.id from public.familles f
    join test_users u on u.id = f.referent_user_id
)
select
    (select count(*) from test_users) as users_test,
    (select count(*) from public.profiles p join test_users u on u.id = p.user_id) as profiles_test,
    (select count(*) from test_fam) as familles_test,
    (select count(*) from public.adherents a join test_fam f on f.id = a.famille_id) as adherents_test,
    (select count(*) from public.dossiers d join test_fam f on f.id = d.famille_id) as dossiers_test,
    (select count(*) from public.paiements p
       join public.dossiers d on d.id = p.dossier_id
       join test_fam f on f.id = d.famille_id) as paiements_test,
    (select count(*) from public.factures fc join test_fam f on f.id = fc.famille_id) as factures_test,
    (select count(*) from storage.objects o
       join test_users u on o.name like u.id::text || '/%'
       where o.bucket_id = 'dossiers') as storage_obj_test,
    -- ce qui RESTE (vraies données, à conserver)
    (select count(*) from auth.users) - (select count(*) from test_users) as users_restants,
    (select count(*) from public.familles) - (select count(*) from test_fam) as familles_restantes,
    (select string_agg(email, ', ') from auth.users
      where email not like '%@seed.test'
        and email not in ('a.b@c.com','a@f.com','ab@dot.com','test@test.com',
                          'lorenz911@hotmail.com','madjid.outenah@free.fr','f@m.vp',
                          'a.a@a.com','global.idfproject@gmail.com')) as users_conserves;

-- =============================================================
-- PARTIE 2 — SUPPRESSION (décommenter après validation de l'aperçu)
-- =============================================================
-- begin;
--
-- with test_users as (
--     select id from auth.users
--     where email like '%@seed.test'
--        or email in ('a.b@c.com','a@f.com','ab@dot.com','test@test.com',
--                     'lorenz911@hotmail.com','madjid.outenah@free.fr','f@m.vp',
--                     'a.a@a.com','global.idfproject@gmail.com')
-- ),
-- test_fam as (
--     select f.id from public.familles f
--     join test_users u on u.id = f.referent_user_id
-- )
-- delete from public.paiements p
-- where p.dossier_id in (select d.id from public.dossiers d join test_fam f on f.id = d.famille_id);
--
-- with test_fam as (
--     select f.id from public.familles f
--     join auth.users u on u.id = f.referent_user_id
--     where u.email like '%@seed.test'
--        or u.email in ('a.b@c.com','a@f.com','ab@dot.com','test@test.com',
--                        'lorenz911@hotmail.com','madjid.outenah@free.fr','f@m.vp',
--                        'a.a@a.com','global.idfproject@gmail.com')
-- )
-- delete from public.factures fc
-- where fc.famille_id in (select id from test_fam);
--
-- with test_fam as (
--     select f.id from public.familles f
--     join auth.users u on u.id = f.referent_user_id
--     where u.email like '%@seed.test'
--        or u.email in ('a.b@c.com','a@f.com','ab@dot.com','test@test.com',
--                        'lorenz911@hotmail.com','madjid.outenah@free.fr','f@m.vp',
--                        'a.a@a.com','global.idfproject@gmail.com')
-- )
-- delete from public.dossiers d
-- where d.famille_id in (select id from test_fam);
--
-- with test_fam as (
--     select f.id from public.familles f
--     join auth.users u on u.id = f.referent_user_id
--     where u.email like '%@seed.test'
--        or u.email in ('a.b@c.com','a@f.com','ab@dot.com','test@test.com',
--                        'lorenz911@hotmail.com','madjid.outenah@free.fr','f@m.vp',
--                        'a.a@a.com','global.idfproject@gmail.com')
-- )
-- delete from public.adherents a
-- where a.famille_id in (select id from test_fam);
--
-- delete from public.familles f
-- where f.referent_user_id in (
--     select id from auth.users
--     where email like '%@seed.test'
--        or email in ('a.b@c.com','a@f.com','ab@dot.com','test@test.com',
--                     'lorenz911@hotmail.com','madjid.outenah@free.fr','f@m.vp',
--                     'a.a@a.com','global.idfproject@gmail.com')
-- );
--
-- delete from public.profiles p
-- where p.user_id in (
--     select id from auth.users
--     where email like '%@seed.test'
--        or email in ('a.b@c.com','a@f.com','ab@dot.com','test@test.com',
--                     'lorenz911@hotmail.com','madjid.outenah@free.fr','f@m.vp',
--                     'a.a@a.com','global.idfproject@gmail.com')
-- );
--
-- delete from auth.users
-- where email like '%@seed.test'
--    or email in ('a.b@c.com','a@f.com','ab@dot.com','test@test.com',
--                 'lorenz911@hotmail.com','madjid.outenah@free.fr','f@m.vp',
--                 'a.a@a.com','global.idfproject@gmail.com');
--
-- commit;
--
-- ⚠️ Storage : supprimer ensuite les objets restants des comptes test
-- (dashboard Storage > bucket dossiers), la suppression SQL directe de
-- storage.objects est bloquée par Supabase.
