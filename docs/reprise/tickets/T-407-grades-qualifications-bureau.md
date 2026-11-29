# T-407 — Grades et qualifications des membres du bureau (affichage)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 4 — fonctionnalités |
| Type | 🤖 agent |
| Taille | S |
| Dépend de | T-201 (trigger colonnes staff) |
| Branche | `t-407-grades-qualifs-bureau` |
| Migration réservée | **0027** (`adherents.qualification text` + RLS héritée de 0006) |
| Constat d'origine | Retours D. Didier 20/07, 21/07, 17/08/2026 : indiquer le grade des président/trésorier/secrétaire dans l'Espace Bureau (1ʳᵉ dan → rectifié 3ᵉ dan pour le secrétaire) et rajouter « Instructeur fédéral DIF n° … » au président |

## Contexte
`adherents.grade_actuel` existe et est déjà éditable inline dans `membres.js` (liste bureau, `<select>` ligne ~680), mais le grade n'est pas mis en évidence pour les membres du bureau. `club.html` affiche les fiches enseignants avec des badges en dur (« Ceinture noire 3ème dan », lignes ~108/121) sans qualification (DIF). Le retour #14 (rectif grade secrétaire) est une **donnée réelle** : correction par le bureau via l'UI (ou par le propriétaire en SQL PROD), pas par ce ticket.

## Objectif
Rendre visibles dans l'Espace Bureau le grade et la qualification (ex. DIF) des membres du bureau, et afficher la qualification sur la fiche publique du président dans `club.html`.

## Fichiers concernés
- Modifiables : `supabase/migrations/0027_adherents_qualification.sql` (nouveau), `gestion/assets/js/membres.js`, `gestion/membres.html`, `site/club.html`, `site/assets/js/club.js`.
- À lire seulement : `supabase/migrations/0006_gestion_foundations.sql` (RLS `adherents`), `gestion/assets/js/tarifs.js`.
- Interdits : fichiers réservés WORKFLOW §3 (ce ticket les nomme explicitement, OK).

## Tâches
1. Migration **0027** : `ALTER TABLE adherents ADD COLUMN IF NOT EXISTS qualification text;` (idempotente, commentée, + requête de vérification). RLS : hérite des policies 0006 (lecture famille/bureau, écriture selon rôle — à vérifier que le bureau peut écrire la colonne ; sinon policy dédiée). Ajouter 0027 à `supabase/rebuild_database.sql` et à `MIGRATIONS_LOG.md` après exécution DEV.
2. `membres.js` : dans la liste, les lignes `membre_bureau = true` affichent un badge « Bureau » + le `grade_actuel` en évidence (ex. « 3ᵉ dan ») + la `qualification` si renseignée. Édition inline de `qualification` comme `grade_actuel` (champ texte libre, ex. « Instructeur fédéral DIF n° 0691234 »).
3. `club.html` : rendre la fiche du président dynamique si simple (lire l'adhérent `membre_bureau` + qualification depuis Supabase via `club.js`), sinon mettre à jour le badge en dur avec la qualification validée par le bureau. Préférer le dynamique avec fallback statique (pattern déjà utilisé pour la saison active).
4. Le champ `qualification` est aussi proposé dans la fiche dossier famille (modale membres.html) à côté du grade.

## Critères d'acceptation
- [ ] Migration 0027 idempotente, exécutée en DEV, reportée dans `MIGRATIONS_LOG.md`.
- [ ] En DEV : un adhérent `membre_bureau` avec `grade_actuel` + `qualification` renseignés affiche badge + grade + qualification dans la liste bureau.
- [ ] Édition inline de `qualification` persiste (reload → valeur conservée).
- [ ] `club.html` affiche la qualification du président (dynamique ou à jour en dur, au choix documenté).
- [ ] Zéro erreur console ; test RLS : un compte adhérent ne peut pas lire/modifier `qualification` d'un autre.

## Hors périmètre
- La correction de données réelles (grade du secrétaire) — action bureau/propriétaire.
- La validation des grades par l'enseignant (T-401, ticket séparé).

## Vérification / scénario de test
1. DEV : appliquer 0027, renseigner qualification sur un membre bureau, vérifier affichage liste + fiche club.
2. SQL : `SELECT qualification FROM adherents WHERE id = <id test>` en anon → rien (RLS).
