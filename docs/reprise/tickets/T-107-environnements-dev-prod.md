# T-107 — Sélection DEV/PROD dans `supabase.js` et garde-fou des scripts destructifs

| Champ | Valeur |
|---|---|
| Statut | Partiel — 29/11/2026 : `mark_env.sql` 'prod' exécuté en PROD via connecteur (`app_env='prod'`, 0 ligne visible en rôle anon) ; `PROD_HOSTS` rempli (`csbkarate.com`, `csbkarate.vercel.app`) ; `ENVS.dev` = placeholders en attente de T-106-E (projet DEV) |
| Lot | 1 — vitrine |
| Type | 🤖 agent |
| Taille | M |
| Dépend de | T-103. Clés DEV fournies par T-106-E (placeholders acceptés, PR mergeable une fois remplies) |
| Branche | `t-107-environnements` |
| Migration réservée | — (script d'exploitation `supabase/ops/mark_env.sql`) |
| Constat d'origine | Séparation DEV/PROD (ADR-4) |

## Contexte
Aujourd'hui, le local, les previews et la prod parlent tous à la même base, et `rebuild_database.sql` (qui supprime toutes les tables) peut être lancé sur la prod par erreur.

## Objectif
1. `supabase.js` choisit automatiquement le projet selon le nom d'hôte : **PROD** sur les domaines de production des deux applis, **DEV** partout ailleurs (localhost, 127.0.0.1, previews `*.vercel.app`).
2. Les scripts destructifs refusent de tourner ailleurs que sur une base marquée `dev`.

## Fichiers concernés
- Modifiables : `site/assets/js/supabase.js` et `gestion/assets/js/supabase.js` (**miroirs : contenu identique**), `supabase/rebuild_database.sql`, `supabase/seed_test_adherents.sql`, `supabase/setup_test_admin_account.sql` (fichiers réservés, explicitement autorisés ici).
- Créer : `supabase/ops/mark_env.sql`.

## Tâches
1. `supabase.js` :
   - un objet `ENVS = { prod: { url, key }, dev: { url, key } }` ;
   - un tableau `PROD_HOSTS` (domaines de T-104, placeholders en attendant) ;
   - `window.CSB_ENV = 'prod' | 'dev'` ;
   - hors prod, un petit badge fixe « DEV » dans un coin de l'écran, en classes Tailwind **littérales**, pour que testeurs et IA sachent sur quelle base ils sont.
2. Ne pas toucher à `CSB_ADMIN_EMAIL` : c'est T-108.
3. `supabase/ops/mark_env.sql` : crée `public.app_env (env text primary key check (env in ('dev','prod')))` avec la RLS **activée et aucune policy**, donc illisible via l'API. Le script prend en paramètre l'environnement à inscrire, par une valeur à éditer en tête de fichier.
4. Ajouter en **tout début** de `rebuild_database.sql`, `seed_test_adherents.sql` et `setup_test_admin_account.sql` un bloc `do $$` qui lève une exception si `to_regclass('public.app_env')` est nul ou si la table ne contient pas `'dev'`.
5. Vérifier que la section de démolition de `rebuild_database.sql` ne supprime **pas** `app_env`.

## Critères d'acceptation
- [ ] En local, `window.CSB_ENV === 'dev'`, le badge s'affiche et les requêtes partent vers l'URL DEV (onglet Réseau).
- [ ] Sur le domaine de prod, `CSB_ENV === 'prod'` et aucun badge.
- [ ] `rebuild_database.sql` lancé sur une base sans `app_env`, ou marquée `prod`, échoue **avant** toute modification.
- [ ] L'étape CI « miroirs identiques » (T-103) passe.
