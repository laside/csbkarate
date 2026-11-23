# T-004 — Relever l'état réel de la base et tenir un journal des migrations

| Champ | Valeur |
|---|---|
| Statut | **Journal créé (Mistral) — ⏳ requête de contrôle 0007→0020 à lancer par le propriétaire** |
| Lot | 0 |
| Type | 🤝 mixte (requêtes = humain ; fichier journal = agent) |
| Taille | S |
| Dépend de | — |
| Branche | `t-004-journal-migrations` |
| Migration réservée | — |
| Constat d'origine | « le repo ne garde pas la trace des migrations exécutées » |

## Contexte
Les migrations `supabase/migrations/0001…0020` sont exécutées **à la main** dans le SQL Editor. Personne ne sait lesquelles ont tourné en base. Le projet Supabase gratuit est probablement **en pause** après 5 mois d'inactivité.

## Tâches
1. 👤 Réactiver le projet Supabase s'il est en pause (dashboard).
2. 👤 Exécuter la requête suivante et copier le résultat dans la PR :
   ```sql
   select
     to_regclass('public.factures') is not null as m0013,
     exists (select 1 from information_schema.columns where table_name='tarifs' and column_name='tarif_licence') as m0015,
     to_regclass('public.saisons') is not null as m0016,
     exists (select 1 from information_schema.columns where table_name='profiles' and column_name='prenom') as m0017,
     exists (select 1 from information_schema.columns where table_name='familles' and column_name='email') as m0018,
     to_regprocedure('public.ensure_profile()') is not null as m0019,
     exists (select 1 from information_schema.columns where table_name='adherents' and column_name='statut_validation') as m0020,
     (select count(*) from public.saisons where active) as saisons_actives;
   ```
3. 👤 Exporter l'état des policies (base de travail pour T-101 et T-206) :
   ```sql
   select schemaname, tablename, policyname, roles, cmd, qual, with_check
   from pg_policies where schemaname in ('public','storage') order by 1,2,3;
   ```
4. 👤 Exécuter les migrations manquantes **dans l'ordre**. Elles sont toutes idempotentes.
5. 🤖 Créer `supabase/MIGRATIONS_LOG.md` : un tableau `Migration | DEV (date) | PROD (date) | Exécuté par | Remarque`, une ligne par migration de 0001 à 0020, rempli d'après le résultat. Ajouter en tête la règle : « toute exécution en DEV ou en PROD ajoute une ligne ou une date ici ».

## Critères d'acceptation
- [ ] Toutes les colonnes de la requête valent `true` et `saisons_actives = 1`.
- [ ] `supabase/MIGRATIONS_LOG.md` existe et reflète l'état réel de PROD. La colonne DEV reste vide tant que DEV n'existe pas (T-106).
- [ ] La liste des policies est jointe à la PR.
