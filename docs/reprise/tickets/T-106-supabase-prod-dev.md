# T-106 — Supabase : inscriptions fermées, purge des données de test PROD, création de DEV

| Champ | Valeur |
|---|---|
| Statut | Fait (A/B/C/E) — 29/11/2026 : inscriptions fermées (test signUp → 422 ✅), backup JSON dans `D:\4-CSBKARATE\backups\prod-2026-11-29`, purge PROD via connecteur (reste 2 users, 0 seed, 1 famille, 2 adhérents, 1 dossier), 5 objets storage orphelins à supprimer via dashboard Storage, projet DEV créé (`jmvkfaiowhirkwijzpph`, env=dev, rebuild+seeds OK : 15 tables, 21 users, 20 adhérents), `ENVS.dev` rempli. Reste D (comptes nominatifs + suppression admin@csbk.com) après T-108 |
| Lot | 1 — vitrine |
| Type | 🤝 mixte (dashboards et exécution = 👤 ; script de purge = 🤖) |
| Taille | M |
| Dépend de | T-004. Étape C après T-107 (garde-fou). Étape D après T-108 (login nominatif) |
| Branche | `t-106-ops-purge` (pour le script de purge uniquement) |
| Migration réservée | — (scripts d'exploitation dans `supabase/ops/`) |
| Constat d'origine | ADR-3, ADR-4, ADR-5 |

## Contexte
Le projet Supabase actuel contient le vrai contenu (actualités, galerie, images), mais aussi des **données de test** : comptes et adhérents en `@seed.test`, compte partagé `admin@csbk.com`. Il devient **PROD**. Un nouveau projet **DEV** recevra les tests et les scripts destructifs.

## Tâches
**A. Fermer les inscriptions (👤, tout de suite)**
1. Authentication > Sign In / Providers : désactiver **« Allow new users to sign up »**. Les comptes existants peuvent toujours se connecter.

**B. Sauvegarder (👤, avant toute purge)**
2. Le plan gratuit ne fournit pas de sauvegarde téléchargeable. Exporter en CSV (Table Editor > Export) au minimum : `news`, `competitions`, `galerie`, `grades`, `saisons`, `cours`, `profiles`, et les tables de gestion si elles contiennent des données réelles.

**C. Purger les données de test (🤖 prépare, 👤 exécute)**
3. 🤖 Écrire `supabase/ops/purge_test_data_prod.sql` en deux parties :
   - une partie **aperçu** (`select count(*)…`) qui liste ce qui serait supprimé : utilisateurs `%@seed.test`, leurs familles, adhérents, dossiers et paiements (cascades de 0006), ainsi que les objets Storage `dossiers/<uid>/…` de ces comptes ;
   - une partie **suppression** dans un `begin … commit`, commentée par défaut.

   Le script commence par le garde-fou d'environnement de T-107, en version **prod autorisée**. S'inspirer du nettoyage en bas de `supabase/seed_test_adherents.sql`.
4. 👤 Lancer l'aperçu, vérifier les chiffres, puis la suppression. Supprimer les objets Storage correspondants depuis le dashboard : la suppression SQL directe de `storage.objects` est bloquée par Supabase.

**D. Comptes nominatifs (👤, après le merge de T-108)**
5. Créer un compte par membre du bureau (Authentication > Add user), puis le promouvoir :
   ```sql
   update public.profiles set role = 'bureau' where email = '<email>';
   ```
6. Une fois les comptes nominatifs testés, **supprimer** `admin@csbk.com`.

**E. Projet DEV (👤)**
7. Créer un 2e projet Supabase (gratuit), puis :
   - le marquer `dev` (script de T-107) ;
   - exécuter `supabase/rebuild_database.sql` ;
   - créer les comptes de test (`setup_test_admin_account.sql`, `seed_test_adherents.sql`).
8. Transmettre à l'intégrateur l'URL et la clé `publishable` de DEV (ces valeurs sont publiques) pour `supabase.js` (T-107).
9. Mettre à jour `supabase/MIGRATIONS_LOG.md` (colonne DEV).

## Critères d'acceptation
- [x] En PROD, un `signUp` renvoie « Signups not allowed ». ✅ 29/11 — 422 `signup_disabled` via API
- [~] En PROD, `select count(*) from auth.users where email like '%@seed.test'` = 0 ✅ (purge faite). Le compte `admin@csbk.com` n'existe plus ⏳ étape D, après T-108 (comptes nominatifs)
- [x] Le projet DEV est opérationnel, avec ses comptes de test. ✅ 29/11 — `csbkarate-dev` (`jmvkfaiowhirkwijzpph`), env=dev, 15 tables, admin@csbk.com + 20 seeds
