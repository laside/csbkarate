# T-206 — Suite de tests RLS en SQL (anon / adhérent / bureau)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 2 — gestion |
| Type | 🤖 agent |
| Taille | M |
| Dépend de | T-101 (étendue ensuite par T-201, T-202) |
| Branche | `t-206-tests-rls` |
| Migration réservée | — (`supabase/tests/`) |
| Constat d'origine | « La RLS est la seule barrière » (WORKFLOW.md §5), sans test aujourd'hui |

## Objectif
Un script `supabase/tests/rls_checks.sql`, exécutable d'un coup dans le SQL Editor de **DEV**, qui joue les scénarios d'attaque et de droits légitimes, puis affiche `OK` ou lève une exception sur le premier échec. **Aucune modification persistante** : chaque test tourne dans une transaction annulée, ou dans un `do $$ … $$` qui intercepte l'erreur attendue.

## Tâches
1. Préparation : récupérer les `uuid` de comptes de test DEV par email (un `bureau`, deux familles `@seed.test` distinctes, un `enseignant` si le seed en a). Garde-fou `app_env = 'dev'` (T-107).
2. Des helpers SQL locaux, par exemple :
   - `_as(uuid)` : positionne `role authenticated` et `request.jwt.claims` ;
   - `_as_anon()` ;
   - `_expect_denied(sql text)` et `_expect_ok(sql text)`, à base d'`execute` dans un bloc `begin … exception`.

   Les créer dans un schéma temporaire `rls_test`, supprimé en fin de script.
3. Scénarios minimum :
   - **anon** : lecture `news` OK ; écriture `news`/`competitions`/`galerie`/`grades` refusée ; lecture `adherents` vide ;
   - **adhérent A** : ne lit pas les familles, adhérents ou pièces Storage de B ; ne peut pas écrire dans `news`, `storage.objects` (`news`/`galerie`), `paiements`, `factures` ; ne peut pas mettre à jour `dossiers` ; ne peut pas modifier `profiles.role` ;
   - **adhérent A, après T-201** : auto-validation neutralisée ;
   - **adhérent A, après T-202** : dossier incohérent refusé ;
   - **bureau** : peut tout faire sur ces tables (en transaction annulée).
4. Documenter en tête : « à relancer après chaque migration, sur DEV ; sur PROD, ne lancer que la partie lecture des policies (`pg_policies`), jamais les écritures ».

## Critères d'acceptation
- [ ] Le script passe entièrement sur DEV après 0021.
- [ ] Revenir temporairement en arrière sur une policy (sur DEV) fait échouer le test correspondant, avec un message qui la nomme.
- [ ] Le script laisse la base identique (comptages avant/après dans la PR).
