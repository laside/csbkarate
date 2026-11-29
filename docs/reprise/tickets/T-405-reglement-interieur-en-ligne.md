# T-405 — Règlement intérieur en ligne (page publique + liens)

| Champ | Valeur |
|---|---|
| Statut | À faire — **bloqué en amont : validation du document par le bureau** |
| Lot | 4 — fonctionnalités |
| Type | 🤝 mixte (👤 validation du contenu, 🤖 mise en page) |
| Taille | S |
| Dépend de | Validation bureau du document (le fichier actuel se présente comme une « proposition ») |
| Branche | `t-405-reglement-interieur` |
| Migration réservée | — |
| Constat d'origine | Retour D. Didier 27/06/2026 : « Intégrer le document existant ». Constaté en T-105 : `site/assets/docs/reglement-interieur.md` n'est référencé par aucune page. |

## Contexte
Le règlement intérieur existe en Markdown (`site/assets/docs/reglement-interieur.md`, 89 lignes) mais n'est publié nulle part. Pourtant l'étape 3 de l'inscription (`gestion/inscription.js`) exige déjà `consent-reglement` (« Acceptez le règlement intérieur ») sans que le document soit lisible en ligne — incohérence RGPD (consentement éclairé). Le fichier commence par « Voici une **proposition** de règlement intérieur » → le bureau doit valider le texte avant publication.

## Objectif
Une page publique `site/reglement-interieur.html` (charte graphique, lisible mobile), liée depuis l'étape 3 de l'inscription, les mentions légales et le pied de page vitrine.

## Fichiers concernés
- Modifiables : `site/reglement-interieur.html` (nouveau), `site/sitemap.xml` (ajouter la page), `gestion/inscription.html` + `gestion/assets/js/inscription.js` (lien « Lire le règlement intérieur » à côté de la case), `site/mentions-legales.html` (lien), `site/components/footer.html` (lien discret).
- À lire seulement : `site/assets/docs/reglement-interieur.md` (source), `site/assets/css/style.css` (classes typographiques existantes).
- Interdits : le contenu du règlement lui-même (réservé au bureau) — ne pas réécrire les articles.

## Tâches
1. 👤 Le bureau valide (ou corrige) le texte du règlement intérieur.
2. Convertir le Markdown validé en `site/reglement-interieur.html` : structure sémantique, titres `font-condensed uppercase`, corps `font-sans`, couleurs `csb-*`, un seul `<h1>`. Le bloc d'intro « proposition » est retiré après validation.
3. Liens : case `consent-reglement` de l'inscription (target `_blank`), mentions légales (rubrique documents), footer vitrine (« Règlement intérieur »), sitemap.
4. Meta SEO de la page (title/description/canonical/OG) comme les 8 autres pages (T-110).

## Critères d'acceptation
- [ ] `site/reglement-interieur.html` s'affiche en mobile et desktop, charte respectée, zéro erreur console.
- [ ] Lien cliquable depuis l'étape 3 de l'inscription, les mentions légales et le footer.
- [ ] Page dans `site/sitemap.xml` ; meta complètes.

## Hors périmètre
- La validation juridique du contenu (bureau/AG).
- La case de consentement elle-même (déjà en place).

## Vérification / scénario de test
Ouvrir la page en local + preview, cliquer les 3 liens, vérifier la console.
