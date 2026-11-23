-- =============================================================
-- MARQUAGE D'ENVIRONNEMENT D'UN PROJET SUPABASE — mark_env.sql
-- =============================================================
-- À exécuter dans Supabase : Dashboard > SQL Editor > New query > Run.
--
-- QUAND L'EXÉCUTER (UNE SEULE FOIS PAR PROJET Supabase) :
--   - 'prod' sur le projet ACTUEL (celui qui contient les vraies données) ;
--   - 'dev'  sur le FUTUR projet DEV (créé en T-106), AVANT d'y lancer
--     supabase/rebuild_database.sql.
--
-- CE QUE FAIT CE SCRIPT :
--   1) crée public.app_env (une seule ligne : 'dev' ou 'prod') si elle
--      n'existe pas, avec la RLS ACTIVÉE et AUCUNE policy : la table est
--      ILLISIBLE via l'API (PostgREST), seul le SQL Editor (rôle postgres)
--      y accède ;
--   2) inscrit la valeur choisie en tête de fichier (table temporaire
--      __env__, une seule ligne à éditer) ;
--   3) REFUSE de changer la valeur si une valeur DIFFÉRENTE est déjà
--      présente : on ne requalifie pas une base par accident.
--
-- À QUOI ÇA SERT (T-107) : les scripts destructifs (rebuild_database.sql,
-- seed_test_adherents.sql, setup_test_admin_account.sql) lisent cette marque
-- en tout début et lèvent une exception s'ils ne trouvent pas 'dev' → ils ne
-- peuvent tourner que sur une base marquée DEV. Le teardown de
-- rebuild_database.sql ne supprime PAS app_env : la marque survit à une
-- reconstruction complète de la base DEV.
--
-- REQUÊTE DE VÉRIFICATION : la requête en fin de script doit renvoyer la
-- ligne choisie ('dev' ou 'prod'). Via l'API (rôle anon), la table doit
-- rester illisible (aucune policy) : tester avec
--   select * from public.app_env;   -- en tant qu'anon → erreur « permission denied »
-- =============================================================

-- =============================================================
-- ⚠️ VALEUR À ÉDITER (UNE SEULE) : 'dev' ou 'prod'
-- =============================================================
-- Laissez '__A_CHOISIR__' → le garde-fou ci-dessous bloque l'exécution.
drop table if exists __env__;
create temporary table __env__ (env text not null);
insert into __env__ (env) values ('__A_CHOISIR__');

-- Garde-fou : lève une exception tant que la valeur n'a pas été choisie
-- (le SQL Editor exécute tout en une seule transaction → rien n'est modifié).
do $$
begin
    if not exists (select 1 from __env__ where env in ('dev', 'prod')) then
        raise exception 'Valeur d''environnement non choisie : remplacez __A_CHOISIR__ en tête de fichier par ''dev'' ou ''prod'' avant d''exécuter ce script.';
    end if;
end $$;

-- 1) Table de marquage (RLS activée, AUCUNE policy → illisible via l'API) ---
create table if not exists public.app_env (
    env text primary key check (env in ('dev', 'prod'))
);
alter table public.app_env enable row level security;
-- Aucune policy créée VOLONTAIREMENT : sans policy, PostgREST refuse tout
-- accès (anon comme authenticated) ; seul le SQL Editor (owner) peut lire.

-- 2) Insertion de la valeur choisie, avec refus de requalification --------
do $$
declare
    v_env  text := (select env from __env__);
    v_deja text;
begin
    select env into v_deja from public.app_env limit 1;
    if v_deja is not null and v_deja <> v_env then
        raise exception 'public.app_env contient déjà ''%'' : on ne requalifie pas une base par accident (valeur demandée : ''%'').', v_deja, v_env;
    end if;
    if v_deja is null then
        insert into public.app_env (env) values (v_env);
    end if;
end $$;

-- 3) Vérification (doit renvoyer exactement la ligne choisie) --------------
select env from public.app_env;

-- Nettoyage de la table temporaire (fin de session SQL Editor).
drop table if exists __env__;
