# T-301 — Mise en page d'application pour la gestion (navigation, accueil par rôle)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 3 — ergonomie |
| Type | 🤖 agent |
| Taille | L |
| Dépend de | T-103 (idéalement après le lot 2, pour limiter les conflits dans `membres.js` / `adherent.js`) |
| Branche | `t-301-app-shell` |
| Migration réservée | — |
| Constat d'origine | Ergonomie : la gestion réutilise des morceaux de la vitrine ; deux portails de connexion séparés |

## Contexte
Aujourd'hui, `membres.html` (bureau) et `adherent.html` (famille) ont **chacun** leur propre portail de connexion, leur gestion du mot de passe oublié et leur propre toast, du code dupliqué. L'utilisateur doit savoir à l'avance sur quelle page aller.

## Objectif
Une appli de gestion cohérente :
- **une seule page de connexion** (`gestion/index.html`) qui redirige selon le rôle (`bureau` → Espace Bureau, `enseignant` → espace enseignant quand T-401 existera, sinon → Espace Famille) ;
- un **en-tête commun** : logo, navigation selon le rôle, nom de l'utilisateur, « Se déconnecter », lien « Retour au site » ;
- une **garde d'accès** partagée en haut de chaque page : non connecté → retour à la connexion ; mauvais rôle → page refusée.

## Tâches
1. Créer `gestion/assets/js/auth.js` (`window.CSBAuth`) :
   - `requireSession()`, `requireRole(roles)`, `currentProfile()` ;
   - `login(email, pwd)`, `logout()` ;
   - le mot de passe oublié et la réinitialisation, factorisés depuis `membres.js` et `adherent.js` (flux `type=recovery`).
2. `gestion/index.html` : formulaire de connexion unique, accessible (labels, `autocomplete`, Entrée), messages d'erreur en français.
3. `gestion/components/header.html` : version complète, responsive avec menu mobile.
4. Retirer les portails internes de `membres.html` et `adherent.html` au profit de `CSBAuth`.
5. Respecter la charte : Barlow Condensed en majuscules pour la navigation, palette `csb-*`, cartes Bento.

## Critères d'acceptation
- [ ] Un compte bureau arrive sur l'Espace Bureau, un compte famille sur l'Espace Famille. Les URL directes sont protégées dans les deux sens.
- [ ] Le mot de passe oublié fonctionne depuis la page unique.
- [ ] Aucune régression des fonctions existantes (tour complet sur DEV). Zéro erreur console, mobile et desktop.
