# T-403 — Rouvrir les inscriptions en ligne (go-live gestion)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 4 — clôture |
| Type | 👤 humain (+ 🤖 pour le lien depuis la vitrine) |
| Taille | S |
| Dépend de | tout le lot 2 ; T-301 et T-303 recommandés |
| Branche | `t-403-lien-inscription` (bouton sur la vitrine) |
| Migration réservée | — |

## Liste de contrôle
- [ ] Lot 2 entièrement mergé. Migrations 0022 à 0024 exécutées en PROD et notées dans le journal.
- [ ] Suite RLS (T-206) au vert sur DEV, et vérification des policies sur PROD.
- [ ] Parcours complet sur une preview reliée à DEV : inscription → validation des pièces → encaissement → attestation (montant = encaissé) → facture (montant = `factures.montant`, identité du club complète).
- [ ] `notify` déployée en PROD (T-208), ou décision écrite de s'en passer.
- [ ] Page « Données personnelles » de la gestion : finalités, durées (T-209), droits, contact.
- [ ] Décision sur la **confirmation d'email** Supabase. Si on l'active, le parcours d'inscription doit être adapté, car il suppose une session immédiate après le `signUp`. Si on la laisse désactivée, n'importe quelle adresse peut créer un compte. Les tickets T-201 et T-202 limitent ce qu'un compte inconnu peut faire, mais ne l'empêchent pas d'exister.
- [ ] Saison d'inscription créée et active, avec ses cours et ses prix.

## Bascule
1. 👤 Supabase PROD : réactiver « Allow new users to sign up ».
2. 🤖 Vitrine : le bloc « Nous rejoindre » pointe vers `GESTION_URL + '/inscription.html'`, via une constante définie dans `site/assets/js/main.js`.
3. Taguer : `git tag gestion-v1.0`.
