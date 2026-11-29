# CSB Karaté Brétigny — Rapport global de reprise du projet

**Rédigé le :** 23/11/2026 · **Dernier commit sur `main` :** `d8719f1` (01/07/2026, merge PR #38)
**Destinataire :** agent IA (Mistral) qui reprend le projet en parallèle de Claude Code.
**À lire avec :** [CLAUDE.md](CLAUDE.md) (règles détaillées, historique des décisions) et [RAPPORT-REVUE-DEMO-2026-07-02.md](RAPPORT-REVUE-DEMO-2026-07-02.md) (revue de code d'avant la démo).

> ⚠️ Le projet n'a pas bougé depuis 5 mois. **Rien de ce qui concerne la base Supabase n'est vérifiable depuis le repo** : avant toute chose, contrôler l'état réel de la base (cf. §6).

---

## 1. En bref

Site vitrine + système de gestion d'un club de karaté associatif (Wado-ryu, Brétigny-sur-Orge). Deux grands blocs :

1. **Site public** (CMS maison) : accueil, actus, compétitions, galerie, grades, histoire du Wado-ryu, club, mentions légales. Contenu éditable via un « mode admin » sur la page elle-même.
2. **Module Gestion de club** (type MonClub) : inscription en ligne, Espace Bureau (CRM, règlements, factures, saisons/cours), Espace Famille (dossier, pièces jointes, attestation PDF).

Objectif de coût : **0 €/mois** (Vercel Hobby + Supabase free + CDN).

---

## 2. Contraintes non négociables

Le propriétaire y tient. À respecter strictement :

- **Vanilla JS ES6+ uniquement.** Pas de framework (React, Vue…), pas de SPA (multi-pages validé), **pas de npm, pas de build local.**
- Seule exception de build : la purge Tailwind tourne en **CI GitHub Actions** ([.github/workflows/build-css.yml](.github/workflows/build-css.yml)). Ne pas généraliser.
- **Pas de `vercel.json`**, ne pas toucher à la config Vercel sans demander.
- **Palette et polices figées** (cf. §4). Pas de nouvelle couleur.
- **Pas de `<header>`/`<footer>` en dur** : injectés par [main.js](assets/js/main.js) depuis [components/](components/).
- Commentaires **en français**, code (variables/fonctions) **en anglais**. `defer` sur les scripts DOM.
- Commits en français, préfixés `feat:` / `fix:` / `style:` / `docs:`. Grosses modifs → branche `feature/nom-court` + PR. Montrer le diff au propriétaire avant de pousser si > 3 fichiers.
- **Ne jamais modifier `data/*.json`** pour changer le site : ces fichiers ne sont plus lus (trace historique). La vérité est dans Supabase.
- **Ne jamais mettre la clé `service_role` Supabase côté navigateur.**
- Données de **mineurs** (RGPD) : bucket privé `dossiers`, RLS étanche.

---

## 3. Stack et architecture

| Couche | Choix |
|---|---|
| Front | HTML5 sémantique, Tailwind, Vanilla JS, Chart.js (CDN) |
| CSS | Tailwind CDN en local (`localhost`), CSS purgé `assets/css/tailwind.min.css` (généré par CI) ailleurs |
| Données / Auth / Fichiers | Supabase (Postgres + RLS, Auth, Storage), SDK en ESM via CDN |
| PDF | jsPDF (CDN, chargé à la demande) dans [pdf.js](assets/js/pdf.js) |
| Emails | Edge Function Supabase `notify` (Deno + Resend), **non déployée** |
| Hébergement | Vercel : `main` = prod, autres branches = previews. Vercel Web Analytics actif |

### Fichiers clés

| Fichier | Rôle |
|---|---|
| [assets/js/main.js](assets/js/main.js) | Injection header/footer, menu mobile, **verrou « en construction »** |
| [assets/js/supabase.js](assets/js/supabase.js) | Client Supabase (`window.sb`), clé publique uniquement |
| [assets/js/store.js](assets/js/store.js) | Accès aux données du CMS (`Store.loadCollection` / `saveCollection`) |
| [assets/js/admin.js](assets/js/admin.js) | Mode admin du CMS (login Supabase Auth, modales) |
| [assets/js/saisons.js](assets/js/saisons.js) | `CSBSaisons.loadActive()` → saison active + cours |
| [assets/js/tarifs.js](assets/js/tarifs.js) | Moteur de tarif pur (`CSBTarifs`), **tout en centimes** |
| [assets/js/files.js](assets/js/files.js) | `CSBFiles` : validation + compression WebP avant upload |
| [assets/js/inscription.js](assets/js/inscription.js) | Wizard d'inscription publique (4 étapes) |
| [assets/js/membres.js](assets/js/membres.js) | Espace Bureau (~2 000 lignes, le plus gros fichier) |
| [assets/js/adherent.js](assets/js/adherent.js) | Espace Famille |
| [assets/js/pdf.js](assets/js/pdf.js) | Attestation + facture PDF |
| [supabase/migrations/](supabase/migrations/) | SQL versionné 0001 → 0020, exécuté **à la main** dans le SQL Editor |
| [supabase/rebuild_database.sql](supabase/rebuild_database.sql) | Reconstruction complète d'une base **de DEV** (destructif) |
| [supabase/functions/notify/](supabase/functions/notify/) | Edge Function emails |

### Deux systèmes d'auth à ne pas confondre

1. **Mode admin CMS** ([admin.js](assets/js/admin.js)) : un compte admin unique, mot de passe seul (email constant dans `supabase.js`).
2. **Module Gestion** : rôles dans `profiles.role` → `bureau` (accès total), `enseignant`, `adherent`.

Et **trois notions distinctes** côté gestion : `adherents` (pratiquants) · `adherents.membre_bureau` (pratiquant membre du bureau de l'association, tarif 37 €) · `profiles.role = 'bureau'` (administrateur du site).

### Deux statuts d'adhérent à ne pas confondre

- `statut_dossier` : **calculé** (pièces validées × règlement encaissé) → Validé / En attente paiement / En attente justificatifs / Incomplet (+ Annulé manuel). Recalculé par `refreshStatuts` dans `membres.js`. Jamais éditable à la main.
- `statut_validation` : **décision explicite** du bureau → `en_attente` / `accepte` / `refuse` (+ `validation_note`).

---

## 4. Charte graphique

Couleurs Tailwind (définies dans [assets/js/tailwind.js](assets/js/tailwind.js) **et** [tailwind.config.js](tailwind.config.js), à garder synchronisés) : `washi` #FAF9F6 (fond) · `encre` #0D1B2A (texte) · `dojo` #1B263B (sections sombres) · `corail` #E63946 (accents) · `tatami` #E0E1DD (bordures).
Polices : Cormorant Garamond (H1 seulement) · Barlow Condensed (H2/H3, menus, boutons, majuscules) · Inter (texte).
Design « Bento » : tuiles arrondies, glassmorphism léger, mobile-first.

⚠️ Les classes Tailwind générées en JS doivent rester des **littéraux complets** (jamais `'bg-' + couleur`), sinon le CSS purgé de la CI ne les contient pas et la prod casse sans erreur.

---

## 5. État fonctionnel

### Livré sur `main`

| Domaine | Détail |
|---|---|
| Pages publiques | index, wadoryu, news, club, competitions, galerie, grades, mentions-legales |
| CMS → Supabase | 5 collections migrées (news, competitions, galerie, grades, saison) ; uploads images dans les buckets publics `news`/`galerie` |
| Saisons & Cours (V3.0) | Modèle relationnel `saisons` + `cours` (migration 0016), onglet bureau dédié ; accueil et club en lecture seule. **Mergé (PR #34)** — CLAUDE.md le dit encore « sur branche », c'est obsolète |
| Phase 1 — Inscription | Wizard, règles d'âge, tarif auto, photos en bucket privé |
| Phase 2 — Espace Bureau | Tableau de bord, liste filtrable/paginée, export CSV, fiche dossier famille, paiements, gestion des admins, suppression multiple |
| Phase 4 — Espace Famille + Facturation | Attestation (si dossier soldé), facture numérotée atomiquement côté base (`emettre_facture`, bureau uniquement) |
| Refonte Espace Famille | Validation bureau, badge « Nouveau », pièces jointes multiples, récap tarifaire foyer (PR #37) |
| Optim pièces jointes | Validation + compression WebP, purge Storage à la suppression (PR #38) |
| Auth | Mot de passe oublié, profils (prénom/nom/tél.) (PR #35/#36) |

### Règles métier tarifaires

- Prix du cours (par `cours`) + licence FFK (par `saison`, ex. 37 €), en centimes.
- Membre du bureau : **37 € fixe**, prioritaire sur tout le reste.
- Remise famille : 2 inscrits → 10 € · 3 → 30 € · 4 → 50 € · 5+ → 70 €.
- Pass'Sport : 50 € (configurable, change chaque année).
- Paiement en 3 chèques max. **Attestation/facture bloquées tant que le dossier n'est pas soldé.**
- Seul le `bureau` peut écrire dans `paiements` et mettre à jour `dossiers` (verrous RLS 0006/0014).

### Pas commencé

- **Phase 5 — Validation des grades par l'enseignant** (recommandée en premier : petite, sans argent ni secret serveur ; RLS `is_staff()` déjà là, il manque l'écran).
- **Phase 3 — Paiement HelloAsso** (fonction serverless Vercel `/api/` + webhook ; le `client_secret` reste côté serveur ; éviter le double comptage avec le paiement au club).
- Phase 6 (optionnelle) : planning, présences.

---

## 6. À faire, par priorité

### 🔴 Bloquant / à vérifier en premier

1. **État réel de la base Supabase.** Le repo ne garde pas la trace des migrations exécutées. Vérifier dans le SQL Editor que **0007 → 0020** sont toutes passées (surtout **0015** : type `Baby`, **0016** : saisons/cours, **0020** : colonnes Espace Famille). Sans 0020, l'inscription et l'ajout d'adhérent plantent (« column does not exist »).
2. **Projet Supabase probablement en pause** (free tier, inactif ~1 semaine → pause ; 5 mois ici). Le réactiver depuis le dashboard. Prévoir un ping Vercel Cron si le site passe en prod.
3. **Une saison doit être `active`** dans l'onglet bureau, sinon accueil/club/inscription retombent sur des valeurs codées en dur, **sans erreur visible**.

### 🟠 Avant toute mise en service publique

4. Compléter l'identité du club (`CLUB` dans [pdf.js](assets/js/pdf.js) : adresse, CP, email, téléphone) — obligatoire pour émettre une vraie facture.
5. Remplir les `[À REMPLIR]` de [mentions-legales.html](mentions-legales.html).
6. Déployer l'Edge Function `notify` + secrets `RESEND_API_KEY`, `NOTIFY_FROM` (+ `BUREAU_FALLBACK`), vérifier un domaine chez Resend. D'ici là, les emails échouent silencieusement.
7. Configurer côté serveur le bucket `dossiers` : `file_size_limit` + `allowed_mime_types` (la validation JS se contourne).
8. Retirer le verrou « en construction » le jour de l'ouverture (logique dans [main.js](assets/js/main.js) + [construction.html](construction.html) ; mot de passe en clair dans la page — protection cosmétique, pas de la sécurité).
9. Tester de bout en bout, en local puis sur une preview Vercel : inscription → validation pièces/règlement → Espace Famille → attestation/facture. **Jamais vérifié manuellement depuis les merges.**

### 🟡 Dette / améliorations

10. Rétention RGPD : purger les pièces des dossiers `Annulé` et des saisons archivées.
11. Photos HEIC (iPhone) refusées ; photo perdue sans message si > 5 Mo après compression (erreur avalée dans un `catch`).
12. Pas de rollback si l'inscription échoue après le `signUp` (compte créé, données partielles).
13. Suppression définitive d'un compte Auth impossible depuis le navigateur (nécessite une fonction serveur `service_role`).
14. Galerie : supprimer une photo dans l'admin ne supprime pas le fichier du bucket.
15. [README.md](README.md) **obsolète et faux** (« SPA », « Tailwind via CDN », « Boutique », URL de clone fictive) — à réécrire.
16. [CLAUDE.md](CLAUDE.md) : sections « 🚧 Gestion des Saisons & Cours » et TODO « Brancher `feature/gestion-saisons-cours` » obsolètes (mergé). ~30 branches locales/distantes déjà mergées, nettoyables.
17. `membres.js` (~2 000 lignes) mériterait un découpage, **sans** introduire de bundler.

---

## 7. Travailler sur le projet

- **Local** : extension VS Code **Live Server** (ouvre en `localhost` → Tailwind CDN en JIT). Passer d'abord par `construction.html` (verrou en `sessionStorage`).
- **Console JS : zéro erreur tolérée.** Tester mobile (DevTools) et desktop.
- **Après tout ajout de classe Tailwind** : vérifier aussi sur une **preview Vercel** (chemin CSS purgé), car en local le CDN masque les classes manquantes.
- **Migrations** : nouveau fichier `supabase/migrations/00NN_nom.sql`, idempotent (`if not exists`), exécuté à la main, puis ajouté à `rebuild_database.sql`.
- **Nouveau type de cours** : à ajouter dans le `CHECK cours_type` (SQL), `COURS_LABEL` (`membres.js`, `adherent.js`) et `LABELS` (`tarifs.js`).
- **Contenus CMS** : toujours `esc()` avant injection `innerHTML`.
- `rebuild_database.sql`, `setup_test_admin_account.sql`, `seed_test_adherents.sql` : **DEV uniquement, destructifs**. Ne jamais les lancer sur la base de prod.

---

## 8. Coordination entre les deux agents

Pour éviter que Mistral et Claude Code se marchent dessus :

- **Une branche par agent et par tâche** (ex. `feature/mistral-grades-enseignant`), jamais deux agents sur la même branche en même temps.
- **Zones de conflit probables** : [membres.js](assets/js/membres.js), [CLAUDE.md](CLAUDE.md), [rebuild_database.sql](supabase/rebuild_database.sql) et la **numérotation des migrations** (réserver le prochain numéro `0021` avant d'écrire une migration).
- Les commits du bot CI (`[skip ci]`, régénération de `tailwind.min.css`) arrivent après chaque push : faire `git pull` avant de reprendre une branche.
- Mettre à jour [CLAUDE.md](CLAUDE.md) (état du projet + TODO) en fin de tâche : c'est la mémoire partagée du projet.
