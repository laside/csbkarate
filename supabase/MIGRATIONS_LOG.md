# Journal des migrations — Supabase

> **Règle** : toute exécution d'une migration en **DEV** ou en **PROD** ajoute une date (et la personne) dans ce tableau, colonne correspondante. Aucune exécution sans entrée ici.

- Les migrations se exécutent **à la main** dans le SQL Editor Supabase (Dashboard > SQL Editor), dans l'ordre, d'abord en **DEV**, puis en **PROD** (WORKFLOW §5). Toutes les migrations sont idempotentes.
- Fichier d'une migration : `supabase/migrations/NNNN_<sujet>.sql`.
- La colonne **DEV** reste vide tant que le projet DEV n'existe pas (T-106).
- Les migrations 0021+ seront ajoutées ici par l'intégrateur au fil des merges.

Créé le 2026-11-23 (T-004, partie 🤖). **Relevé PROD fait le 2026-11-24** en lecture seule via le connecteur Supabase (projet `supabase-csbkarate`, ref `xeagkreeuhppcrqtppfd`) : les marqueurs de contrôle de 0001 à 0021 valent tous `true` et `saisons_actives = 1` → **les 20 migrations étaient déjà appliquées en PROD au plus tard le 2026-07-01** (date des seeds), 0021 ajoutée le 2026-11-23. Export des policies : `supabase/ops/releve-policies-prod-2026-11-24.txt` (62 policies, public + storage).

| Migration | DEV (date) | PROD (date) | Exécuté par | Remarque |
|---|---|---|---|---|
| 0001 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Table `news` + RLS (pilote de la bascule Supabase) |
| 0002 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Table `competitions` + RLS |
| 0003 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Table `galerie` (document JSONB singleton) + RLS |
| 0004 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Table `grades` + RLS (`hidden` filtré côté `anon`) |
| 0005 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Table `saison` (JSONB singleton, legacy) |
| 0006 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Fondations module Gestion : `profiles`/`familles`/`adherents`/`dossiers`/`paiements`/`tarifs` + RLS multi-rôles + bucket privé `dossiers` |
| 0007 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Pass'Sport au niveau adhérent (`adherents.pass_sport*` — colonnes `pass_sport`, `pass_sport_code`, `passeport_sportif`, `numero_passeport` présentes) |
| 0008 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | `profiles.email` + trigger `on_auth_user_created` → `handle_new_user` (vérifié : trigger présent sur `auth.users`) |
| 0009 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | `adherents.documents` (jsonb) — checklist de validation bureau |
| 0010 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Statut de dossier combiné pièces × règlement (vocabulaire unifié `dossiers`/`adherents`) |
| 0011 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Storage public galerie (bucket `galerie` public + policies vérifiés) |
| 0012 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Storage public news (bucket `news` public + policies vérifiés) |
| 0013 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Factures : table `factures` + RPC `emettre_facture` (fonction présente) + séquence de numérotation |
| 0014 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Durcissement RLS : UPDATE `dossiers` réservé au bureau |
| 0015 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Tarif licence FFK + cours Baby Karaté (CHECK `cours_type`) — `tarifs.tarif_licence` présent |
| 0016 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | `saisons` (1 ligne, active 2026-2027) + `cours` (4 lignes, prix en centimes) |
| 0017 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Champs profil personnel dans `profiles` (`prenom` présent) |
| 0018 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | `familles.email` + trigger `on_auth_user_email_update` → `sync_profile_email_on_update` (vérifié) |
| 0019 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | RPC `ensure_profile()` (fonction présente) + policy INSERT `profiles` |
| 0020 | 2026-11-29 | ≤ 2026-07-01 (constaté 2026-11-24) | équipe projet (historique) | Espace Famille : `statut_validation` présent sur `adherents` |
| 0021 | 2026-11-29 | 2026-11-23 | propriétaire | Écriture CMS + buckets `news`/`galerie` réservée au bureau (T-101, faille C2) — vérifié 2026-11-24 : toutes les policies d'écriture passent par `is_bureau()` |
| 0029 | 2026-11-30 | 2026-11-30 | agent Vibe (autorisé par le propriétaire) | T-502 (audit sécurité) : CHECK `grades.couleur_hex` #RRGGBB + policies Storage `galerie` limitées aux préfixes autorisés. Scénarios testés DEV+PROD (transactions annulées) : couleur invalide et `../../news/x.webp` REFUSÉS, préfixe autorisé et hex valide ACCEPTÉS |

## Opérations de contenu (hors migrations)

| Opération | DEV (date) | PROD (date) | Exécuté par | Remarque |
|---|---|---|---|---|
| ops `photos_webp.sql` + galerie (T-113) | 2026-11-29 | 2026-11-29 | intégrateur (via connecteur, sur instruction propriétaire) | Renommage des refs d'images relatives en `.webp` (news, competitions, collection galerie) après merge PR #50 ; 99 refs galerie + news/competitions mises à jour en PROD, URLs Storage conservées ; vérifié : 0 ref jpg/png restante hors http |
