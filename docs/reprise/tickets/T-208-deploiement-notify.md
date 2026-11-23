# T-208 — Déployer l'Edge Function `notify` et Resend

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 2 — gestion |
| Type | 🤝 mixte |
| Taille | S |
| Dépend de | T-106 (DEV existant), domaine du club (T-104) pour l'expéditeur |
| Branche | `t-208-notify` (seulement si le code change) |
| Migration réservée | — |
| Constat d'origine | TODO Espace Famille (emails non envoyés) |

## Contexte
`supabase/functions/notify/index.ts` (Deno + Resend) envoie deux emails :
- `new_member`, au bureau, quand un adhérent est ajouté ;
- `validation`, à la famille, quand le bureau accepte ou refuse.

Le code a été relu, et les droits sont correctement vérifiés côté serveur. La fonction n'a jamais été déployée, et les appels échouent sans bruit.

## Tâches
1. 👤 Créer un compte Resend. Vérifier le domaine du club (enregistrements DNS fournis par Resend).
2. 👤 Déployer la fonction depuis le Dashboard (Edge Functions > Deploy, coller le code), d'abord sur **DEV**, puis sur PROD. Garder « Verify JWT » activé.
3. 👤 Secrets : `RESEND_API_KEY`, `NOTIFY_FROM` (`CSB Karaté <no-reply@domaine>`), `BUREAU_FALLBACK` (optionnel).
4. 🤖 Si T-109 n'a pas déjà épinglé l'import `esm.sh/@supabase/supabase-js@2` de la fonction, l'épingler.
5. 🤖 Anti-abus simple : `new_member` est déclenchable par une famille. Refuser plus d'un envoi par adhérent, en ajoutant `notified_at` à la logique, ou en documentant que l'appel n'a lieu qu'une fois. Sans migration supplémentaire, documenter le risque et l'accepter.

## Critères d'acceptation
- [ ] DEV : l'ajout d'un adhérent depuis l'Espace Famille fait arriver l'email au compte bureau de test. L'acceptation fait arriver l'email à la famille.
- [ ] Les logs de la fonction ne montrent aucune erreur.
