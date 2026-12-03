# Décisions actées le 2026-11-30 (réponses du propriétaire à l'audit)

Liées à [AUDIT-SECURITE-2026-11-30.md](AUDIT-SECURITE-2026-11-30.md). Tickets : lot 5 (T-501…T-512).

## 1. Visibilité du dépôt = PUBLIC (contrainte Vercel free)
- Conséquence : AUD-01 (mdp [mot de passe révoqué — masqué]) et AUD-07 (emails/PDF perso) sont des **expositions publiques actuelles**.
- Décision : le dépôt reste public. Compensations dans T-509 : rédiger le mdp des docs (`T-001` ticket + `ETAT-REPRISE.md`), pseudonymiser les emails perso (`purge_test_data_prod.sql`, `0006`, tickets), déplacer les PDF admin hors du dépôt, décider purge d'historique (`git filter-repo`) vs risque accepté documenté.

## 2. Sessions Auth PROD révoquées — FAIT le 2026-11-30
- Avant : 1 session + 1 refresh token (la rotation T-001 ne les avait pas invalidés).
- Action : `delete from auth.refresh_tokens; delete from auth.sessions;` sur PROD (`xeagkreeuhppcrqtppfd`), autorisé par le propriétaire.
- Après (vérifié) : 0 session, 0 token. AUD-01 résolu côté session.

## 3. Inscriptions Auth fermées = confirmé OFF en PROD (ADR-3)
- Confirmé par le propriétaire. Setting dashboard (non vérifiable en SQL) — à garder OFF jusqu'à T-403.

## 4. ADR-8 tranché : « fais au mieux, que ça fonctionne »
- Pas de `vercel.json` → **CSP en `<meta http-equiv>`** sur les 12 pages, d'abord `Content-Security-Policy-Report-Only` sur une preview Vercel, puis enforcement. Implémenté dans T-512.
- Policy cible : `default-src 'self'; script-src 'self' https://esm.sh https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://cdn.tailwindcss.com 'unsafe-inline'` (les scripts inline seront sortis dans le même ticket) ; `img-src 'self' https://*.supabase.co data:` ; `connect-src 'self' https://*.supabase.co wss://*.supabase.co` ; `object-src 'none'; base-uri 'self'; frame-ancestors 'none'` + `Referrer-Policy: strict-origin-when-cross-origin` (meta).
- Les vrais en-têtes HTTP (X-Frame-Options, X-Content-Type-Options…) restent impossibles sans `vercel.json`.

## 5. 2e compte bureau + mise en conformité RGPD « bien faite et simple d'usage »
- Dans T-501 (👤) : créer un 2e compte bureau nominatif (aujourd'hui 1 seul compte bureau en PROD).
- Dans T-509 : registre des traitements (finalités, données, durées, sous-traitants : Supabase, Vercel, Resend, HelloAsso — cf. T-209), email générique du club à la place des coordonnées perso sur `club.html`, mention RGPD dans le formulaire d'inscription, durées de conservation des pièces (T-209), backup PROD chiffré + rétention.

## Procédures 👤 restantes (dashboard Supabase, non faisables en SQL)
- Auth > Settings > Password security : activer **Leaked Password Protection** (HaveIBeenPwned) et **Minimum password length = 10+** — PROD **et** DEV (advisor WARN confirmé en PROD).
- Auth > Settings > User Signups : vérifier « Allow new users to sign up » = OFF (PROD).
- Auth rate limits (tentatives de login, emails de recovery) : vérifier le niveau dans le dashboard.
- Storage > buckets : en attendant la migration 0024 (T-207/T-510), poser manuellement `allowed_mime_types` (`image/jpeg,image/png,image/webp[,application/pdf]` pour `dossiers`) et `file_size_limit` (5 Mo) sur `dossiers`, `news`, `galerie` en PROD — vérifié à `null` le 2026-11-30.
- Edge Functions > notify : vérifier « Verify JWT » activé au déploiement (T-208/T-511).
