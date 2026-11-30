# T-408 — Audit graphique V1 de la vitrine (mise en prod propre)

| Champ | Valeur |
|---|---|
| Statut | En cours (branche créée) |
| Lot | 4 — fonctionnalités / finition |
| Type | 🤖 agent (code) |
| Taille | M |
| Dépend de | T-111 (fait, PR #55 mergée) ; T-113 (fait) |
| Branche | `t-408-audit-vitrine` |
| Migration réservée | — |
| Constat d'origine | Demande propriétaire (30/11/2026) : V1 du site vitrine en prod, audit graphique complet + corrections pour un rendu propre, sans bug, conforme à la charte, « pas IA générique » |

## Contexte
Audit fait en prod (csbkarate.com) le 30/11/2026 : 16 captures (8 pages × 1280/375 px) + diagnostic CDP (Chrome headless). Bilan :

- **Bugs déjà corrigés par PR #55** (mergée) : `ReferenceError: tailwind is not defined` sur toutes les pages, placeholders `[CONTACT — T-111]` / `[À REMPLIR]`.
- **Écartés après mesure** : pas de débordement horizontal de page à 320/375 px (`scrollWidth == innerWidth` partout) ; galerie fonctionnelle (100 photos référencées en base = 99 fichiers WebP présents + 1 URL Storage, 73/73 images chargées dans l'onglet Stages, HTTP 200).
- **Nettoyage PROD déjà fait** (30/11, avec accord propriétaire) : table `news` vidée (4 actus de test, backup local), comptes Auth réduits à `gmel.random951@passinbox.com` (profil `bureau`, nom `admincsbk`).

## Objectif
Corriger les 4 défauts graphiques restants, sans toucher à la charte (couleurs `csb-*` uniquement) ni au contenu (données du bureau inchangées).

## Fichiers concernés
- Modifiables : `site/index.html`, `site/club.html`, `site/wadoryu.html`, `site/news.html`, `site/galerie.html`, `site/grades.html`, `site/competitions.html`, `site/assets/js/galerie.js`, `site/assets/js/saison.js` (pas de miroir pour ce badge : `gestion/assets/js/saisons.js` est un fichier différent, non concerné).
- Ce ticket dépose aussi son rapport dans `docs/reprise/pr/T-408.md` (WORKFLOW §3 bis.6).
- Interdits : fichiers réservés WORKFLOW §3 (`components/header.html`, `assets/js/main.js`, `CLAUDE.md`, `AGENTS.md`, `.github/**`, `supabase/migrations/**`, `tailwind.min.css`, `data/*.json`).

## Tâches
1. **Badge « Saison active » hors charte** (vert `bg-green-100 text-green-700`) → charte. Fichier : `site/assets/js/saison.js` (+ miroir gestion) où les classes sont posées dynamiquement, et la valeur statique de secours dans `site/index.html` (`#saison-statut`). Actif → `bg-csb-corail text-white` ; terminée → `bg-csb-tatami text-csb-encre`.
2. **Badges « Saison … » / « Association Loi 1901 »** : `bg-red-100` (rouge Tailwind hors palette) → `bg-csb-washi text-csb-corail border border-csb-corail` dans `site/index.html` et `site/club.html`.
3. **Tuile hero de l'accueil** (`site/index.html` §accueil, colonne droite) : photo `groupe1.webp` affichée en petit (`w-48 h-48 object-contain opacity-50`) au centre d'une grande tuile grise « Illustration Dojo » → remplir la tuile en `object-cover` pleine surface, supprimer le placeholder « Illustration Dojo » et l'overlay gris. Garder la carte citation en bas à gauche.
4. **Emojis → SVG inline / kanji** (charte, rendu sobre) :
   - `site/club.html` : 👥 → SVG ; 🥋 (×2 cartes profs) → SVG ; ✉️ géant décoratif → kanji 道 ; 📞/✉️ des cartes bureau → SVG téléphone/enveloppe inline.
   - `site/wadoryu.html` : 🌿/☯️/🤝 → kanji 柳/天/礼 (font-serif, couleur encre atténuée).
   - `site/news.html`, `site/galerie.html`, `site/grades.html`, `site/competitions.html` : bouton admin « 💾 Enregistrer en ligne » (`bg-green-600 hover:bg-green-700`) → `bg-csb-corail hover:bg-csb-dojo` + SVG download (le bouton n'apparaît qu'en mode admin, mais reste hors charte).
   - `site/competitions.html` (template JS inline) : 📍 → SVG épingle.
   - `site/assets/js/galerie.js` : `text-green-600` (statut succès upload) → `text-csb-dojo`.
   - Laisser ✕ (boutons fermer) : caractère texte sobre, pas un emoji.
5. **Galerie : onglet par défaut** (`site/assets/js/galerie.js`) : `activeSection = 'club'` (1 seule photo) → choisir automatiquement la section la plus fournie après chargement (max du nombre de photos, ex aequo premier de l'ordre d'affichage).

## Règles
- Classes Tailwind **littérales** uniquement (scannées par la CI dans `./*.html`, `./components/*.html`, `./assets/js/**/*.js`).
- Couleurs strictement `csb-washi/encre/dojo/corail/tatami` (+ gris utilitaires `gray-*` déjà utilisés pour le texte secondaire).
- Pas de contenu inventé ; données du bureau inchangées (téléphones/e-mails des cartes bureau laissés tels quels — signalés T-111 §6).
- Commentaires en français si ajoutés.

## Critères d'acceptation
- [ ] Zéro occurrence de `bg-green-*`/`text-green-*`/`bg-red-100` et d'emojis pictographiques dans `site/` (sauf ✕ et ✅/⚠️ dans les `alert`/commentaires JS legacy non graphiques).
- [ ] Badge saison = corail (active) / tatami (terminée), badge hero = washi + bordure corail.
- [ ] Tuile hero = photo pleine surface, plus de tuile grise vide.
- [ ] Galerie : l'onglet affiché par défaut est la section la plus peuplée.
- [ ] `node --check` OK sur `galerie.js` et `saison.js` (site + gestion identiques : `diff` vide).
- [ ] Zéro erreur console en headless (Chrome) sur index, club, wadoryu, galerie, news, competitions, grades à 1280 et 375 px ; captures avant/après archivées.
- [ ] Pas de débordement horizontal à 320/375 px (re-mesuré en CDP).

## Hors périmètre
- Contenu du bureau (grades affichés, téléphones/e-mails personnels) : signalé, inchangé.
- `nb_licencies` (105 HTML vs 120 base) : inchangé, en attente confirmation bureau.
- PR #14 (Vercel Analytics) en conflit : intégrateur.

## Vérification / scénario de test
1. `python -m http.server` sur `site/` → Chrome headless (CDN actif en localhost) : captures 1280/375 des 7 pages, avant/après.
2. CDP : `scrollWidth == innerWidth` à 320/375 ; console sans erreur ; galerie par défaut = section la plus fournie.
3. `node --check` ; `diff site/assets/js/saison.js gestion/assets/js/saison.js` vide.
4. Preview Vercel de la branche (chemin CSS purgé) par l'intégrateur avant merge (WORKFLOW §8.3).
