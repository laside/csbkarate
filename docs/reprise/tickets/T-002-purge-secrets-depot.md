# T-002 — Retirer les secrets des fichiers du dépôt

| Champ | Valeur |
|---|---|
| Statut | **Code intégré (Mistral) — ⏳ garde-fou à rejouer sur DEV** |
| Lot | 0 — urgence |
| Type | 🤖 agent |
| Taille | S |
| Dépend de | T-001 (le mot de passe exposé doit d'abord être changé) |
| Branche | `t-002-purge-secrets` |
| Migration réservée | — |
| Constat d'origine | C1 |

## Contexte
Deux scripts SQL de DEV contiennent un mot de passe réel en clair. Le dépôt est public. L'historique git ne sera pas réécrit : le mot de passe est considéré comme compromis et a été changé (T-001). Il s'agit d'empêcher que ça se reproduise.

## Objectif
Plus aucun secret dans les fichiers suivis par git, et des scripts qui **refusent de tourner** tant qu'on n'a pas saisi le mot de passe au moment de l'exécution.

## Fichiers concernés
- Modifiables : `supabase/setup_test_admin_account.sql`, `supabase/rebuild_database.sql` (section 3 uniquement : ce fichier réservé est explicitement autorisé ici).
- À lire : `supabase/seed_test_adherents.sql` (vérifier comment il définit les mots de passe des comptes `@seed.test`).

## Tâches
1. Remplacer le mot de passe littéral par un placeholder `__A_RENSEIGNER__`, déclaré **une seule fois** en tête de la section concernée.
2. Ajouter juste avant un bloc `do $$ … $$` qui lève une exception tant que le placeholder n'a pas été remplacé. Le garde-fou et l'appel `crypt(...)` doivent lire **la même valeur**, via une CTE ou une table temporaire d'une ligne.
3. Si `seed_test_adherents.sql` contient un mot de passe partagé commun, ce n'est acceptable que s'il est explicitement jetable et limité aux comptes `@seed.test`. Le documenter en commentaire, ou appliquer le même traitement.
4. Rechercher tout autre secret dans le dépôt, hors `.git`, avec les motifs suivants :
   - `service_role`, `sb_secret_` ;
   - `re_` suivi de 20 caractères ou plus (clé Resend) ;
   - `crypt('`, `password` suivi d'une chaîne littérale ;
   - `client_secret`, `BEGIN PRIVATE KEY`.

   Lister les résultats dans la PR, même si c'est « aucun ».

## Critères d'acceptation
- [ ] `git grep -n "crypt('"` ne montre plus aucun mot de passe littéral.
- [ ] Exécuter un des deux scripts sans modification échoue avec le message du garde-fou, sans rien modifier en base (tester sur DEV, ou relire attentivement s'il n'y a pas encore de DEV).
- [ ] Rapport de la recherche de secrets dans la PR.

## Hors périmètre
- Réécrire l'historique git (`filter-repo`) : non, le secret est déjà changé.
- La protection par environnement DEV/PROD des scripts (T-107).
