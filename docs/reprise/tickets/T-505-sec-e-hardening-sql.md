# T-505 — SEC-E : hardening SQL (migration 0028) — REVOKE EXECUTE, email profiles contraint

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 5 — sécurité post-audit V1 |
| Type | 🤖 agent (exécution = 👤 en PROD) |
| Taille | S |
| Dépend de | — |
| Branche | `t-505-sec-e-hardening-sql` |
| Migration réservée | **0028** → `supabase/migrations/0028_hardening_fonctions_profiles.sql` |
| Constat d'origine | AUD-15, AUD-16 (+ incohérence 0017) — audit sécurité 2026-11-30 |

## Contexte
Le linter Supabase PROD remonte (WARN, vérifié le 2026-11-30) **7 fonctions SECURITY DEFINER exécutables par `anon`** via `/rest/v1/rpc/` : `emettre_facture(bigint)`, `ensure_profile()`, `handle_new_user()`, `is_bureau()`, `is_staff()`, `my_famille_id()`, `sync_profile_email_on_update()`. Postgres accorde `EXECUTE` à `PUBLIC` par défaut ; aucune migration ne révoque. Pas de chemin d'escalade identifié (elles dérivent toutes `auth.uid()`, et `emettre_facture` garde `is_bureau()` en interne), mais la surface d'appel est inutile. Par ailleurs `profiles_insert_own` (0019) ne contraint pas la colonne `email` : un compte peut insérer sa ligne avec un email arbitraire affiché au bureau (phishing). Enfin 0017 annonce l'édition autonome du profil (prenom/nom/telephone) mais aucune policy UPDATE ne la permet (fonctionnel, pas une faille).

## Objectif
Réduire la surface d'appel RPC à ce qui est strictement nécessaire et contraindre `profiles.email`.

## Fichiers concernés
- Modifiables : `supabase/migrations/0028_hardening_fonctions_profiles.sql` (nouveau), `supabase/rebuild_database.sql` (rejeu — intégrateur).
- À lire seulement : `supabase/migrations/0006`, `0013`, `0018`, `0019`.

## Tâches
1. Migration **0028** idempotente, en-tête commentée (pourquoi/quoi/test), DEV d'abord :
   ```sql
   revoke execute on function public.is_bureau() from public;
   revoke execute on function public.is_staff() from public;
   revoke execute on function public.my_famille_id() from public;
   revoke execute on function public.handle_new_user() from public;
   revoke execute on function public.ensure_profile() from public;
   revoke execute on function public.emettre_facture(bigint) from public;
   revoke execute on function public.sync_profile_email_on_update() from public;
   grant execute on function public.is_bureau() to authenticated, service_role;
   -- idem pour les 6 autres ; emettre_facture : grant déjà à authenticated, ajouter service_role
   ```
   (`handle_new_user` et `sync_profile_email_on_update` sont appelées par des triggers → exécutées comme leur propriétaire, le `revoke` from public ne casse pas les triggers ; ne **pas** révoquer `service_role`.)
2. `profiles_insert_own` : recréer la policy avec `with check (user_id = auth.uid() and role = 'adherent' and email = coalesce(auth.jwt()->>'email',''))`.
3. Optionnel (si le besoin d'édition autonome du profil est confirmé) : RPC `public.update_my_profile(p_prenom text, p_nom text, p_telephone text)` SECURITY DEFINER, `search_path = public`, qui ne touche que ces 3 colonnes pour `auth.uid()` ; l'appeler depuis l'espace membre. Sinon, corriger le commentaire de 0017.
4. Requête de vérification en commentaire : `select proname, proacl from pg_proc where pronamespace='public'::regnamespace and proname in (...)` — attendu : plus de `EXECUTE` pour `public`/`anon`.

## Critères d'acceptation
- [ ] En DEV, appelé en `anon` : `select public.is_bureau();` → erreur `permission denied` ; idem pour les 6 autres. En `authenticated` : OK.
- [ ] Scénario d'attaque (transaction annulée) : insert `profiles` avec un email différent du JWT → refusé RLS.
- [ ] Advisor Supabase DEV puis PROD : plus de WARN `anon_security_definer_function_executable` pour ces fonctions.
- [ ] Non-régression : login, `ensure_profile()` au login, émission de facture par le bureau, trigger `handle_new_user` à la création d'un compte (test DEV).

## Hors périmètre
- T-201/T-202 (colonnes staff, montants) ; les policies métier existantes.

## Vérification / scénario de test
- DEV : exécuter la migration 2× (idempotence), rejouer les scénarios ci-dessus, puis exécution PROD par 👤 + ligne dans `supabase/MIGRATIONS_LOG.md`.
