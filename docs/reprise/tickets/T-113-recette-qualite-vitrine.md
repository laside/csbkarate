# T-113 — Recette qualité vitrine : performances, poids des images, accessibilité, console

| Champ | Valeur |
|---|---|
| Statut | **Fait — mergé sur `main` le 29/11/2026 (PR #50, merge `7f49ad5`)** : 112 images en WebP (photos 17,2→6,03 Mo, −65 %), attributs img, contraste AA. Ops PROD exécutés juste après le merge (photos_webp.sql + galerie, voir MIGRATIONS_LOG) ; prod sert les .webp (200). Rapport : `docs/reprise/pr/T-113.md`. Reste : Lighthouse sur preview Vercel avant T-115 |
| Lot | 1 — vitrine |
| Type | 🤖 agent |
| Taille | M |
| Dépend de | T-105 (et idéalement T-109, T-110) |
| Branche | `t-113-recette-vitrine` |
| Migration réservée | — |
| Constat d'origine | Qualité de la mise en ligne publique |

## Contexte
`assets/photos/` pèse environ **17 Mo** pour 14 fichiers. Aucun audit Lighthouse ni d'accessibilité n'a encore été fait.

## Tâches
1. Mesurer Lighthouse (mode mobile) sur les 8 pages de la **preview Vercel**, c'est-à-dire avec le CSS purgé, et noter les scores dans la PR.
2. Images de `site/assets/photos/` :
   - convertir en WebP ;
   - redimensionner à au plus 2× la taille d'affichage réelle ;
   - viser ≤ 300 Ko par visuel.

   Outil ponctuel hors projet autorisé (Squoosh web, script local). Le dépôt ne garde que les fichiers optimisés et mis à jour dans le HTML. Aucune dépendance n'est ajoutée au projet.
3. `<img>` : `width`/`height` explicites, `loading="lazy"` sous la ligne de flottaison, `alt` pertinents (vide pour les images décoratives).
4. Accessibilité :
   - contrastes ;
   - ordre de tabulation ;
   - focus visible ;
   - le menu mobile s'utilise au clavier (Échap ferme, `aria-expanded` à jour) ;
   - un seul `<h1>` par page.
5. Console : zéro erreur ou avertissement sur les 8 pages, en mobile et en desktop. Vérifier aussi le comportement quand Supabase ne répond pas : les contenus statiques de secours s'affichent.

## Critères d'acceptation
- [ ] Lighthouse mobile : Performance ≥ 85, Accessibilité ≥ 90, Bonnes pratiques ≥ 90, SEO ≥ 90 sur l'accueil. Les autres pages sont documentées.
- [ ] `du -sh site/assets/photos` est réduit d'au moins 60 %.
- [ ] Liste des corrections et des scores avant/après dans la PR.

## Hors périmètre
- Toute refonte visuelle ou modification de la charte.
