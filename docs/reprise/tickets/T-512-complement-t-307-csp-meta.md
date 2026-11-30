# T-512 — Complément T-307 : CSP en `<meta>` (ADR-8 tranché : pas de `vercel.json`)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 5 — sécurité post-audit V1 (complément du lot 3) |
| Type | 🤖 agent |
| Taille | M |
| Dépend de | T-506 (script-src contiendra `self` au lieu d'esm.sh) · T-502 (moins de `unsafe-inline` nécessaire une fois les onclick inline sortis) |
| Branche | `t-512-csp-meta` |
| Migration réservée | — |
| Constat d'origine | AUD-06 — audit sécurité 2026-11-30. ADR-8 tranché le 2026-11-30 : pas de `vercel.json`, CSP en `<meta http-equiv>` |

## Contexte
Aucune page des 12 (`site/` ×8, `gestion/` ×4) n'a de CSP ni d'en-tête de sécurité (vérifié par grep). Sans `vercel.json` (interdit sans accord ; le propriétaire a tranché le 2026-11-30 : « fais au mieux, que ça fonctionne » → **meta CSP**), la seule barrière anti-XSS en profondeur reste côté HTML. Il y a des scripts inline (`document.write` Tailwind branche localhost, `onclick=` inline, snippet Vercel Analytics) : un CSP strict sans `unsafe-inline` les casserait → on les sort dans ce ticket, on commence en `Report-Only` sur preview, puis on enforce.

## Objectif
Une CSP fonctionnelle (pas décorative) sur les 12 pages, sans casser le site.

## Fichiers concernés
- Modifiables : les 12 pages HTML (`site/*.html`, `gestion/*.html`) + `site/components/*.html` + `gestion/components/*.html` si le head y est.
- À lire seulement : `docs/reprise/AUDIT-SECURITE-DECISIONS-2026-11-30.md` (policy cible actée).

## Tâches
1. Sortir les scripts inline : `document.write` Tailwind → bloc `<script src>` conditionnel en JS externe ou `<link>` ; `onclick=` inline (`competitions.html` carrousel) → `addEventListener` + `data-*` ; snippet Vercel Analytics → fichier externe `assets/js/analytics.js`.
2. Ajouter dans chaque `<head>` :
   ```html
   <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://cdn.tailwindcss.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https://*.supabase.co data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'">
   <meta name="referrer" content="strict-origin-when-cross-origin">
   ```
   (après T-506 : retirer les origines CDN devenues inutiles, ex. esm.sh ; garder jsdelivr/cdnjs pour Chart.js/jsPDF tant qu'ils ne sont pas vendorisés).
3. Déployer d'abord en `Content-Security-Policy-Report-Only` sur la **preview Vercel** de la branche, récolter les violations (console), corriger, puis passer en enforcement (`Content-Security-Policy`).
4. `style-src 'unsafe-inline'` est conservé provisoirement (Tailwind CDN en local + classes inline) — noté comme dette, à retirer quand le double chemin local sera supprimé.

## Critères d'acceptation
- [ ] `grep -c "Content-Security-Policy" site/*.html gestion/*.html` → 1 par page (12 au total, enforcement ; Report-Only uniquement sur la branche de test).
- [ ] Preview Vercel : zéro erreur console liée à la CSP sur les 12 pages, desktop + mobile ; parcours login admin, galerie (lightbox), radar wadoryu (Chart.js), génération PDF (jsPDF) OK.
- [ ] Test XSS : insérer en DEV une news avec `<img src=x onerror=...>` → `esc()` bloque déjà ; avec la CSP, même une régression future est contenue (script-src 'self', pas de 'unsafe-inline' côté script).
- [ ] `frame-ancestors 'none'` : la page ne se charge plus dans une iframe (test rapide).

## Hors périmètre
- Les vrais en-têtes HTTP (nécessiteraient `vercel.json` — ADR-8 tranché contre pour l'instant ; à rouvrir si le besoin X-Frame-Options se fait sentir).
- T-506 (vendorisation) se fait en parallèle ; la CSP finale intégrera son résultat.

## Vérification / scénario de test
- Preview Vercel de la branche en Report-Only (0 violation après parcours complet) puis enforcement ; prod après merge. Test clickjacking : tenter d'embarquer csbkarate.com dans une iframe → refusé.
