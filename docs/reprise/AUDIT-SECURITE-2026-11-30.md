# AUDIT SÉCURITÉ COMPLET — CSB Karaté (post-V1)

**Date :** 2026-11-30 · **Branche chapeau :** `t-501-audit-sec-vit` · **Tickets issus :** lot 5 (T-501…T-512)
**Mode :** lecture seule (aucune modification de code effectuée pendant l'audit ; seules des requêtes SELECT sur PROD/DEV).
**Périmètre :** `site/` (vitrine), `gestion/` (back-office + familles), `supabase/` (migrations, ops, Edge Function), `.github/workflows/`, dépôt git + historique, vérifications live en lecture seule sur Supabase PROD (`xeagkreeuhppcrqtppfd`) et DEV (`jmvkfaiowhirkwijzpph`).
**Méthode :** revue de code par 4 agents spécialisés (SQL/RLS, vitrine, gestion, infra/secrets) + relectures ciblées + requêtes SELECT PROD/DEV + Supabase security advisors.

Décisions du propriétaire actées le 2026-11-30 : voir [AUDIT-SECURITE-DECISIONS-2026-11-30.md](AUDIT-SECURITE-DECISIONS-2026-11-30.md).

---

## 1. Vérifications live effectuées (PROD, lecture seule, 2026-11-30)

| Vérification | Résultat |
|---|---|
| `public.app_env` | PROD = `prod`, DEV = `dev` ✔ (garde-fous valides) |
| RLS sur les 15 tables `public` | `rowsecurity = true` partout ✔ |
| Policies écriture CMS (`news`, `competitions`, `galerie`, `grades`, `saison`) | toutes `is_bureau()` ✔ (0021 live) |
| `dossiers_insert_owner` | `famille_id = my_famille_id() OR is_bureau()`, **aucune contrainte sur montant/statut** ✘ (live) |
| `adherents_update` | `famille_id = my_famille_id() OR is_staff()` sur la ligne entière ✘ (live, pas de filtre par colonne) |
| `profiles` | insert forcé `role='adherent'`, update bureau-only ✔ |
| Buckets Storage PROD | `dossiers` privé mais `allowed_mime_types=null`, `file_size_limit=null` ✘ ; `galerie`/`news` **publics**, limites null ✘ |
| Comptes Auth PROD | **1 seul compte**, rôle `bureau`, 0 `@seed.test`, 0 `@csbk.com` ✔ (purge T-106 OK) — mais un seul compte bureau = point de défaillance unique |
| Sessions Auth PROD | ~~1 session + 1 refresh token~~ ✘ → **révoquées le 2026-11-30 (0/0 après vérification)** ✔ (décision propriétaire, voir décisions) |
| Données PROD | 0 famille/adherent/dossier/paiement/facture, 1 news, 1 saison, 12 objets storage ✔ |
| Supabase security advisors PROD | 7 fonctions SECURITY DEFINER exécutables par `anon` (WARN) ✘ ; `auth_leaked_password_protection` désactivé (WARN) ✘ ; `app_env` RLS sans policy (INFO, voulu) |

---

## 2. Constats consolidés (dédoublonnés), par sévérité

Légende : **[T-xxx]** = déjà couvert par un ticket existant · **[NEW]** = nouveau constat, ticket lot 5 proposé.

### CRITIQUE

- **AUD-01 [NEW → T-501] — Mot de passe compromis toujours publié + session non révoquée (session révoquée depuis).**
  L'ancien mot de passe du compte bureau ([mot de passe révoqué — masqué]) reste écrit en clair dans `docs/reprise/tickets/T-001-rotation-mot-de-passe-bureau.md:5,32,39` et `docs/reprise/ETAT-REPRISE.md:33`, et dans l'historique git **public** (commits `041098e`, `231abce`). Fenêtre d'exposition 24/06→24/11/2026. La rotation T-001 a été faite, mais 1 session Auth PROD n'avait pas été révoquée (révoquée le 2026-11-30, décision propriétaire). Aucun log d'intrusion connu.
  → Rédiger le mdp des docs (ne jamais réécrire un credential, même ancien) ; révoquer les sessions ✔ fait ; décider purge d'historique (`git filter-repo`) vs risque accepté ; mdp considéré comme compromis à vie.

- **AUD-02 [T-201, LIVE en PROD] — Un référent/enseignant modifie TOUTES les colonnes de ses adhérents.**
  `0006_gestion_foundations.sql:240-244` (policy confirmée live PROD) : `adherents_update` autorise la ligne entière → `statut_validation='accepte'`, `documents` (checklist pièces du bureau), `statut_dossier='Validé'`, `membre_bureau=true` (tarif 37 €), `is_new`, `validation_note`… Auto-validation de certificat médical de mineur, fraude tarifaire. La RLS ne filtre pas par colonne (WORKFLOW §5.3).
  → Trigger BEFORE INSERT/UPDATE staff-only = migration 0022 (T-201). **Bloquant avant T-403.**

- **AUD-03 [T-202, LIVE en PROD] — `montant_total`/`statut` du dossier écrits par le client à l'INSERT.**
  `dossiers_insert_owner` (0006, live PROD) accepte n'importe quel montant ; 0014 n'a verrouillé que l'UPDATE. `inscription.js:549` envoie `montant_total: detail.total` calculé côté navigateur. Un compte créé peut insérer `montant_total=0` → dossier « soldé » → attestation PDF (CE/CAF) disponible sans paiement ; facture émise sur seuil falsifié (`emettre_facture` lit `montant_total`). Pas d'unicité `(famille_id, saison)`.
  → Garde à l'INSERT + recalcul serveur du montant depuis `saisons`/`cours` = migration 0023 (T-202) ; PDF sur montants réels. **Bloquant avant T-403.**

### ÉLEVÉE

- **AUD-04 [T-207 + NEW → T-510, LIVE en PROD] — Buckets sans limites serveur + validation client contournable.**
  Vérifié live : `dossiers`, `galerie`, `news` ont `allowed_mime_types=null`, `file_size_limit=null`. Côté client (`files.js`), la validation accepte par **extension** (`x.png` en `text/html` passe) et l'upload envoie un `contentType` choisi par le client (`adherent.js:702`). Un compte connecté peut déposer du HTML/SVG servi en `text/html` via URL signée (XSS sur le domaine Supabase du club) ; stockage illimité (DoS/coût, 1 Go gratuit). Buckets publics `news`/`galerie` : idem si compte bureau compromis.
  → `update storage.buckets set allowed_mime_types=..., file_size_limit=5242880` pour les 3 buckets + ne valider que `file.type`, forcer le contentType depuis une whitelist.

- **AUD-05 [NEW → T-502] — XSS stocké via la galerie (`src` non échappé) + session en localStorage.**
  `site/assets/js/galerie.js:89-95` : `photoSrc()` renvoie brut un nom commençant par `http(s)://` ; `galerie.js:143-149` : injecté dans `src="${src}"` **sans `esc()`** (seul `alt` est échappé). Contenu `galerie` compromis en base → XSS stocké sur csbkarate.com → vol du token bureau en `localStorage` (`supabase.js:80`, `createClient` sans option storage) → écriture CMS + buckets. Seul sink non échappé des 5 collections CMS.
  → `esc(src)` ou DOM API + whitelist des URLs + CHECK en base ; `storage: sessionStorage` (T-503) ; CSP (T-512).

- **AUD-06 [T-307 + NEW → T-512] — Aucune CSP ni en-tête de sécurité sur aucune page.**
  Aucun `meta CSP`, ni `Referrer-Policy`, ni `X-Frame-Options` sur `site/` et `gestion/`. ADR-8 **tranché le 2026-11-30 : pas de `vercel.json` → CSP en `<meta http-equiv>`** (Report-Only d'abord sur preview, puis enforcement). Aggrave AUD-05 ; site framable (clickjacking).

- **AUD-07 [NEW → T-509, RGPD] — Données personnelles de personnes réelles dans le dépôt public + backup PROD non chiffré.**
  Emails personnels en clair : `supabase/ops/purge_test_data_prod.sql:25-127`, `0006:338-341`, `docs/reprise/tickets/T-001:33-34`, `ANALYSE-RETOURS.md`, métadonnées git (281 commits signés avec l'email perso). PDF admin remplis commités dans `docs/` (CERFA SIRET/adresse, fiche subvention, PV d'AG). Backup PROD de données de mineurs référencé en clair (`D:\4-CSBKARATE\backups\prod-2026-11-29`, chiffrement à confirmer). Dépôt **public** (acté 2026-11-30).
  → Pseudonymiser/retirer du dépôt, déplacer les PDF hors dépôt, chiffrer le backup, registre des traitements, email générique du club.

### MOYENNE

- **AUD-08 [NEW → T-503] — Énumération de comptes + politique de mot de passe faible.**
  `admin.js:117-128` : message distinct « Ce compte n'a pas les droits d'édition » vs « Invalid login credentials » → oracle de credentials valides. `inscription.js:585-591` : « Un compte existe déjà avec cet email ». Advisor PROD : `auth_leaked_password_protection` **désactivé** ; min length défaut 6, incohérent avec le reset (8) — `inscription.html:126` minlength=6.
  → Messages génériques ; activer Leaked Password Protection + min 10 (👤, T-501) ; harmoniser minlength (front, T-503).

- **AUD-09 [NEW → T-504] — Injection de formules CSV/Excel dans l'export adhérents.**
  `gestion/assets/js/membres.js:388-425` : nom/prénom/email saisis par les familles exportés sans neutraliser `= + - @ \t`. Exécution de formule/DDE à l'ouverture du CSV par le trésorier.
  → Préfixer `'` si le champ commence par `=+-@\t\r`.

- **AUD-10 [NEW → T-506] — Supply chain : supabase-js depuis esm.sh sans SRI (2 applis).**
  `supabase.js:37` (miroirs identiques site/gestion) : version épinglée `@2.119.2` mais esm.sh sert un module ES multi-fichiers, aucune empreinte possible → CDN compromis = JS arbitraire sur csbkarate.com ET gestion.csbkarate.com, avec le token bureau en localStorage. Chart.js/jsPDF ont SRI, traitement incohérent.
  → Auto-héberger le bundle vendor + hash vérifié en CI, ou jsDelivr + SRI ; CSP `script-src` en attendant (T-512).

- **AUD-11 [NEW → T-502] — Path traversal dossier « stage » galerie + injection CSS `couleur_hex` + ids non échappés.**
  `galerie.js:380-398` : `stage.dossier` (champ libre) concaténé sans assainissement dans le chemin Storage. Bureau-only (RLS 0021) donc défense en profondeur. `grades.js:76-78,105,129` : `couleur_hex` échappé par `esc()` (pas de breakout) mais pas validé → injection de propriétés CSS dans `style=`. `comp.id` non échappé dans `id=`/`onclick=` (bigint aujourd'hui, non exploitable).
  → Assainir le dossier + whitelist de préfixes en policy Storage ; valider `^#[0-9a-fA-F]{6}$` (rendu + CHECK SQL) ; `esc()` les ids.

- **AUD-12 [NEW → T-507] — CI `build-css.yml` : surface supply-chain déployable en prod sans review.**
  `permissions: contents: write` + `actions/checkout@v4` (tag mutable, `persist-credentials` par défaut) + binaire Tailwind en `curl` **sans empreinte SHA256** + bypass `github-actions[bot]` sur la protection de `main` → si binaire/action compromis, push direct sur `main` = déploiement prod auto (Vercel). Pas de `pull_request_target` ✔, branche passée par `env:` ✔.
  → `persist-credentials: false`, épingler les actions par SHA, `sha256sum` du binaire, restreindre le bypass bot.

- **AUD-13 [NEW → T-508] — Garde-fous SQL perfectibles ; scripts `ops/` sans garde-fou, exécutés en PROD.**
  `rebuild_database.sql:40-47` repose sur « le SQL Editor exécute tout en une transaction » — hors SQL Editor (psql sans `ON_ERROR_STOP`), le `DO $$ raise $$` n'empêche pas les `DROP CASCADE` suivants. `ops/photos_webp*.sql` sans garde-fou `app_env` ; `photos_webp_galerie.sql` écrase tout le JSONB `galerie` en dur — exécuté en PROD le 2026-11-29.
  → `BEGIN; ... COMMIT;` explicites + doc `psql --single-transaction -v ON_ERROR_STOP=1` ; garde-fou sur tous les scripts ops ; remplacer le JSONB en dur par un UPDATE ciblé.

### FAIBLE / INFO

- **AUD-14 [T-208 + NEW → T-511] — Edge Function `notify` : pas de rate-limit, sujet non assaini, 404≠403.**
  Tout `authenticated` peut appeler `new_member` en boucle → spam des emails bureau (quota Resend 100/j free) ; sujet avec `${a.prenom}` non assaini (injection d'en-tête SMTP si `\n` via API direct) ; 404 vs 403 énumère les `adherent_id`. JWT bien vérifié ✔, destinataires serveur ✔, HTML échappé ✔, secrets serveur ✔.
- **AUD-15 [NEW → T-505] — 7 fonctions SECURITY DEFINER exécutables par `anon` (pas de REVOKE EXECUTE).** Confirmé par le linter Supabase PROD (WARN) : `emettre_facture`, `ensure_profile`, `handle_new_user`, `is_bureau`, `is_staff`, `my_famille_id`, `sync_profile_email_on_update`. Pas de chemin d'escalade identifié, mais surface inutile. → `revoke execute ... from public; grant ... to authenticated`.
- **AUD-16 [NEW → T-505] — `profiles_insert_own` ne contraint pas `email`.** Un compte peut insérer sa ligne avec un email arbitraire (affiché au bureau, phishing). → `and email = coalesce(auth.jwt()->>'email','')` ou RPC seul.
- **AUD-17 [NEW → T-506/T-507/T-509] — Divers :** `.vscode/settings.json` commité avec un champ `CodeGPT.apiKey` (valeur = libellé, pas un secret) ; `.gitignore` ne couvre pas `.env.*`/`*.pem`/`*.key` ; branche `origin/deploy-toile-libre` + workflow FTP (injection `${{ }}` dans `run`, action tierce taguée, secrets FTP à révoquer si inutilisés) ; Tailwind CDN non épinglé sur branche localhost ; jsPDF 2.5.1 ancien (SRI présent, `addHTML` non utilisé) ; 33 `alert/confirm/prompt` en gestion + `prompt()` reset mdp vitrine (T-303) ; `CLUB` placeholders dans `pdf.js` ; `profiles_update_self` manquant (0017 incohérent, fonctionnel) ; coordonnées nominatives sur `club.html` (T-111/T-509) ; 1 seul compte bureau en PROD (T-501).

---

## 3. Points positifs (à conserver)

- RLS activée sur les 15 tables, vérifiée live ; `anon` exclu de tout le module gestion ; scoping famille correct ; `with check` anti-changement de référent.
- CMS verrouillé `is_bureau()` en PROD (0021, vérifié live) ; `grades.hidden` filtré pour anon/non-bureau.
- `paiements` écriture bureau-only (règle d'or côté serveur) ; `emettre_facture` exemplaire (SECURITY DEFINER + `search_path` fixé + garde `is_bureau()` + séquence atomique + idempotent + snapshot figé + `on delete restrict`).
- `profiles_insert_own` force `role='adherent'` → pas d'auto-promotion.
- Bucket `dossiers` privé, scopé `<auth.uid()>/...`, lecture par URL signée 3600 s uniquement ; chemins sans traversal possible côté client.
- `esc()` systématique sur les 4 autres collections CMS et les ~49 innerHTML de la gestion (aucune injection non échappée hors AUD-05).
- Login/reset avec messages génériques côté gestion ; `redirectTo` fixe (pas d'open redirect) ; `noindex` + `robots.txt` Disallow sur la gestion ✔ ; miroirs site/gestion identiques ✔ ; PROD/DEV marqués ✔ ; purge PROD faite ✔.
- Aucun secret au HEAD (scan négatif) ; push protection + secret scanning actifs ; PR obligatoire sur `main` ; `.env` vide et gitigné ; pas de `vercel.json`/`package.json` ; aucun `pull_request_target` ; pas de `auth.admin.*` côté client.

---

## 4. Découpage en tickets (lot 5) — rédigés dans `docs/reprise/tickets/`

| Ticket | Titre | Couvre | Type |
|---|---|---|---|
| T-501 | SEC-A urgence compte & secrets docs | AUD-01 | 👤+🤖 |
| T-502 | SEC-B XSS & assainissement vitrine | AUD-05, AUD-11 | 🤖 |
| T-503 | SEC-C session, erreurs génériques, mdp front | AUD-08 (front) | 🤖 |
| T-504 | SEC-D anti-formule CSV | AUD-09 | 🤖 |
| T-505 | SEC-E hardening SQL (migration 0028) | AUD-15, AUD-16 | 🤖 👤PROD |
| T-506 | SEC-F vendor CDN + SRI | AUD-10, AUD-17 (CDN) | 🤖 |
| T-507 | SEC-G CI + hygiène dépôt | AUD-12, AUD-17 (CI/dépôt) | 🤖+👤 |
| T-508 | SEC-H garde-fous SQL | AUD-13 | 🤖 |
| T-509 | SEC-I mise en conformité RGPD | AUD-07 | 👤+🤖 |
| T-510 | Complément T-207 : buckets publics + validation client | AUD-04 | 🤖 |
| T-511 | Complément T-208 : rate-limit notify | AUD-14 | 🤝 |
| T-512 | Complément T-307 : CSP en meta (ADR-8 tranché) | AUD-06 | 🤖 |

**Règle maintenue :** T-403 (réouverture des inscriptions) bloquée tant que T-201 + T-202 + T-207(+T-510) + T-206 ne sont pas exécutés en PROD.

## 5. Questions ouvertes pour le propriétaire (certaines déjà tranchées, voir décisions)

1. Dépôt public ✔ (acté 2026-11-30, contrainte Vercel free).
2. Sessions PROD révoquées ✔ (fait le 2026-11-30).
3. Leaked Password Protection + min 10 caractères : à activer en PROD et DEV (T-501, 👤).
4. Sign-up OFF confirmé ✔ — à vérifier visuellement dans le dashboard Auth.
5. 2e compte bureau nominatif : à créer (T-501, 👤).
6. ADR-8 tranché ✔ : CSP en `<meta>`, pas de `vercel.json` (T-512).
7. Rate limiting Auth (login, emails recovery) : niveau dashboard à vérifier (👤).
8. Emails de `purge_test_data_prod.sql` = personnes réelles ? Si oui : information/déclaration (T-509).
9. Backup PROD chiffré ? Rétention ? (T-509, 👤).
10. Secrets FTP `deploy-toile-libre` à révoquer si hébergement abandonné (T-507, 👤).
11. Purge d'historique git (`git filter-repo` sur [mot de passe révoqué — masqué] + emails) ou risque accepté documenté ? (T-509, 👤).
