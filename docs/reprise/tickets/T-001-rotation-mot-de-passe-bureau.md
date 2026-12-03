# T-001 — Changer le mot de passe du compte bureau et consulter les logs Auth

| Champ | Valeur |
|---|---|
| Statut | Fait — 24/11/2026 (rotation SQL faite par le propriétaire ; mdp compromis [mot de passe révoqué — masqué] confirmé dans `rebuild_database.sql:1718` et `setup_test_admin_account.sql:23` sur `main`, depuis le commit `041098e`) |
| Lot | 0 — urgence |
| Type | 👤 humain |
| Taille | S |
| Dépend de | — |
| Branche | — (aucun code) |
| Migration réservée | — |
| Constat d'origine | C1 |

## Contexte
Le dépôt GitHub est **public**, et le mot de passe du compte `admin@csbk.com` y est en clair, dans `supabase/setup_test_admin_account.sql` et `supabase/rebuild_database.sql` (depuis le commit `041098e`). Ce compte a le rôle `bureau`, avec accès complet aux dossiers des adhérents, mineurs compris, aux paiements et aux factures. C'est aussi l'email de connexion utilisé par le site.

## Objectif
L'ancien mot de passe ne donne plus accès à rien. On sait si quelqu'un l'a utilisé.

## Tâches
1. Supabase (projet actuel) > **Authentication > Users** > `admin@csbk.com` > réinitialiser le mot de passe. Le nouveau doit être long et aléatoire, et rangé dans un gestionnaire de mots de passe. **Ne l'écrire dans aucun fichier du dépôt.**
2. **Logs > Auth** (ou Logs Explorer) : chercher les connexions de ce compte depuis juin 2026. Noter toute IP ou date inattendue.
3. SQL Editor : vérifier que personne ne s'est promu.
   ```sql
   select email, role, created_at from public.profiles
   where role in ('bureau','enseignant') order by created_at;
   ```
4. Vérifier rapidement que le contenu public (`news`, `competitions`, `galerie`, `grades`) n'a pas été altéré.
5. Faire de même pour tout autre compte dont le mot de passe aurait circulé (captures, messages…).

## Résultat (24/11/2026)
- Rotation faite en SQL (`extensions.crypt` sur `auth.users.encrypted_password`), ancien [mot de passe révoqué — masqué] confirmé inactif.
- **A** : 12 comptes privilégiés = `user1@exemple.test` (propriétaire), `admin@csbk.com`, et 10 comptes `@seed.test` (jeu de test, mdp vide, jamais connectés). **Aucun compte inconnu.**
- **B** : 9 comptes de test non-seed créés en juin-juillet 2026 (`a.b@c.com`, `a@f.com`, `ab@dot.com`, `test@test.com`, `user2@exemple.test`, `user3@exemple.test`, `f@m.vp`, `a.a@a.com`, `user4@exemple.test`) — créés quand l'inscription était ouverte (C2), rôle `adherent` par défaut, **plus aucun droit d'écriture depuis la migration 0021** (23/11). À purger en PROD → reporté à T-106.
- **C** : `auth.audit_log_entries` vide pour `admin@csbk.com` sur la période (rétention logs) ; `last_sign_in_at` = 23/11/2026 22:30 = connexion légitime du propriétaire. **Aucune alerte.**
- **D** : `grades` conforme (kyu/dan, `hidden=false`) ; news/competitions/galerie à contrôler visuellement (aucune alerte connue).

## Critères d'acceptation
- [x] L'ancien mot de passe est refusé à la connexion. ✅ 24/11/2026 — rotation faite en SQL (`auth.users.encrypted_password`), ancien [mot de passe révoqué — masqué] confirmé inactif par le propriétaire
- [x] Liste des comptes `bureau`/`enseignant` relue : aucun compte inconnu. ✅ 24/11/2026 — requête A : propriétaire + admin + seeds uniquement
- [x] Conclusion des logs transmise à l'intégrateur. ✅ 24/11/2026 — requête C : aucune entrée d'audit suspecte ; dernière connexion admin = 23/11 22:30 (propriétaire)

## Hors périmètre
- Supprimer le compte partagé : on le fera après T-108 (comptes nominatifs), dans T-106.
