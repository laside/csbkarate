# T-111 — Mentions légales et identité du club

| Champ | Valeur |
|---|---|
| Statut | À faire — ⏳ attend les données du bureau |
| Lot | 1 — vitrine |
| Type | 🤝 mixte (données = 👤 bureau ; intégration = 🤖) |
| Taille | S |
| Dépend de | — |
| Branche | `t-111-contenu-legal` |
| Migration réservée | — |
| Constat d'origine | `[À REMPLIR]` dans `mentions-legales.html` et `pdf.js` |

## Données à fournir par le bureau (👤)
- Nom de l'association tel que déclaré, numéro RNA (W…), SIRET s'il existe.
- Adresse du siège, code postal.
- Directeur ou directrice de la publication (en général la présidence).
- Email et téléphone de contact publics.
- Hébergeur : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA. **À revérifier sur le site de Vercel** : l'adresse actuelle de la page (« 201 Mission St ») est peut-être périmée. Pour l'hébergeur, un lien de contact remplace le téléphone.

## Tâches (🤖)
1. `site/mentions-legales.html` : remplacer tous les `[À REMPLIR]`, et ajouter ou mettre à jour une section **Données personnelles** :
   - la vitrine ne collecte pas de données ;
   - la mesure d'audience Vercel Web Analytics fonctionne sans cookie et anonymement ;
   - le contact pour exercer ses droits.

   Le traitement des données d'adhérents (module gestion) aura sa propre page lors de la réouverture (T-403).
2. `gestion/assets/js/pdf.js`, constante `CLUB` : mêmes données (adresse, CP, email, téléphone, SIRET).
3. Reporter l'email et le téléphone de contact dans le bloc « Nous rejoindre » de l'accueil (T-105) et dans le footer.

## Critères d'acceptation
- [ ] `grep -rn "À REMPLIR\|\[CP\]\|CONTACT — T-111" site gestion` ne renvoie rien.
- [ ] Une facture de test générée en DEV affiche l'identité complète du club.
