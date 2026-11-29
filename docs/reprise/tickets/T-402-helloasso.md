# T-402 — Phase 3 : paiement HelloAsso (spécification puis réalisation)

| Champ | Valeur |
|---|---|
| Statut | À faire — **étape 1 = spécification uniquement** |
| Lot | 4 — fonctionnalités |
| Type | 🤝 mixte |
| Taille | L |
| Dépend de | T-202, T-304 (montant calculé côté serveur) |
| Branche | `t-402-helloasso-spec` (document), puis `t-402-helloasso` |
| Migration réservée | à attribuer |
| Constat d'origine | Phase 3 de la feuille de route d'origine |

## Contraintes déjà actées (CLAUDE.md)
- Le `client_secret` HelloAsso ne vit **que côté serveur**. Il faut une fonction serverless : Vercel Function dans `gestion/api/`, ou Edge Function Supabase.
- Coût 0 € : HelloAsso se rémunère par les contributions volontaires des payeurs.
- Le paiement « au club » (chèque, espèces) reste possible : il faut **réconcilier sans double comptage**.

## Étape 1 — livrable : `docs/specs/helloasso.md`
À trancher et à documenter :
1. Qui déclenche le paiement (le référent depuis l'Espace Famille), pour quel montant (le `montant_total` du dossier, recalculé côté serveur), et en 1 ou 3 fois.
2. Où tourne le code serveur : Vercel Function ou Supabase Edge Function. Pour mémoire, `notify` est déjà une Edge Function, ce qui évite d'ajouter un `vercel.json` ou un dossier `api`.
3. Le webhook de retour : vérification de la signature, idempotence (un même `paymentId` ne crée pas deux `paiements`), écriture des `paiements` en `service_role`.
4. La réconciliation avec les encaissements manuels, et les cas d'annulation ou de remboursement.
5. Le plan de test en environnement *sandbox* HelloAsso.

## Critères d'acceptation (étape 1)
- [ ] Spécification relue et validée par le propriétaire et le trésorier, avant toute ligne de code.
