# T-205 — Petits correctifs gestion

| Champ | Valeur |
|---|---|
| Statut | **Code intégré (merge `acffa17`) — ⏳ reste à tester en navigateur (Live Server)** |
| Lot | 2 — gestion |
| Type | 🤖 agent |
| Taille | S |
| Dépend de | T-103 |
| Branche | `t-205-correctifs-gestion` |
| Migration réservée | — |
| Constat d'origine | F6, F7, F9 + risques connus du rapport de démo (M1, M2) |

## Tâches
1. **F6 — uploads.** Tous les `storage.from('dossiers').upload(..., { upsert: true })` de `inscription.js` et `adherent.js` passent en `upsert: false`. Il n'existe pas de policy UPDATE sur ce bucket, et les chemins sont déjà uniques (horodatage). Lister les occurrences dans la PR.
2. **F7 — profil famille.** Dans `adherent.js`, `saveProfil` écrit dans `profiles`, mais aucune policy ne le permet à un adhérent : la requête touche 0 ligne, en silence. Supprimer cette écriture (la source qui fait foi est `familles`).
   - ⚠️ Ne **pas** ajouter de policy UPDATE sur `profiles` pour l'adhérent : elle lui permettrait de modifier son `role`.
3. **F9 — promotion d'un admin** (`membres.js`). Remplacer `.ilike('email', email)` par `.eq('email', email.trim().toLowerCase())`, car `_` et `%` sont des jokers dans un `ilike`. Vérifier que `profiles.email` est bien stocké en minuscules (c'est le cas avec Supabase Auth), sinon le signaler.
4. **M2 — photo perdue sans message.** Dans `inscription.js`, si la photo échoue (`catch`, `upErr`), garder l'inscription mais afficher dans l'écran de succès : « La photo de X n'a pas pu être envoyée : ajoutez-la depuis votre Espace Famille ».
5. **M1 — HEIC.** Message clair dans `files.js` pour `.heic`/`.heif` : « Format iPhone (HEIC) non accepté : exportez la photo en JPG ou faites une capture d'écran ». `files.js` est un **miroir** : modifier les deux copies.

## Critères d'acceptation
- [ ] `grep -rn "upsert: true" gestion` ne renvoie plus rien pour le bucket `dossiers`.
- [ ] DEV : téléversement d'une pièce, ajout d'un adhérent avec photo et inscription avec photo fonctionnent.
- [ ] Un fichier `.heic` affiche le nouveau message. Une photo en échec est signalée à l'utilisateur.
