# T-504 — SEC-D : anti-injection de formules dans l'export CSV des adhérents

| Champ | Valeur |
|---|---|
| Statut | Fait — 2026-11-30 (PR #58 mergée, tag v1.2) |
| Lot | 5 — sécurité post-audit V1 |
| Type | 🤖 agent |
| Taille | S (< 2 h) |
| Dépend de | — |
| Branche | `t-504-sec-d-csv` |
| Migration réservée | — |
| Constat d'origine | AUD-09 — audit sécurité 2026-11-30 |

## Contexte
`gestion/assets/js/membres.js:388-425` : l'export CSV du tableau de bord écrit nom/prénom/email/téléphone/référent (champs saisis librement par les familles à l'inscription) en n'échappant que `"`. Un champ commençant par `=`, `+`, `-`, `@` (ou tab/CR) est interprété comme une **formule** par Excel/LibreOffice à l'ouverture → `=HYPERLINK(...)` (phishing) ou `=cmd|'/c ...'!A0` (DDE, exécution sur le poste du trésorier, qui a accès à la compta du club).

## Objectif
Neutraliser les préfixes de formule dans toutes les cellules exportées.

## Fichiers concernés
- Modifiables : `gestion/assets/js/membres.js` (fonction d'export CSV uniquement).
- À lire seulement : `gestion/assets/js/inscription.js` (champs saisis).

## Tâches
1. Dans la fonction de mapping des cellules, avant le quoting : `if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;`
2. Vérifier qu'il n'y a pas d'autre export CSV/Excel dans la gestion (`grep -rn "csv\|Blob" gestion/assets/js`).

## Critères d'acceptation
- [ ] Export CSV d'un adhérent dont le nom est `=HYPERLINK("http://evil","x")` → cellule contient `'=HYPERLINK(...)` (texte inerte).
- [ ] Ouvrir le CSV généré dans LibreOffice/Excel : aucune boîte de dialogue DDE, aucune formule exécutée.
- [ ] Parcours export non régressé (séparateur `;`, accents, retours à la ligne dans un champ restent quotés).

## Hors périmètre
- Le filtrage des caractères à l'inscription (hors sujet — un nom peut légitimement contenir `-`).

## Vérification / scénario de test
- DEV : créer un adhérent de test avec nom `=cmd|'/c calc'!A0`, exporter, ouvrir le CSV, vérifier l'inciété. Supprimer le test ensuite.
