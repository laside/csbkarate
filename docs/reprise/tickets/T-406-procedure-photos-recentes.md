# T-406 — Procédure « photos récentes » (alimentation de la galerie)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 4 — fonctionnalités |
| Type | 🤖 doc + 👤 envoi des photos par le bureau |
| Taille | S |
| Dépend de | — |
| Branche | `t-406-photos-recentes` |
| Migration réservée | — |
| Constat d'origine | Retours 26/06/2026 (Bureau et M. Moukaddi) : « remplacer progressivement les photos de l'ancien site par des photos de meilleure résolution issues des prochaines compétitions/événements » |

## Contexte
Depuis T-113, toutes les images servies depuis le dépôt sont en WebP optimisé. Les **nouvelles** photos passent par l'admin de la galerie → upload direct dans le bucket Supabase `galerie` (public), avec validation + compression automatique (`CSBFiles.prepare` : ≤ 1600 px, WebP q80). Les anciennes photos (99 WebP de `site/assets/photos/galerie/`) restent servies pour la rétrocompatibilité ; leur purge est un sujet RGPD séparé (T-209).

## Objectif
Documenter la procédure pour que le bureau alimente la galerie avec les photos des prochains événements, sans intervention technique.

## Fichiers concernés
- Modifiables : `docs/reprise/ANALYSE-RETOURS.md` (non) — plutôt un **guide court** : `docs/guides/galerie-photos.md` (nouveau) + éventuellement un lien dans l'admin galerie (`site/galerie.html`, bloc admin, `site/assets/js/galerie.js`).
- À lire seulement : `site/assets/js/galerie.js` (upload existant), `assets/js/files.js` (miroir gestion), `site/assets/js/admin.js`.
- Interdits : rien de réservé.

## Tâches
1. Rédiger `docs/guides/galerie-photos.md` : se connecter à csbkarate.com/galerie.html → mode admin (email + mdp bureau) → onglet galerie → sélectionner section/stage → choisir les photos (JPG/PNG acceptés, PDF refusé) → elles sont compressées automatiquement en WebP ≤ 1600 px → « Enregistrer en ligne ». Règles RGPD : droit à l'image coché à l'inscription, flouter les visages si doute, ne pas publier de mineurs sans autorisation parentale.
2. Optionnel (si simple) : ajouter ce lien vers le guide dans le bloc admin de `galerie.html`.
3. Vérifier qu'aucune modification de code n'est nécessaire (l'upload existe) — sinon petit correctif.

## Critères d'acceptation
- [ ] Le guide existe, relu par le bureau, et décrit la procédure en 5 étapes max avec captures d'écran textuelles.
- [ ] Un test en DEV : upload d'une photo de test via l'admin → visible dans la galerie DEV, WebP compressé.

## Hors périmètre
- La purge des anciennes photos (T-209, RGPD).
- La refonte de la galerie.

## Vérification / scénario de test
Un membre du bureau exécute le guide en DEV de bout en bout.
