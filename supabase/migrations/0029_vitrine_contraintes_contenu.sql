-- =====================================================================
-- Migration 0029 — Contraintes de contenu vitrine (T-502, audit sécurité 2026-11-30)
-- =====================================================================
-- POURQUOI (AUD-05, AUD-11 de l'audit du 2026-11-30)
--   1) `galerie.js` acceptait n'importe quelle URL http(s) comme `src` d'image sans
--      échappement → XSS stocké possible si la table `galerie` est compromise.
--      Le front whiteliste désormais les seules URL publiques du bucket `galerie` ;
--      côté base, on verrouille en plus les chemins autorisés dans le bucket.
--   2) `grades.couleur_hex` était injecté dans un attribut style= sans validation →
--      injection de propriétés CSS. On ajoute un CHECK #RRGGBB.
--
-- QUOI (idempotent)
--   - CHECK `grades.couleur_hex ~ '^#[0-9a-fA-F]{6}$'` (backfill des valeurs non conformes).
--   - Policies Storage `galerie` insert/update : préfixes autorisés uniquement
--     `le club/`, `competitions/`, `entrainements/`, `stages/<slug>/`.
--
-- COMMENT TESTER
--   1. Exécuter deux fois : aucune erreur (idempotent).
--   2. Requêtes de vérification en fin de fichier.
--   3. Scénarios d'attaque en fin de fichier (transaction annulée).
-- =====================================================================

-- 1) grades.couleur_hex : format hex strict
update public.grades set couleur_hex = '#E63946' where couleur_hex !~ '^#[0-9a-fA-F]{6}$';
alter table public.grades drop constraint if exists grades_couleur_hex_format;
alter table public.grades add constraint grades_couleur_hex_format check (couleur_hex ~ '^#[0-9a-fA-F]{6}$');

-- 2) bucket public `galerie` : chemins autorisés uniquement (défense en profondeur côté serveur)
drop policy if exists "galerie_insert_auth" on storage.objects;
create policy "galerie_insert_auth"
    on storage.objects for insert
    to authenticated
    with check (
        bucket_id = 'galerie'
        and public.is_bureau()
        and name ~ '^(le club|competitions|entrainements|stages/[a-z0-9-]+)/'
    );

drop policy if exists "galerie_update_auth" on storage.objects;
create policy "galerie_update_auth"
    on storage.objects for update
    to authenticated
    using (
        bucket_id = 'galerie'
        and public.is_bureau()
        and name ~ '^(le club|competitions|entrainements|stages/[a-z0-9-]+)/'
    )
    with check (
        bucket_id = 'galerie'
        and public.is_bureau()
        and name ~ '^(le club|competitions|entrainements|stages/[a-z0-9-]+)/'
    );

-- =====================================================================
-- VÉRIFICATION (à exécuter après la migration)
-- =====================================================================
--   select conname, pg_get_constraintdef(oid) from pg_constraint
--   where conrelid = 'public.grades'::regclass and conname = 'grades_couleur_hex_format';
--   -- attendu : CHECK (couleur_hex ~ '^#[0-9a-fA-F]{6}$')
--
--   select policyname, cmd, qual, with_check from pg_policies
--   where schemaname = 'storage' and tablename = 'objects'
--     and policyname in ('galerie_insert_auth','galerie_update_auth');
--   -- attendu : bucket_id = 'galerie' AND is_bureau() AND name ~ '^(le club|...)/'
--
-- SCÉNARIO D'ATTAQUE (DEV, transaction annulée, sub d'un compte bureau) :
--   begin;
--   set local role authenticated;
--   select set_config('request.jwt.claims',
--     json_build_object('sub', '<uuid bureau>', 'role', 'authenticated')::text, true);
--
--   update public.grades set couleur_hex = 'red;position:fixed;inset:0'
--   where id = (select min(id) from public.grades);          -- ERREUR attendue : CHECK
--   insert into storage.objects (bucket_id, name) values
--     ('galerie', '../../news/x.webp');                        -- ERREUR attendue : policy (name)
--   insert into storage.objects (bucket_id, name) values
--     ('galerie', 'stages/ok-2026/x.webp');                    -- OK attendu
--   rollback;
-- =====================================================================
