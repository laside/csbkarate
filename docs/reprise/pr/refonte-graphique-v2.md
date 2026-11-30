# Audit graphique V1 & rapport de refonte (branche `vibe/refonte-graphique-bcfeb2`)

## 1. Audit de la V1 (regard designer / dev front senior)

### Ce qui fonctionnait
- Charte claire et cohérente (5 couleurs, 3 polices, usage judicieux du Bento).
- Bonnes fondations techniques : composants injectés, progressive enhancement, RLS, CI Tailwind.

### Constats (V1)
1. **Aspect « template »** : pills `rounded-full` + glow `shadow-csb-corail/30` partout, cartes à liseré `border-t-4` coloré (look 2018), numérotation « 01. / 02. » des sections (tic de générateur).
2. **Corail sur-utilisé** : badges, titres, bordures, puces, CTA, hovers — l'accent perd de sa valeur. Le corail doit rester rare (CTA + un détail par section).
3. **Hiérarchie typographique plate** : H2 tous en Barlow Condensed `text-5xl`, pas de contraste serif/condensed ; Cormorant réservé au seul H1 de l'accueil.
4. **Incohérences d'échelle** : rayons mélangés (8/12/16/999), espacements sections 16/20/24/32 sans logique, `pt-20` vs `pt-32` selon les pages, textes `gray-500/600` hors palette.
5. **Mobile** : photo du héros masquée sous `md:` (anti mobile-first), dropdown nav accessible uniquement à la souris.
6. **Détails pro manquants** : `document.write()` pour l'année du footer, pas de `focus-visible` global, `fade-in` animé deux fois (classe déjà présente + observer), pas de filigrane kanji sur l'accueil alors que wadoryu/grades en ont.

## 2. Refonte livrée (charte strictement inchangée : mêmes couleurs, mêmes polices)

### Design system — `site/assets/css/style.css`
- Tokens CSS (`--washi/encre/dojo/corail/tatami`, easing maison) + `scroll-padding-top` pour le header fixe.
- **`.kicker`** (+ variante centrée) : sur-titre Barlow Condensed capitales + filet corail — remplace tous les badges/titres de section ad hoc.
- **`.display-title` / `.display-em`** : Cormorant Garamond pour les titres de section, mot accent en *italique corail*.
- **`.kanji-mark`** (+ variante claire) : filigrane monumental 和 / 武 / 道, aligné avec wadoryu/grades.
- **`.bento-card`** réécrite : bord fine tatami, filet corail révélé au survol (`scaleX`), ombre douce en profondeur — fini les liserés `border-t-4`.
- **Boutons normalisés** : `.btn .btn-solid / .btn-ghost` et `.link-arrow` (flèche qui glisse) — plus aucun glow corail.
- `.media-frame` : cadre photo unifié ; `prefers-reduced-motion` global ; `::selection` corail ; `focus-visible` corail partout ; dropdown nav accessible au clavier (`focus-within`).

### Header / footer (propagés aux 8 pages via injection)
- Header resserré (h-16 → h-20), fond washi translucide, baseline « Brétigny-sur-Orge » sous le wordmark, dropdown accessible, état actif `aria-current` posé par `main.js`.
- Footer éditorial sombre `encre` : 3 colonnes (identité / navigation / contact), filigrane 道, année injectée par `main.js` (fin du `document.write`).

### Accueil — `site/index.html` (refonte complète)
- Héro : kicker + titre display « L'art de la *précision.* », rangée de preuves (FFK, dès 4 ans, saison), photo encadrée (cadre corail décalé + citation Ōtsuka attribuée), visible sur mobile.
- News : cartes `.bento-card` allégées, images `media-frame`, lien d'action flèche.
- Disciplines : 3 flip-cards unifiées (recto washi, verso dojo ou blanc), affordance conservée.
- Infos pratiques : section dojo avec filigrane 道, titre display « Rejoindre le *dojo.* », cartes blanches épurées ; tous les IDs `saison.js` préservés.
- Nouveau bandeau CTA « Premier cours offert » avant le footer.

### Autres pages (harmonisation légère, structure et contenus intacts)
- Kickers unifiés (`club`, `news`, `galerie`, `competitions`, `grades`, `wadoryu`, `mentions-legales`).
- Suppression des `border-t-4` (club, cartes news), boutons admin harmonisés, images des cartes news en `media-frame`.

## 3. Vérifications
- Serveur local loopback : 8 pages + composants + assets en 200.
- Parse HTML (équilibre des balises) : OK sur les 10 fichiers modifiés ; `node --check` OK sur les JS modifiés.
- Tous les hooks JS conservés (`saison-badge`, `horaires-list`, `tarifs-*`, `carousel-container`, `btn-prev/next`…).
- `tailwind.min.css` sera régénéré par la CI `build-css` au push ; les miroirs (`tailwind.js`, `tailwind.config.js`) ne sont pas touchés — palette et polices inchangées.

## 4. Suite proposée (itérations suivantes sur cette branche)
1. Retouche fine des sections internes de `club.html` et `wadoryu.html` (timeline, cartes enseignants).
2. Galerie : masonry + légendes éditoriales.
3. `og-image.jpg` refait au format du nouveau héros.
