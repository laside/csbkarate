-- =============================================================
-- COMPTE DE TEST ADMIN / BUREAU — mot de passe + rôle
-- =============================================================
-- À exécuter dans Supabase : Dashboard > SQL Editor > New query > Run.
--
-- BUT : (ré)initialiser le compte de test PARTAGÉ « admin@csbk.com » pour la
-- recette par le bureau :
--   1) mot de passe = __A_RENSEIGNER__ (placeholder à remplacer avant exécution — voir le garde-fou de la section 1) (+ email marqué confirmé),
--   2) rôle « bureau » (accès complet à l'Espace Bureau + écriture CMS).
--
-- ⚠️ Le compte doit déjà exister (créé via Authentication > Add user).
-- ⚠️ DEV / recette uniquement, compte partagé jetable — ne JAMAIS faire ça
--    sur un compte personnel.
--
-- pgcrypto (crypt / gen_salt) est fourni par Supabase. Si l'erreur
-- « function crypt(...) does not exist » apparaît, exécuter d'abord :
--   create extension if not exists pgcrypto with schema extensions;
-- ou préfixer les appels : extensions.crypt(...) / extensions.gen_salt('bf').
-- =============================================================

-- =============================================================================
-- GARDE-FOU D'ENVIRONNEMENT (T-107) — NE PAS RETIRER
-- =============================================================================
-- Script réservé à une base marquée DEV : public.app_env doit exister et
-- contenir 'dev' (marquage fait une fois par projet via supabase/ops/mark_env.sql).
-- Le SQL Editor exécute le script entier en UNE SEULE transaction : l'exception
-- ci-dessous stoppe donc tout AVANT toute modification.
do $$
begin
    if to_regclass('public.app_env') is null
       or not exists (select 1 from public.app_env where env = 'dev') then
        raise exception 'Script réservé à une base marquée DEV (cf. supabase/ops/mark_env.sql) : public.app_env est absente ou ne contient pas ''dev'' — aucune modification effectuée.';
    end if;
end $$;

-- 1) Mot de passe + email confirmé -----------------------------
-- Le mot de passe du compte de test est déclaré UNE SEULE FOIS ici, dans la
-- table temporaire `_mdp_admin` d'une ligne : remplacez le placeholder
-- __A_RENSEIGNER__ par le mot de passe choisi AVANT d'exécuter ce script
-- (ne JAMAIS commiter la valeur réelle — dépôt public). Le garde-fou et
-- l'appel à crypt(...) ci-dessous lisent LA MÊME valeur via cette table.
drop table if exists _mdp_admin;
create temporary table _mdp_admin (mdp text not null);
insert into _mdp_admin (mdp) values ('__A_RENSEIGNER__');

-- Garde-fou : lève une exception (qui annule tout le script) tant que le
-- placeholder n'a pas été remplacé => rien n'est modifié en base.
do $$
begin
    if exists (select 1 from _mdp_admin where mdp = '__A_RENSEIGNER__') then
        raise exception 'Mot de passe du compte de test non renseigné : remplacez __A_RENSEIGNER__ par le mot de passe choisi avant d''exécuter ce script — ne commitez jamais la valeur réelle.';
    end if;
end $$;

update auth.users
set encrypted_password = (select crypt(mdp, gen_salt('bf')) from _mdp_admin),
    email_confirmed_at = coalesce(email_confirmed_at, now()),
    updated_at         = now()
where email = 'admin@csbk.com';

-- 2) Rôle « bureau » (upsert, au cas où le profil n'existe pas encore) ---
insert into public.profiles (user_id, role, email)
select id, 'bureau', email
from auth.users
where email = 'admin@csbk.com'
on conflict (user_id) do update
    set role  = 'bureau',
        email = excluded.email;

-- 3) Vérification (doit renvoyer 1 ligne : admin@csbk.com | bureau) ------
select u.email, p.role
from auth.users u
join public.profiles p on p.user_id = u.id
where u.email = 'admin@csbk.com';

-- Nettoyage de la table temporaire (fin de session SQL Editor).
drop table if exists _mdp_admin;
