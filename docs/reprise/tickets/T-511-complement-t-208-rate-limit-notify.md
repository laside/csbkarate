# T-511 — Complément T-208 : rate-limit + assainissement de l'Edge Function `notify`

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 5 — sécurité post-audit V1 (complément du lot 2) |
| Type | 🤝 mixte (code 🤖, déploiement 👤) |
| Taille | S |
| Dépend de | T-208 (déploiement de la fonction + secrets Resend) |
| Branche | `t-511-notify-rate-limit` |
| Migration réservée | **0031** → `supabase/migrations/0031_notify_log.sql` (si table de log retenue) |
| Constat d'origine | AUD-14 — audit sécurité 2026-11-30 |

## Contexte
`supabase/functions/notify/index.ts` vérifie bien le JWT et le rôle (référent pour `new_member`, bureau pour `validation`), résout les destinataires côté serveur, échappe le corps HTML, lit les secrets via `Deno.env` ✔. Mais : **aucun rate-limit** (tout `authenticated` peut spammer les emails des bureaux — quota Resend free 100/jour, compte suspendu = plus de notifications) ; le **sujet** `` `CSB Karaté — inscription de ${a.prenom}` `` n'est pas assaini (un `\n` injecté via API direct = tentative d'injection d'en-tête SMTP) ; la distinction 404 « adhérent introuvable » vs 403 « accès refusé » permet d'énumérer les `adherent_id`.

## Objectif
Limiter les appels par utilisateur, assainir le sujet, uniformiser les erreurs.

## Fichiers concernés
- Modifiables : `supabase/functions/notify/index.ts`, `supabase/migrations/0031_notify_log.sql` (nouveau, optionnel selon la solution retenue), `supabase/rebuild_database.sql` (rejeu — intégrateur).
- À lire seulement : `docs/reprise/tickets/T-208-deploiement-notify.md`.

## Tâches
1. Rate-limit : table `public.notify_log (id, user_id uuid, type text, created_at)` + RLS (insert via la fonction seulement, lecture bureau) ; dans la fonction, compter les appels de `auth.uid()` sur la dernière heure → au-delà de 5, renvoyer 429. Alternative plus simple si retenue : pg_cron + table, ou limite côté Resend — documenter le choix.
2. Sujet : `subject.replace(/[\r\n]+/g, ' ')` avant envoi (et idem pour tout champ interpolé dans le sujet).
3. Erreurs : même réponse 403 générique pour « introuvable » et « non autorisé » (pas de 404 distinct).
4. 👤 : déployer avec « Verify JWT » **activé** (vérifié dans le dashboard), secrets `RESEND_API_KEY`/`NOTIFY_FROM` côté serveur uniquement.

## Critères d'acceptation
- [ ] Test (DEV, compte adhérent) : 6 appels `new_member` en 1 h → le 6e renvoie 429 ; le bureau a reçu 5 emails max.
- [ ] Test : `prenom` contenant `\r\nBcc: evil@x` → l'email part avec un sujet sur une ligne, sans en-tête injecté.
- [ ] Test : appel avec un `adherent_id` inexistant vs appartenant à une autre famille → même code 403, même message.
- [ ] Déploiement PROD 👤 + note dans MIGRATIONS_LOG.md.

## Hors périmètre
- Le déploiement Resend lui-même (T-208) ; les gabarits d'emails.

## Vérification / scénario de test
- DEV avec la fonction déployée en local (`supabase functions serve`) ou sur branche DEV : scénarios ci-dessus.
