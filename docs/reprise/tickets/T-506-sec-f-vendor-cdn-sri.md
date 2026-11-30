# T-506 — SEC-F : vendoriser supabase-js (+ SRI), épingler les derniers CDN

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 5 — sécurité post-audit V1 |
| Type | 🤖 agent |
| Taille | M |
| Dépend de | T-512 (la CSP contiendra `script-src` avec les origines finales) |
| Branche | `t-506-sec-f-vendor-cdn` |
| Migration réservée | — |
| Constat d'origine | AUD-10, AUD-17 (CDN) — audit sécurité 2026-11-30 |

## Contexte
`supabase.js` (miroirs `site/` et `gestion/`) importe supabase-js depuis **esm.sh sans SRI** (impossible en ESM multi-fichiers) : un CDN compromis = JS arbitraire sur csbkarate.com **et** gestion.csbkarate.com, avec le token de session en localStorage/sessionStorage. Chart.js (4.6.2) et jsPDF (2.5.1) ont version épinglée + SRI — traitement incohérent. Autres écarts : branche localhost charge `https://cdn.tailwindcss.com` **non épinglé** ; jsPDF 2.5.1 est vieux (3.x existe).

## Objectif
Plus aucune dépendance critique servie par un CDN sans empreinte vérifiable ; tout le code JS servi depuis `self` ou avec SRI.

## Fichiers concernés
- Modifiables : `site/assets/js/supabase.js` **et** `gestion/assets/js/supabase.js` (miroirs identiques), nouveau `site/assets/js/vendor/supabase.umd.min.js` + `gestion/assets/js/vendor/supabase.umd.min.js` (identiques), `site/*.html` + `gestion/*.html` (snippet de chargement local + épinglage Tailwind local), `gestion/assets/js/pdf.js` (jsPDF 3.x + nouveau SRI), `.github/workflows/build-css.yml` (étape de vérification du hash du vendor — voir T-507 pour le reste de la CI).
- À lire seulement : `site/wadoryu.html` (exemple Chart.js + SRI bien fait).
- Miroirs : `supabase.js` et le fichier vendor des deux côtés doivent rester identiques.

## Tâches
1. Télécharger `supabase.umd.min.js` @ **2.119.2** (version figée, UMD) depuis jsDelivr, le poser dans `assets/js/vendor/` des deux applis, calculer son `sha256` et le consigner dans un commentaire + dans la CI.
2. `supabase.js` : remplacer l'import esm.sh par un chargement classique du fichier local (le script passe en `defer` classique ou garde un petit module local qui fait `import` du vendor relatif — choisir la solution la plus simple sans bundler ; `window.sb = createClient(...)` via le global UMD `supabase.createClient`). Garder la sélection DEV/PROD et le badge DEV intacts.
3. Retirer esm.sh de toutes les pages. Ajouter au vendor un test CI : `sha256sum` du fichier == empreinte consignée (dans `build-css.yml` ou un nouveau workflow léger — cf. T-507).
4. Branche localhost des 12 pages : épingler `https://cdn.tailwindcss.com@3.4.19` (même version que le binaire CI) au lieu de la dernière version flottante.
5. jsPDF : passer à la dernière 3.x stable, recharger depuis cdnjs, **recalculer le SRI** (`sha384-...`), mettre à jour `gestion/assets/js/pdf.js`.

## Critères d'acceptation
- [ ] `grep -rn "esm.sh" site gestion` → 0 occurrence.
- [ ] Les deux `supabase.js` et les deux vendor `diff`-identiques ; hash sha256 vérifié par la CI (échec du build si modifié).
- [ ] Toutes les pages chargent et fonctionnent (login, lecture CMS, espace famille) en local (CDN) et sur preview Vercel (CSS purgé), zéro erreur console, desktop + mobile.
- [ ] `curl -sI` du vendor local → servi par le site (200, bon content-type).

## Hors périmètre
- La CSP elle-même (T-512) ; la CI en général (T-507).

## Vérification / scénario de test
- Preview Vercel de la branche + prod après merge : parcours complet vitrine + gestion. Changer un octet du vendor en local → la CI échoue (test du hash).
