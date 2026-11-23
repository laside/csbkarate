# T-001 — Changer le mot de passe du compte bureau et consulter les logs Auth

| Champ | Valeur |
|---|---|
| Statut | À faire |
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

## Critères d'acceptation
- [ ] L'ancien mot de passe est refusé à la connexion.
- [ ] Liste des comptes `bureau`/`enseignant` relue : aucun compte inconnu.
- [ ] Conclusion des logs transmise à l'intégrateur.

## Hors périmètre
- Supprimer le compte partagé : on le fera après T-108 (comptes nominatifs), dans T-106.
