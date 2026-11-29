# T-404 — Jauge de places disponibles à l'inscription

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 4 — fonctionnalités |
| Type | 🤖 agent (code) + 👤 bureau (renseigner les capacités) |
| Taille | M |
| Dépend de | T-203 (fait) ; **donnée requise : `cours.capacite_max` renseigné par le bureau** dans l'onglet « Saisons & Cours » de `membres.html` |
| Branche | `t-404-jauge-places` |
| Migration réservée | — |
| Constat d'origine | Retour bureau 26/06/2026 (🔴 Haute) : « Contrôle de la jauge et places disponibles — blocage automatique si une catégorie est pleine, OU message « sous réserve de places disponibles » » |

## Contexte
Le modèle `cours` possède déjà `capacite_max` (migration 0016, `NULL` = illimité), édité dans l'Espace Bureau. L'inscription (`gestion/inscription.js`) charge la saison active via `CSBSaisons.loadActive()` mais ne compte pas les inscrits. Le retour demande : soit un blocage si la catégorie est pleine, soit une mention « sous réserve de places disponibles » — le bureau garde la main pour valider manuellement.

## Objectif
Afficher, à l'étape « adhérents » de l'inscription, le nombre de places restantes par cours de la saison active, et empêcher la soumission d'un adhérent dans un cours complet (avec message explicite), sauf si aucune capacité n'est définie (illimité → aucun blocage).

## Fichiers concernés
- Modifiables : `gestion/assets/js/inscription.js`, `gestion/inscription.html` (bloc d'affichage par cours).
- À lire seulement : `gestion/assets/js/membres.js` (onglet Saisons & Cours, champ `capacite_max`), `assets/js/saisons.js` (miroir `gestion/assets/js/saisons.js`), `supabase/migrations/0016_saisons_cours.sql`.
- Interdits : fichiers réservés WORKFLOW §3.

## Tâches
1. Compter les places prises : adhérents de la saison active (`adherents.saison` = libellé saison active, `statut_dossier <> 'Annulé'`) groupés par `cours_type`, via une requête Supabase (RLS : la famille ne voit que sa famille — le comptage global doit passer par une **fonction/RPC SECURITY DEFINER en lecture seule** ou une vue ; sinon comptage côté bureau uniquement). À trancher à l'implémentation : préférer une RPC `places_restantes(saison_id)` qui retourne `{ cours_type, capacite_max, prises, restantes }` (lecture seule, sans données personnelles).
2. Affichage : à côté de chaque choix de cours (étape 2), badge « 12 places restantes » / « Complet » / rien si illimité.
3. Blocage : à la validation de l'étape adhérents (et re-vérifié à la soumission finale), un adhérent dont le cours est complet bloque avec un message explicite (« Ce cours est complet pour la saison 2026-2027 — votre inscription reste possible sous réserve de validation par le bureau » + option grisée). Le bureau peut de toute façon valider/ajuster manuellement (inchangé).
4. Fallback : si la RPC échoue ou si aucune capacité n'est définie, aucun blocage (comportement actuel) + mention discrète « sous réserve de places disponibles » dans le récap final.

## Critères d'acceptation
- [ ] Une RPC/vue en lecture seule retourne les places restantes par `cours_type` pour la saison active, sans fuite de données personnelles (test : un compte `adherent` ne voit que les agrégats).
- [ ] En DEV avec `capacite_max = 2` sur un cours et 2 inscrits : le badge affiche « Complet » et la soumission est bloquée avec le message prévu.
- [ ] Cours sans `capacite_max` : aucun blocage, aucune erreur.
- [ ] Zéro erreur console ; affichage mobile OK.

## Hors périmètre
- La gestion des capacités elles-mêmes (renseignement par le bureau dans l'onglet Saisons & Cours).
- La liste d'attente (pas demandée).

## Vérification / scénario de test
1. DEV : seed avec 2 adhérents sur le cours « Enfant » (`capacite_max = 2`) → inscription d'un 3ᵉ : blocage. Passer `capacite_max` à NULL → plus de blocage.
2. Test RLS : compte adhérent exécute la RPC → reçoit uniquement les agrégats.
