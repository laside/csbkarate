# T-501 — SEC-A : urgence compte bureau & secrets restés dans les docs

| Champ | Valeur |
|---|---|
| Statut | En cours — sessions PROD révoquées 2026-11-30 ✔ (0/0) ; doc audit mergée (PR #59, tag v1.2) ; reste 👤 : Leaked Password Protection + min 10 (Auth PROD/DEV), 2e compte bureau, rédiger l'ancien mdp des docs |
| Lot | 5 — sécurité post-audit V1 |
| Type | 👤 humain (dashboard) + 🤖 (rédaction docs) |
| Taille | S |
| Dépend de | — |
| Branche | `t-501-sec-a-urgence-compte` |
| Migration réservée | — |
| Constat d'origine | AUD-01 — audit sécurité 2026-11-30 |

## Contexte
L'ancien mot de passe du compte bureau ([mot de passe révoqué — masqué], compte partagé `admin@csbk.com`) a été commité en clair le 24/06/2026 (commits `041098e`, `231abce`) dans un dépôt **public** (décidé le 2026-11-30, contrainte Vercel free). Rotation faite le 24/11 (T-001), mais la valeur reste écrite en clair dans deux fichiers docs, et **1 session Auth PROD était encore active** après la rotation (les sessions ne sont pas invalidées par un changement de mot de passe) : révoquée le 2026-11-30 par le propriétaire (autorisation orale), vérifié `auth.sessions=0`, `auth.refresh_tokens=0`. PROD ne contient plus qu'**un seul compte**, rôle `bureau` : point de défaillance unique. L'advisor Supabase PROD remonte aussi `auth_leaked_password_protection` désactivé (WARN).

## Objectif
Ne plus aucun credential nulle part dans le dépôt (même « ancien »), fermer les sessions résiduelles ✔ fait, durcir la politique de mot de passe, et prévoir un 2e compte bureau nominatif.

## Fichiers concernés
- Modifiables (🤖) : `docs/reprise/tickets/T-001-rotation-mot-de-passe-bureau.md`, `docs/reprise/ETAT-REPRISE.md` (remplacer la valeur du mdp par une référence « valeur compromise, voir historique » sans la réécrire).
- À lire seulement : `docs/reprise/AUDIT-SECURITE-2026-11-30.md`, historique git.
- Interdits : aucun secret ne doit réapparaître nulle part (push protection actif de toute façon).

## Tâches
1. 🤖 Rédiger [mot de passe révoqué — masqué] des deux fichiers docs ci-dessus (ne jamais réécrire un credential, même ancien/inactif).
2. 👤 Supabase PROD **et** DEV, Auth > Settings > Password security : activer **Leaked Password Protection** (HaveIBeenPwned) et **Minimum password length = 10**.
3. 👤 Auth > Settings : vérifier « Allow new users to sign up » = **OFF** en PROD (ADR-3 confirmé oralement le 2026-11-30) et dans le dashboard le niveau de rate limiting (tentatives de login, emails de recovery).
4. 👤 Créer un **2e compte bureau nominatif** (email + mdp forts, rôle `bureau` dans `public.profiles`), pour ne plus dépendre d'un seul compte. Ne jamais partager le mdp (gestionnaire de mots de passe du club).
5. 👤 Décision à documenter dans `docs/reprise/ETAT-REPRISE.md` : purge de l'historique git (`git filter-repo` sur [mot de passe révoqué — masqué] + emails perso) **ou** risque accepté (dépôt public permanent) — le mdp est de toute façon considéré comme compromis à vie.

## Critères d'acceptation
- [ ] recherche de l'ancien mot de passe dans le dépôt (hors `.git`) → aucun résultat.
- [ ] `select count(*) from auth.sessions` = 0 et `auth.refresh_tokens` = 0 en PROD (fait le 2026-11-30, à re-vérifier après chaque rotation future).
- [ ] Advisor Supabase PROD : plus de WARN `auth_leaked_password_protection`.
- [ ] 2 comptes `role='bureau'` distincts en PROD (`select count(*) from public.profiles where role='bureau'` = 2).
- [ ] Capture dashboard (ou note) consignée dans le rapport de PR : sign-up OFF, leaked password ON, min length 10.

## Hors périmètre
- La purge d'historique `git filter-repo` elle-même (décision 👤, outillage à part — T-509 pour la partie emails/données perso).
- La rotation du mot de passe actuel (faite, T-001).

## Vérification / scénario de test
- Tenter une connexion avec l'ancien mdp → refusée (déjà vérifié T-001). Rejouer après chaque changement de mdp : révoquer les sessions (`delete from auth.refresh_tokens; delete from auth.sessions;`) puis vérifier à 0.
