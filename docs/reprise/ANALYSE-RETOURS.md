# Analyse des retours utilisateurs (liste du 26/06 → 17/08/2026)

**Rédigé le :** 29/11/2026 · **Méthode :** chaque retour est croisé avec le code actuel (vérifié sur `main` à `2b76430`) et le plan de reprise. Verdicts : ✅ déjà fait · 🤖 faisable par un ticket · 👤 bloqué humain (infos/données à fournir) · 📋 déjà planifié.

## Tableau d'analyse

| # | Retour (date, auteur) | Sujet | Verdict | Action proposée |
|---|---|---|---|---|
| 1 | 26/06, Bureau | Photos récentes pour remplacer les anciennes (galerie) | 🤖 procédure + 👤 envoi des photos | **T-406** : doc de la procédure (upload admin galerie → bucket Storage, compression WebP auto via `CSBFiles.prepare`). Les anciennes photos restent (rétrocompatibilité) ; leur purge RGPD est déjà prévue (T-209). |
| 2 | 26/06, Lorenzo | Paiement HelloAsso (Phase 3, API Vercel + webhook) | 📋 planifié | **T-402** existant. Spécification à trancher au démarrage (voir ticket). |
| 3 | 26/06, Lorenzo | Validation des grades par l'enseignant (Phase 5) | 📋 planifié | **T-401** existant — recommandé avant T-402. |
| 4 | 26/06, Lorenzo (🔴 Haute) | Test complet du parcours Gestion de bout en bout | 🤖 support automatisable + 👤 recette manuelle | **T-206** (suite de tests RLS en SQL, couvre les scénarios d'attaque) + checklist de recette manuelle ajoutée à **T-403** (ouverture des inscriptions). |
| 5 | 26/06, Bureau (🔴 Haute) | Coordonnées légales pour factures (`CLUB` dans `pdf.js`) | 👤 bloqué | **T-111** existant. Vérifié : `CLUB` contient encore des `[À REMPLIR — adresse/email/téléphone]` (gestion/assets/js/pdf.js:23). En attente des infos du bureau. Aucun code à écrire tant que les valeurs n'arrivent. |
| 6 | 26/06, Bureau (🔴 Haute) | Mentions légales : remplacer les `[À REMPLIR]` | 👤 bloqué | **T-111** existant. Vérifié : 5 `[À REMPLIR]` dans `site/mentions-legales.html`. En attente des infos du bureau (éditeur/président, adresse, hébergeur). |
| 7 | 26/06, Bureau (🔴 Haute, « en cours ») | Retirer la case « Membre du bureau » de l'inscription, réduction auto via la base | ✅ **déjà fait** | Vérifié sur `main` : `inscription.js:242` — `membreBureau: false` en dur, case retirée du formulaire (commentaire explicite ligne 240-241) ; la réduction s'applique automatiquement dans `tarifs.js` (`cotisationBase`, priorité absolue `membre_bureau` → `tarif_bureau` 37 €) quand le bureau coche `membre_bureau` dans `membres.html`. **Ticket à fermer**, rien à coder. |
| 8 | 26/06, Bureau (🔴 Haute) | Jauge de places disponibles par catégorie (bloquer ou mentionner « sous réserve ») | 🤖 faisable + 👤 capacités à renseigner | **T-404 nouveau** : `cours.capacite_max` existe déjà (migration 0016, NULL = illimité, éditable dans l'onglet Saisons & Cours). Il manque le comptage en direct côté inscription. Le bureau doit renseigner les `capacite_max` (c'est la donnée qui manque, cf. le retour). |
| 9 | 26/06, M. Moukaddi | Envoyer des photos de compétitions récentes | = #1 | **T-406** (même procédure). |
| 10 | 27/06, D. Didier (✋ en attente) | Karaté enfants : de « baby » à « benjamins » | 👤 bloqué | Attente des horaires à jour de Denis. Lié aux libellés de cours de la saison active (onglet Saisons & Cours). À traiter avec la mise à jour des horaires, pas de code en attente. |
| 11 | 27/06, D. Didier (✋ en attente) | Karaté adultes : à partir de « minimes 1ʳᵉ année » | 👤 bloqué | Idem #10 — attente infos Denis (horaires/âges à jour). |
| 12 | 27/06, D. Didier | Publier le règlement intérieur existant | 🤖 faisable (doc existe, non publié) | **T-405 nouveau** : `site/assets/docs/reglement-interieur.md` existe (89 lignes) mais **non référencé par aucune page** (constaté en T-105). ⚠️ Le fichier se présente comme une « proposition » → **validation bureau requise avant mise en ligne**. Le consentement `consent-reglement` existe déjà à l'étape 3 de l'inscription. |
| 13 | 20/07, D. Didier | Indiquer le grade (1ʳᵉ dan) des président/trésorier/secrétaire dans l'Espace Bureau | 🤖 faisable | **T-407 nouveau** : `grade_actuel` existe sur `adherents` et est déjà éditable inline dans `membres.js` (ligne 680) — il manque un affichage clair (badge) dans la liste bureau pour les `membre_bureau`. |
| 14 | 21/07, D. Didier | Rectifier le grade du secrétaire (3ᵉ dan, pas 1ᵉʳ) | 👤 donnée réelle | Correction en base par le bureau (édition inline `membres.html`) ou par le propriétaire en SQL PROD. Requête préparée ci-dessous, à exécuter par un humain : `UPDATE adherents SET grade_actuel = 'Ceinture noire 3ème dan' WHERE nom ILIKE '%<nom du secrétaire>%';` — à compléter avec le nom exact. |
| 15 | 17/08, D. Didier | Rajouter « Instructeur fédéral DIF n° … » au président | 🤖 faisable (petite migration) | **T-407 nouveau** : nouveau champ `qualification` sur `adherents` (migration **0027** réservée), édition inline dans `membres.js`, affichage sur la fiche enseignant de `club.html` (actuellement en dur : badges « Ceinture noire 3ème dan » lignes 108/121). |

## Synthèse par priorité

**🔴 Haute, faisable dès que possible :**
- T-404 (jauge de places) — code faisable, **bloqué seulement sur les `capacite_max` à renseigner par le bureau** (l'onglet Saisons & Cours est prêt).
- T-405 (règlement intérieur en ligne) — **bloqué sur validation bureau du document** (c'est une proposition), puis conversion en page HTML + liens.
- T-407 (grades/qualifications bureau) — petite migration 0027 + affichage.

**🔴 Haute, bloqué humain (infos à fournir) :**
- T-111 (mentions légales + `CLUB` pdf.js) — président/éditeur, adresse, SIRET, email, téléphone, hébergeur.
- #4 test parcours Gestion — recette manuelle (checklist dans T-403) + T-206 tests RLS.
- #14 rectif grade secrétaire — donnée réelle, humain.
- #10/#11 âges/libellés enfants/adultes — attente Denis (horaires à jour).

**🟡 Planifiés (lot 4) :**
- T-401 (validation grades, Phase 5) — avant T-402.
- T-402 (HelloAsso, Phase 3).

**🟢 Basse / procédure :**
- T-406 (photos récentes) — procédure documentée ; les photos arrivent par le bureau via l'admin galerie (compression auto). Purge des anciennes = T-209 (RGPD).

## Nouveaux tickets proposés (à intégrer au plan)

| Ticket | Titre | Lot | Taille | Dépend de | Migration |
|---|---|---|---|---|---|
| T-404 | Jauge de places disponibles à l'inscription | 4 | M | T-203 (fait) + capacités renseignées par le bureau | — |
| T-405 | Règlement intérieur en ligne (page publique + liens) | 4 | S | validation bureau du document | — |
| T-406 | Procédure « photos récentes » (doc bureau + galerie) | 4 | S | — | — |
| T-407 | Grades & qualifications des membres du bureau (badge + champ `qualification`) | 4 | S | T-201 | **0027** |

Voir les fichiers détaillés dans `docs/reprise/tickets/T-404…T-407`.
