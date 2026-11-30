# T-509 — SEC-I : mise en conformité RGPD (dépôt public, données perso, backup, registre)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 5 — sécurité post-audit V1 |
| Type | 🤝 mixte (beaucoup de 👤 : décisions, déclarations, mots de passe) |
| Taille | L (≥ 1 j) |
| Dépend de | T-501 (2e compte bureau, rédaction du mdp) · lié à T-111 (contenu légal) et T-209 (purge RGPD en base) |
| Branche | `t-509-sec-i-rgpd` |
| Migration réservée | — |
| Constat d'origine | AUD-07, AUD-01 (partie dépôt) — audit sécurité 2026-11-30 |

## Contexte
Le dépôt GitHub est **public** (décision actée le 2026-11-30, contrainte Vercel free). Or il contient : l'ancien mot de passe bureau en clair dans des docs (T-001 → T-501), des **emails personnels de personnes physiques** (`supabase/ops/purge_test_data_prod.sql:25-127`, `0006:338-341`, tickets T-001, `ANALYSE-RETOURS.md`), des **PDF administratifs remplis** dans `docs/` (CERFA avec SIRET + adresse du siège, fiche de subvention 2026 avec les noms du bureau, PV d'AG signé), l'email perso de l'auteur sur 281 commits, et des coordonnées nominatives publiées sur `site/club.html` (tél + emails de bénévoles). Un backup PROD de données de mineurs est référencé en clair sur le poste du propriétaire (`D:\4-CSBKARATE\backups\prod-2026-11-29`, chiffrement à confirmer). Le club traite des **données de mineurs** (inscriptions, pièces justificatives, photos).

## Objectif
Une mise en conformité « bien faite et simple d'usage » : plus de données perso dans le dépôt public, registre des traitements, procédure claire pour le bureau, consentement/information des familles.

## Fichiers concernés
- Modifiables : `supabase/ops/purge_test_data_prod.sql` (pseudonymiser la liste d'emails), `docs/reprise/ANALYSE-RETOURS.md`, `docs/reprise/ETAT-REPRISE.md`, `site/club.html` (coordonnées → email générique du club, avec accord des intéressés), `gestion/inscription.html` + `inscription.js` (mention RGPD courte), nouveau `docs/rgpd/registre-traitements.md`.
- 👤 hors dépôt : déplacer les PDF admin (`docs/*.pdf`) hors du dépôt (coffre chiffré), chiffrer le backup PROD + définir sa rétention, décider la purge d'historique git (`git filter-repo`) ou documenter le risque accepté.
- Interdits : réintroduire des données perso réelles dans le dépôt.

## Tâches
1. 🤖 Pseudonymiser tous les emails personnels du dépôt (remplacer par `user1@exemple.test` etc.) dans les fichiers ci-dessus ; retirer du dépôt les PDF remplis (les déplacer côté 👤) ; `grep -rniE "@(gmail|hotmail|free|orange|wanadoo|yahoo)\." docs supabase --include="*.sql" --include="*.md"` → 0 hit (hors exemples `.test`).
2. 🤖 `docs/rgpd/registre-traitements.md` (simple, 1 page) : responsable de traitement = le bureau CSB Karaté ; finalités (gestion des adhésions, paiements/factures, photos avec droit à l'image, statistiques) ; données (identité, coordonnées, date de naissance, données de santé = certificat médical, pièces d'identité) ; durées (saison en cours + obligations légales comptables 10 ans pour les factures) ; destinataires/sous-traitants : Supabase (UE), Vercel (US, clauses contractuelles), Resend (emails), HelloAsso (paiement, futur T-402) ; base légale (exécution du contrat d'adhésion + obligation légale) ; DPO/référent = à nommer (👤).
3. 🤖 `site/club.html` : remplacer tél./emails perso par l'email générique du club (+ formulaire de contact quand il existera) — **avec consentement des personnes concernées** (👤 recueille les accords).
4. 🤖 Mention RGPD dans le formulaire d'inscription (case à cocher) : « Les données saisies servent à la gestion de votre adhésion (cf. registre des traitements publié sur le site). Durée : saison + obligations légales. Droit d'accès/rectification/suppression : contacter <email club>. »
5. 👤 : chiffrer le backup PROD (VeraCrypt/7-Zip AES) + rétention définie (ex. : dernier backup de la saison, supprimé à la clôture + 10 ans pour la partie comptable) ; documenter dans le registre.
6. 👤 : si des personnes réelles ont été exposées publiquement (emails dans l'historique public depuis juin 2026) : information des personnes concernées + éventuellement déclaration CNIL — décider et documenter.
7. 👤 : décision purge d'historique (`git filter-repo --path ... --invert-paths` sur les PDF + `git filter-repo --replace-text` sur le mdp et les emails) **ou** risque accepté documenté dans ETAT-REPRISE.md.

## Critères d'acceptation
- [ ] `grep -rniE "@(gmail|hotmail|free|orange|wanadoo|yahoo)\." docs supabase site gestion --include="*.sql" --include="*.md" --include="*.html"` → 0 hit hors `.test`/`exemple`.
- [ ] `git ls-files docs | grep -i "\.pdf$"` → 0 (PDF déplacés hors dépôt).
- [ ] `docs/rgpd/registre-traitements.md` existe, relu par le bureau.
- [ ] Page club.html : plus de coordonnées nominatives sans consentement tracé.
- [ ] Mention RGPD + case à cocher dans `inscription.html`, testée en preview.
- [ ] Note du 👤 dans le rapport de PR : chiffrement backup ✔, décision historique git ✔, déclaration CNIL oui/non ✔.

## Hors périmètre
- La purge des données en base (T-209, lot 2) ; le contenu légal du site (T-111).

## Vérification / scénario de test
- Recherche grep ci-dessus en local + sur GitHub (dépôt public) ; parcours d'inscription en preview avec la case RGPD.
