# Journal des migrations — Supabase

> **Règle** : toute exécution d'une migration en **DEV** ou en **PROD** ajoute une date (et la personne) dans ce tableau, colonne correspondante. Aucune exécution sans entrée ici.

- Les migrations se exécutent **à la main** dans le SQL Editor Supabase (Dashboard > SQL Editor), dans l'ordre, d'abord en **DEV**, puis en **PROD** (WORKFLOW §5). Toutes les migrations sont idempotentes.
- Fichier d'une migration : `supabase/migrations/NNNN_<sujet>.sql`.
- La colonne **DEV** reste vide tant que le projet DEV n'existe pas (T-106).
- Les migrations 0021+ seront ajoutées ici par l'intégrateur au fil des merges.

Créé le 2026-11-23 (T-004, partie 🤖) : état de la base **inconnu** à ce stade — à relever par l'humain (tâches 👤 1–4 du ticket : réveiller le projet, requêtes de contrôle, exécution des migrations manquantes), puis dates à reporter dans ce tableau.

| Migration | DEV (date) | PROD (date) | Exécuté par | Remarque |
|---|---|---|---|---|
| 0001 | | | | Table `news` + RLS (pilote de la bascule Supabase) |
| 0002 | | | | Table `competitions` + RLS |
| 0003 | | | | Table `galerie` (document JSONB singleton) + RLS |
| 0004 | | | | Table `grades` + RLS (`hidden` filtré côté `anon`) |
| 0005 | | | | Table `saison` (JSONB singleton, legacy) |
| 0006 | | | | Fondations module Gestion : `profiles`/`familles`/`adherents`/`dossiers`/`paiements`/`tarifs` + RLS multi-rôles + bucket privé `dossiers` |
| 0007 | | | | Pass'Sport au niveau adhérent (`adherents.pass_sport*`) |
| 0008 | | | | `profiles.email` + trigger `handle_new_user` (écran « Comptes & rôles ») |
| 0009 | | | | `adherents.documents` (jsonb) — checklist de validation bureau |
| 0010 | | | | Statut de dossier combiné pièces × règlement (vocabulaire unifié `dossiers`/`adherents`) |
| 0011 | | | | Storage public galerie (bucket + policies) |
| 0012 | | | | Storage public news (bucket + policies) |
| 0013 | | | | Factures : table `factures` + RPC `emettre_facture` + séquence de numérotation |
| 0014 | | | | Durcissement RLS : UPDATE `dossiers` réservé au bureau |
| 0015 | | | | Tarif licence FFK + cours Baby Karaté (CHECK `cours_type`) |
| 0016 | | | | `saisons` (historique, une seule active) + `cours` (prix en centimes) |
| 0017 | | | | Champs profil personnel dans `profiles` (`prenom`…) |
| 0018 | | | | `familles.email` + synchro `profiles.email` ON UPDATE |
| 0019 | | | | RPC `ensure_profile()` + policy INSERT `profiles` |
| 0020 | | | | Espace Famille : `statut_validation` / `is_new` / `documents_files` / `validation_note` sur `adherents` |
| 0021 | | 2026-11-23 | propriétaire | Écriture CMS + buckets `news`/`galerie` réservée au bureau (T-101, faille C2) |
