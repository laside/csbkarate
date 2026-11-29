# T-108 — Login admin CMS nominatif (email + mot de passe + vérification du rôle bureau)

| Champ | Valeur |
|---|---|
| Statut | Fait (core) — 29/11/2026, PR #47 mergée (`d5e9d32`), vérifié en prod sur csbkarate.com : champ admin-email + autocomplete, check rôle bureau dans admin.js, CSB_ADMIN_EMAIL = 0. Tâche 6 (username) en évolution séparée |
| Lot | 1 — vitrine |
| Type | 🤖 agent |
| Taille | S |
| Dépend de | T-101 (RLS bureau), T-107 (même fichier `supabase.js`) |
| Branche | `t-108-login-nominatif` |
| Migration réservée | — |
| Constat d'origine | C1 / ADR-5 (fin du compte partagé) |

## Contexte
Le mode admin du CMS (`site/assets/js/admin.js`, présent sur news, competitions, galerie, grades) se connecte avec un **email constant**, `window.CSB_ADMIN_EMAIL = 'admin@csbk.com'`, défini dans `supabase.js` : l'utilisateur ne saisit que le mot de passe. Ce compte partagé va être supprimé (T-106-D). L'Espace Bureau (`gestion/assets/js/membres.js:162`) pré-remplit aussi son champ email avec cette constante.

## Fichiers concernés
- Modifiables :
  - `site/assets/js/admin.js` ;
  - les modales de connexion de `site/news.html`, `site/competitions.html`, `site/galerie.html` et `site/grades.html` (IDs partagés, cf. en-tête d'`admin.js`) ;
  - `site/assets/js/supabase.js` et `gestion/assets/js/supabase.js` (miroirs) ;
  - `gestion/assets/js/membres.js` (seulement la ligne de pré-remplissage).

## Tâches
1. Ajouter un champ `<input id="admin-email" type="email" autocomplete="username">` dans les 4 modales, au-dessus du mot de passe. Ajouter aussi `autocomplete="current-password"` sur le champ mot de passe.
2. `admin.js` :
   - `signInWithPassword({ email, password })` ;
   - puis lecture de `profiles.role` pour l'utilisateur connecté ;
   - si le rôle n'est pas `bureau`, faire `signOut()` et afficher « Ce compte n'a pas les droits d'édition ».
3. « Mot de passe oublié » : utiliser l'email saisi (champ obligatoire, avec message s'il est vide) au lieu de la constante.
4. Supprimer `ADMIN_EMAIL` / `CSB_ADMIN_EMAIL` de `supabase.js`, et la ligne de pré-remplissage de `membres.js`.
5. Mettre à jour le commentaire d'en-tête d'`admin.js`.
6. **Nom d'utilisateur (demande propriétaire, 24/11)** : prévoir un login par **username** en complément de l'email — colonne `username` dans `public.profiles` (unique), connexion par username via une RPC qui mappe username → email, et à terme désactiver la connexion par simple email (ADR-5). Ne bloque pas T-108 : email + mdp d'abord, username en évolution juste après.

## Critères d'acceptation
- [x] `grep -rn CSB_ADMIN_EMAIL site gestion` ne renvoie rien.
- [x] Un compte `bureau` se connecte et peut éditer. Un compte `adherent` (DEV) voit le message de refus et n'a plus de session.
- [x] La touche Entrée valide le formulaire, et le gestionnaire de mots de passe du navigateur propose l'enregistrement.
