# Plan de reprise — CSB Karaté (architecture + feuille de route)

**Rédigé le :** 23/11/2026 · **Rôle :** architecte / intégrateur
**Sources :** [RAPPORT-REVUE-REPRISE-2026-11-23.md](../../RAPPORT-REVUE-REPRISE-2026-11-23.md) (constats C1–C4, F1–F10) · [CLAUDE.md](../../CLAUDE.md) (règles du projet)
**Méthode de travail :** [WORKFLOW.md](WORKFLOW.md) · **Briefing agents :** [AGENTS.md](../../AGENTS.md) · **Tickets :** [tickets/](tickets/)

---

## 1. Objectif

1. **Court terme :** mettre en ligne une **vitrine publique** (accueil, Wado-ryu, club, actualités, compétitions, galerie, grades, mentions légales) qui soit **stable, sécurisée et sans aucune fonction de gestion exposée**.
2. **Pendant la saison :** reprendre la **partie gestion** (inscriptions, Espace Bureau, Espace Famille, facturation), la sécuriser, améliorer son ergonomie, puis la rouvrir au public quand elle sera prête.

La règle qui en découle : **le travail sur la gestion ne doit jamais pouvoir casser la vitrine.** C'est la raison de la scission.

---

## 2. Architecture cible

```
                        ┌──────────────────────── 1 dépôt GitHub ────────────────────────┐
                        │                                                                │
                        │   site/                         gestion/                       │
                        │   (vitrine, public)             (back-office + familles)       │
                        │   index, wadoryu, club,         membres (Espace Bureau),       │
                        │   news, competitions,           adherent (Espace Famille),     │
                        │   galerie, grades, mentions     inscription (fermée en V1)     │
                        │                                                                │
                        │   supabase/  (migrations, tests RLS, journal)   docs/  .github/│
                        └───────┬───────────────────────────────────┬────────────────────┘
                                │ Vercel projet A                   │ Vercel projet B
                                │ Root Directory = site/            │ Root Directory = gestion/
                                ▼                                   ▼
                     domaine public du club              sous-domaine « gestion. »
                     (lecture seule, anon)               (connexion obligatoire)
                                │                                   │
                                └──────────────┬────────────────────┘
                                               ▼
                         Supabase PROD (Postgres + Auth + Storage, RLS)
                         Supabase DEV  (local + previews Vercel, données de test)
```

### Ce que ça apporte

| Besoin | Comment la scission y répond |
|---|---|
| Vitrine stable | Un merge côté `gestion/` ne redéploie pas la vitrine (réglage « Ignored Build Step » par projet Vercel) |
| Sécurité | La vitrine finit en **lecture seule sans connexion** (lot 3), donc sans formulaire de login ni session à voler. La session bureau ne vit que sur l'origine `gestion.` |
| Ergonomie | La gestion a sa propre mise en page d'application (navigation, tableau de bord) au lieu du header de la vitrine |
| Contraintes du projet | Toujours **pas de npm, pas de build local, Vanilla JS**. Chaque projet Vercel reste en config zéro, sans `vercel.json` |

### Données et environnements

- **Une seule base Supabase PROD** pour les deux applis. La sécurité repose sur la **RLS**, jamais sur le fait qu'une page soit cachée.
- **Un projet Supabase DEV séparé**, utilisé en local et par les previews Vercel. Le plan gratuit permet 2 projets. Les scripts destructifs (`rebuild_database.sql`, seeds) ne tournent **que** sur DEV, avec un garde-fou dans le SQL.
- **Le projet actuel devient PROD**, puisqu'il contient déjà le vrai contenu et les images. On en purge les données de test, puis on crée un projet DEV neuf avec `rebuild_database.sql`.

### Fichiers partagés entre les deux applis (« miroirs »)

Vercel ne sert que les fichiers du *Root Directory*. Quelques fichiers sont donc **dupliqués à l'identique** dans `site/` et `gestion/` :

- `assets/js/supabase.js`
- `assets/js/saisons.js`
- `assets/js/files.js`
- `assets/js/tailwind.js`
- `tailwind.config.js`

Une étape de CI vérifie qu'ils restent identiques (cf. T-103). C'est assumé : copier 5 petits fichiers coûte moins cher qu'un système de build.

---

## 3. Décisions d'architecture (ADR)

| ID | Décision | Statut | Qui tranche |
|---|---|---|---|
| ADR-1 | Scinder en `site/` + `gestion/`, **dans le même dépôt**, avec **2 projets Vercel** | ✅ Recommandé, **à valider** (cela touche la config Vercel, cf. CLAUDE.md) | Propriétaire |
| ADR-2 | La vitrine V1 garde temporairement le **mode admin CMS intégré** (`admin.js`), sécurisé par la RLS bureau. L'édition migre dans la gestion au lot 3 | ✅ Recommandé (mise en ligne rapide) | Propriétaire |
| ADR-3 | **Inscriptions publiques fermées en V1** : l'option Supabase « Allow new users to sign up » est désactivée, et on garde le dossier papier et le contact | ✅ Recommandé (supprime toute la surface d'attaque « compte inconnu ») | Propriétaire |
| ADR-4 | Projet actuel = **PROD**, nouveau projet = **DEV** | ✅ Recommandé | Propriétaire |
| ADR-5 | **Comptes bureau nominatifs** : on supprime le compte partagé `admin@csbk.com`, et le login CMS demande email et mot de passe | ✅ Recommandé | Propriétaire |
| ADR-6 | Dépôt GitHub **public** (décidé 24/11 — Vercel Hobby + simplicité ; le privé n'aurait pas dispensé de changer le mot de passe de toute façon) | ✅ Décidé : **public**, confirmé le 30/11/2026 (contrainte Vercel free). Compensations : mdp `admin@csbk.com` rotated (T-001 ✅), secret scanning + push protection + ruleset `main` (T-003), sessions PROD révoquées le 30/11 ✅, purge de l'historique + données perso du dépôt → **T-509** | Propriétaire |
| ADR-7 | Modèle de dossier : **un dossier par famille et par saison**, recalculé à chaque ajout (F3) | ⏳ Ouvert (lot 3) | Propriétaire + bureau |
| ADR-8 | En-têtes de sécurité HTTP (CSP…) : il faut un `vercel.json`, sinon on se contente de `<meta>` | ✅ Tranché le 30/11/2026 : **pas de `vercel.json`** → CSP en `<meta http-equiv>` sur les 12 pages, Report-Only d'abord sur preview puis enforcement → **T-512** (les vrais en-têtes HTTP restent hors scope) | Propriétaire |

---

## 4. Feuille de route par lots

Légende : 🤖 délégable à une IA · 👤 action humaine (dashboard, comptes, données) · 🤝 mixte. Tailles : S < 2 h · M ≈ ½ journée · L ≥ 1 journée.

### Lot 0 — Urgences sécurité (immédiat, avant tout le reste)

| Ticket | Titre | Type | Taille | Dépend de |
|---|---|---|---|---|
| [T-001](tickets/T-001-rotation-mot-de-passe-bureau.md) | Changer le mot de passe du compte bureau et consulter les logs Auth | 👤 | S | — |
| [T-002](tickets/T-002-purge-secrets-depot.md) | Retirer les secrets des fichiers du dépôt | 🤖 | S | T-001 |
| [T-003](tickets/T-003-protection-depot-github.md) | Protéger le dépôt : visibilité, détection de secrets, protection de `main` | 👤 | S | — |
| [T-004](tickets/T-004-etat-base-journal-migrations.md) | Relever l'état réel de la base et tenir un journal des migrations | 🤝 | S | — |

### Lot 1 — Vitrine V1 en ligne (objectif : rapide)

L'ordre compte. **T-103 (scission) se fait seul**, avec gel des autres branches, car il déplace tous les fichiers. Les tickets SQL ou « humains » peuvent avancer en parallèle.

| Ticket | Titre | Type | Taille | Dépend de |
|---|---|---|---|---|
| [T-101](tickets/T-101-rls-cms-bureau.md) | Migration 0021 : écriture du contenu public réservée au bureau (C2) | 🤖 | S | T-004 |
| [T-102](tickets/T-102-fix-ci-css.md) | Réparer la CI CSS (F1) | 🤖 | S | — |
| [T-103](tickets/T-103-scission-site-gestion.md) | Scission physique `site/` + `gestion/` | 🤖 | L | T-002, T-102, ADR-1 |
| [T-104](tickets/T-104-vercel-deux-projets.md) | Vercel : 2 projets, domaines, URL de redirection Auth | 👤 | S | T-103 |
| [T-105](tickets/T-105-vitrine-sans-gestion.md) | Vitrine : retirer toute surface gestion et le verrou « en construction » | 🤖 | M | T-103 |
| [T-106](tickets/T-106-supabase-prod-dev.md) | Supabase : inscriptions fermées, purge des données de test PROD, création de DEV | 👤 | M | T-004, T-108 |
| [T-107](tickets/T-107-environnements-dev-prod.md) | Sélection DEV/PROD dans `supabase.js` et garde-fou des scripts destructifs | 🤖 | M | T-103 |
| [T-108](tickets/T-108-login-admin-nominatif.md) | Login admin CMS nominatif (email + mot de passe + vérification du rôle bureau) | 🤖 | S | T-101, T-107 |
| [T-109](tickets/T-109-epinglage-cdn.md) | Épingler les versions des dépendances CDN | 🤖 | S | T-103 |
| [T-110](tickets/T-110-seo-partage.md) | SEO et partage : meta, OG, favicon, robots, sitemap, `noindex` sur la gestion | 🤖 | M | T-105 |
| [T-111](tickets/T-111-contenu-legal.md) | Mentions légales et identité du club | 🤝 | S | — |
| [T-112](tickets/T-112-keepalive-supabase.md) | Maintenir Supabase PROD éveillé (cron GitHub Actions) | 🤖 | S | — |
| [T-113](tickets/T-113-recette-qualite-vitrine.md) | Recette qualité vitrine : performances, poids des images, accessibilité, console | 🤖 | M | T-105 |
| [T-114](tickets/T-114-docs-a-jour.md) | Mettre à jour CLAUDE.md, README et AGENTS.md après la scission | 🤖 | S | T-103, T-105 |
| [T-115](tickets/T-115-mise-en-ligne-vitrine.md) | Liste de contrôle de mise en ligne et bascule du domaine | 👤 | S | tout le lot 1 |

### Lot 2 — Sécurisation de la gestion (pendant la saison, **avant** de rouvrir les inscriptions)

| Ticket | Titre | Type | Taille | Dépend de |
|---|---|---|---|---|
| [T-201](tickets/T-201-trigger-colonnes-staff.md) | Migration 0022 : colonnes réservées au staff sur `adherents` (C3, F5) | 🤖 | M | T-101 |
| [T-202](tickets/T-202-montants-fiables.md) | Montants fiables : garde à l'INSERT des dossiers et PDF sur montants réels (C4) | 🤖 | M | T-201 |
| [T-203](tickets/T-203-saison-dynamique.md) | Saison dynamique partout (F2) | 🤖 | S | T-103 |
| [T-204](tickets/T-204-cours-depuis-saison.md) | Types de cours de l'inscription tirés de la saison active (F4) | 🤖 | S | T-203 |
| [T-205](tickets/T-205-correctifs-gestion.md) | Petits correctifs gestion (F6, F7, F9, F10) | 🤖 | S | T-103 |
| [T-206](tickets/T-206-tests-rls.md) | Suite de tests RLS en SQL (anon / adhérent / bureau) | 🤖 | M | T-101 |
| [T-207](tickets/T-207-limites-bucket-dossiers.md) | Limites serveur du bucket `dossiers` | 🤖 | S | T-004 |
| [T-208](tickets/T-208-deploiement-notify.md) | Déployer l'Edge Function `notify` et Resend | 🤝 | S | T-106 |
| [T-209](tickets/T-209-rgpd-purge.md) | RGPD : purge des pièces (dossiers annulés, saisons archivées) | 🤖 | M | T-206 |

### Lot 3 — Ergonomie et back-office

| Ticket | Titre | Type | Taille | Dépend de |
|---|---|---|---|---|
| [T-301](tickets/T-301-app-shell-gestion.md) | Mise en page d'application pour la gestion (navigation, accueil par rôle) | 🤖 | L | T-103 |
| [T-302](tickets/T-302-cms-dans-gestion.md) | Migrer l'édition CMS dans la gestion : vitrine 100 % lecture seule | 🤖 | L | T-301 |
| [T-303](tickets/T-303-composants-ui.md) | Remplacer `alert`/`confirm`/`prompt` par des modales et des toasts | 🤖 | M | T-301 |
| [T-304](tickets/T-304-dossier-famille-saison.md) | Dossier famille par saison (F3) | 🤖 | L | ADR-7, T-202 |
| [T-305](tickets/T-305-remises-configurables.md) | Remises Pass'Sport et famille configurables par saison (F8) | 🤖 | M | T-203 |
| [T-306](tickets/T-306-decoupage-membres-js.md) | Découper `membres.js` en modules (sans bundler) | 🤖 | M | T-301 |
| [T-307](tickets/T-307-entetes-securite.md) | En-têtes de sécurité (CSP) — optionnel | 🤝 | S | ADR-8 |

### Lot 4 — Fonctionnalités et réouverture

| Ticket | Titre | Type | Taille | Dépend de |
|---|---|---|---|---|
| [T-401](tickets/T-401-grades-enseignant.md) | Phase 5 : validation des grades par l'enseignant | 🤖 | M | T-201 |
| [T-402](tickets/T-402-helloasso.md) | Phase 3 : paiement HelloAsso (spécification puis réalisation) | 🤝 | L | T-202, T-304 |
| [T-403](tickets/T-403-reouverture-inscriptions.md) | Rouvrir les inscriptions en ligne (go-live gestion) | 👤 | S | lot 2 complet |
| [T-404](tickets/T-404-jauge-places.md) | Jauge de places disponibles à l'inscription (retour bureau 26/06) | 🤖 (+ 👤 capacités à renseigner) | M | T-203 ; `cours.capacite_max` renseigné | 
| [T-405](tickets/T-405-reglement-interieur-en-ligne.md) | Règlement intérieur en ligne (retour 27/06) | 🤝 | S | validation bureau du document |
| [T-406](tickets/T-406-procedure-photos-recentes.md) | Procédure photos récentes / galerie (retours 26/06) | 🤖 doc | S | — |
| [T-407](tickets/T-407-grades-qualifications-bureau.md) | Grades & qualifications des membres du bureau (retours 20/07, 21/07, 17/08) | 🤖 | S | T-201 | 

> Analyse détaillée des 15 retours (26/06 → 17/08/2026) : [ANALYSE-RETOURS.md](ANALYSE-RETOURS.md).

### Lot 5 — Sécurité post-audit V1 (audit complet du 30/11/2026)

Rapport : [AUDIT-SECURITE-2026-11-30.md](AUDIT-SECURITE-2026-11-30.md) · décisions actées : [AUDIT-SECURITE-DECISIONS-2026-11-30.md](AUDIT-SECURITE-DECISIONS-2026-11-30.md) (dépôt public confirmé, sessions PROD révoquées ✔, ADR-8 = CSP meta, sign-up OFF confirmé).

| Ticket | Titre | Type | Taille | Dépend de |
|---|---|---|---|---|
| [T-501](tickets/T-501-sec-a-urgence-compte-secrets-docs.md) | SEC-A urgence compte & secrets docs (sessions PROD révoquées 30/11 ✔ ; leaked-password + min 10, 2e compte bureau 👤) | 👤+🤖 | S | — |
| [T-502](tickets/T-502-sec-b-xss-assainissement-vitrine.md) | SEC-B XSS galerie + assainissement vitrine (migration 0029) | 🤖 👤PROD | M | — |
| [T-503](tickets/T-503-sec-c-session-erreurs-mdp-front.md) | SEC-C sessionStorage + erreurs génériques + mdp front | 🤖 | S | T-501 |
| [T-504](tickets/T-504-sec-d-anti-formule-csv.md) | SEC-D anti-injection formules CSV | 🤖 | S | — |
| [T-505](tickets/T-505-sec-e-hardening-sql.md) | SEC-E hardening SQL : REVOKE EXECUTE + email profiles (migration 0028) | 🤖 👤PROD | S | — |
| [T-506](tickets/T-506-sec-f-vendor-cdn-sri.md) | SEC-F vendoriser supabase-js + SRI + épingler les derniers CDN | 🤖 | M | T-512 |
| [T-507](tickets/T-507-sec-g-ci-hygiene-depot.md) | SEC-G hardening CI + hygiène dépôt (FTP, .gitignore, .vscode) | 🤖+👤 | M | T-506 |
| [T-508](tickets/T-508-sec-h-garde-fous-sql.md) | SEC-H garde-fous scripts SQL (BEGIN/COMMIT, ops/) | 🤖 | S | — |
| [T-509](tickets/T-509-sec-i-conformite-rgpd.md) | SEC-I conformité RGPD (données perso du dépôt public, registre, backup chiffré) | 👤+🤖 | L | T-501, T-111 |
| [T-510](tickets/T-510-complement-t-207-buckets-publics.md) | Complément T-207 : limites buckets publics `news`/`galerie` + validation client (migration 0030) | 🤖 👤PROD | S | T-207 |
| [T-511](tickets/T-511-complement-t-208-rate-limit-notify.md) | Complément T-208 : rate-limit + sujet assaini `notify` (migration 0031) | 🤝 | S | T-208 |
| [T-512](tickets/T-512-complement-t-307-csp-meta.md) | Complément T-307 : CSP en `<meta>` (ADR-8 tranché) | 🤖 | M | T-506, T-502 |

**Règle maintenue :** T-403 (réouverture des inscriptions) reste bloquée tant que T-201 + T-202 + T-207 (+T-510) + T-206 ne sont pas livrés **et exécutés en PROD**.

---

## 5. Chemin critique vers la vitrine en ligne

```
T-001 ─► T-002 ─┐
T-102 ──────────┼─► T-103 (gel) ─► T-105 ─► T-110 ─► T-113 ─┐
T-004 ─► T-101 ──────────┐                                  │
         T-103 ─► T-107 ─┴► T-108 ─► T-106                  ├─► T-115  🚀 Vitrine V1
         T-103 ─► T-104 / T-109 / T-114                     │
T-111 (contenu fourni par le bureau) ───────────────────────┘
T-003, T-112 : en parallèle, n'importe quand
```

**Peuvent tourner en parallèle (plusieurs IA) :**
- **Avant T-103 :** T-101, T-102, T-002, T-112.
- **Après T-103 :** T-105, T-107, T-109 et T-203/T-205. Ils touchent des fichiers différents, comme l'indique la section « Fichiers » de chaque ticket.

---

## 6. Critères de sortie

**Vitrine V1 en ligne :**
- [ ] C1 et C2 corrigés. Un compte non-bureau qui tente d'écrire dans `news` reçoit une erreur RLS (test documenté).
- [ ] Inscriptions Supabase fermées. Aucun lien vers la gestion sur la vitrine. Pages de gestion en `noindex`.
- [ ] CSS de prod régénéré par la CI. Zéro erreur console sur les 8 pages, en mobile et en desktop.
- [ ] Mentions légales complètes. Plus de verrou « en construction ».
- [ ] PROD et DEV séparés. Données de test purgées de PROD. Cron keep-alive actif.

**Réouverture des inscriptions (T-403) :**
- [ ] Lot 2 entièrement livré, avec la suite RLS (T-206) au vert sur DEV **et** sur PROD.
- [ ] Parcours complet validé sur une preview : inscription → validation bureau → paiement → attestation et facture.
- [ ] `CLUB` complété dans `pdf.js`. `notify` déployée, ou décision explicite de s'en passer.
