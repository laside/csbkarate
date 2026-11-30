# T-503 — SEC-C : session en sessionStorage, messages d'erreur génériques, politique mdp front

| Champ | Valeur |
|---|---|
| Statut | Fait (front) — 2026-11-30 (PR #61 mergée, tag v1.2) ; reste 👤 : min length 10 + Leaked Password Protection dans Auth PROD/DEV (T-501) |
| Lot | 5 — sécurité post-audit V1 |
| Type | 🤖 agent (partie 👤 settings Auth dans T-501) |
| Taille | S |
| Dépend de | T-501 (partie 👤 : leaked password + min 10) |
| Branche | `t-503-sec-c-session-erreurs` |
| Migration réservée | — |
| Constat d'origine | AUD-08 (partie front), AUD-05 (localStorage) — audit sécurité 2026-11-30 |

## Contexte
Le client Supabase (`site/assets/js/supabase.js` et miroir `gestion/assets/js/supabase.js`, `createClient(url, key)` ligne ~80) stocke la session par défaut en `localStorage` (`sb-<ref>-auth-token`) : volable par n'importe quel XSS (cf. AUD-05). Côté erreurs : `site/assets/js/admin.js:117-128` affiche « Ce compte n'a pas les droits d'édition » quand le mot de passe est **bon** mais le rôle insuffisant → oracle d'énumération de credentials ; `err.message` brut de Supabase affiché. `gestion/assets/js/inscription.js:585-591` : « Un compte existe déjà avec cet email ». Côté mdp : `inscription.html:126` `minlength=6` vs 8 au reset (`membres.js`, `adherent.js`) — incohérent.

## Objectif
Réduire la fenêtre de vol de session, supprimer les oracles d'énumération, harmoniser la saisie des mots de passe.

## Fichiers concernés
- Modifiables : `site/assets/js/supabase.js` **et** `gestion/assets/js/supabase.js` (miroirs — modifier les deux à l'identique), `site/assets/js/admin.js`, `gestion/assets/js/inscription.js`, `gestion/inscription.html` (minlength), éventuellement `gestion/assets/js/membres.js` / `adherent.js` (minlength reset).
- À lire seulement : `supabase/migrations/0019_ensure_profile.sql`.
- Miroirs : `supabase.js` des deux côtés doivent rester identiques (CI).

## Tâches
1. `createClient(url, key, { auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })` dans les deux `supabase.js`. (La session ne survit plus à la fermeture de l'onglet ; le risque XSS reste couvert par T-502/T-512.)
2. `admin.js` : message unique « Identifiants invalides ou compte non autorisé » pour les deux cas (mauvais mdp / rôle insuffisant) ; ne jamais afficher `err.message` brut (message fixe + `console.error`).
3. `inscription.js` : remplacer « Un compte existe déjà avec cet email » par un message générique (« Si cet email est déjà inscrit, utilisez la procédure « mot de passe oublié » »).
4. Harmoniser `minlength` à 10 sur `inscription.html` + validation JS `inscription.js`, et 10 au reset (`membres.js`, `adherent.js`) — cohérent avec le setting Auth min 10 (T-501 👤).

## Critères d'acceptation
- [ ] `grep -n "localStorage" site/assets/js/supabase.js gestion/assets/js/supabase.js` → plus d'accès direct ; `sessionStorage` utilisé ; les deux miroirs `diff`-identiques.
- [ ] Test : login admin avec un bon mot de passe de compte non-bureau → message identique au mauvais mot de passe ; aucun `err.message` Supabase affiché.
- [ ] Test : inscription avec un email déjà pris → message générique.
- [ ] Champs mdp : `minlength=10` partout ; saisie de 6 caractères refusée côté front.
- [ ] Parcours non régressé : login admin (vitrine), login bureau/famille, reset mdp, déconnexion — zéro erreur console.

## Hors périmètre
- Les settings Auth eux-mêmes (👤, T-501) ; le rate limiting serveur (dashboard, T-501).

## Vérification / scénario de test
- DEV + preview Vercel : fermer l'onglet après login → rouvrir → session non restaurée (sessionStorage vidé). Scénarios d'énumération ci-dessus.
