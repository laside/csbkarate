# T-502 — SEC-B : XSS stocké galerie + assainissement vitrine (src, couleur_hex, ids, chemins Storage)

| Champ | Valeur |
|---|---|
| Statut | Fait — 2026-11-30 (PR #60 mergée, tag v1.2) ; migration 0029 exécutée DEV + PROD, scénarios RLS testés |
| Lot | 5 — sécurité post-audit V1 |
| Type | 🤖 agent (migration exécutée par 👤 en PROD) |
| Taille | M |
| Dépend de | — (T-512 CSP en complément de défense en profondeur) |
| Branche | `t-502-sec-b-xss-vitrine` |
| Migration réservée | **0029** → `supabase/migrations/0029_vitrine_contraintes_contenu.sql` |
| Constat d'origine | AUD-05, AUD-11 — audit sécurité 2026-11-30 |

## Contexte
Audit ligne à ligne des 5 collections CMS : 4 passent toutes par `esc()`, mais la **galerie** a un sink non échappé — `photoSrc()` (`site/assets/js/galerie.js:89-95`) renvoie brut tout nom commençant par `http(s)://`, injecté dans `src="${src}"` sans `esc()` (`galerie.js:143-149`). Un contenu `galerie` compromis en base (compte bureau compromis via chaîne XSS, ou régression RLS) devient du **XSS stocké sur csbkarate.com**, et le token de session bureau vit en `localStorage` (voir T-503) → vol de session. Autres points du même audit : `grades.couleur_hex` injecté dans `style=` (pas de breakout d'attribut mais injection de propriétés CSS), `comp.id` non échappé dans `id=`/`onclick=`, `stage.dossier` (champ libre) concaténé sans assainissement dans le chemin Storage (`galerie.js:380-398`).

## Objectif
Plus aucun sink `innerHTML` non échappé dans la vitrine, validation des URLs d'images et des couleurs, chemins Storage assainis côté client **et** contraints côté serveur.

## Fichiers concernés
- Modifiables : `site/assets/js/galerie.js`, `site/assets/js/grades.js`, `site/competitions.html` (ids/onclick), `supabase/migrations/0029_vitrine_contraintes_contenu.sql` (nouveau), `supabase/rebuild_database.sql` (rejeu de 0029 — intégrateur).
- À lire seulement : `site/assets/js/news.js` (référence de bonne pratique), `supabase/migrations/0021_rls_cms_bureau.sql`.
- Miroirs : aucun fichier miroir touché.

## Tâches
1. `galerie.js` `tileHTML()` : échapper `src` (`esc(src)`) ou construire via DOM (`img.src = ...`). Dans `photoSrc()` : n'accepter les URLs externes que si elles commencent par `https://` **et** pointent vers le domaine Storage du projet (`https://<ref>.supabase.co/storage/v1/object/public/galerie/`), sinon traiter comme chemin relatif.
2. `grades.js` : valider `couleur_hex` au rendu (`/^#[0-9a-fA-F]{6}$/` sinon fallback `#E63946`).
3. Migration **0029** (idempotente, DEV d'abord) :
   - `alter table public.grades add constraint grades_couleur_hex_format check (couleur_hex ~ '^#[0-9a-fA-F]{6}$');` (backfill des valeurs non conformes d'abord si besoin) ;
   - policy Storage renforcée pour `galerie` : `with check (bucket_id='galerie' and public.is_bureau() and name ~ '^(le club|competitions|entrainements|stages/[a-z0-9-]+)/')` (adapter aux vrais préfixes utilisés).
4. `galerie.js` upload : assainir `stage.dossier` (`replace(/[^a-z0-9-]/gi,'-')`, interdire `..`).
5. `competitions.html` + `news.js`/`grades.js` admin : `esc()` sur les `id` interpolés ; remplacer les `onclick=` inline par `addEventListener` + `data-*` quand c'est simple.

## Critères d'acceptation
- [ ] `grep -n 'src="${' site/assets/js/galerie.js` → 0 occurrence non échappée ; revue de tous les `innerHTML` de la vitrine : chaque interpolation de donnée externe passe par `esc()` ou validation.
- [ ] Scénario d'attaque (DEV) : insérer en base une photo galerie `https://evil.example/" onerror="alert(1)` → la page galerie.html affiche une image cassée, **aucun JS exécuté** (vérifier en console + DOM).
- [ ] `update grades set couleur_hex='red;position:fixed;inset:0'` → refusé par le CHECK 0029 ; en base, toutes les valeurs respectent le format.
- [ ] Upload stage avec `dossier = "../../news"` → chemin assaini, objet créé dans `stages/<assaini>/`.
- [ ] Zéro erreur console sur les 8 pages (desktop + mobile), preview Vercel comprise.

## Hors périmètre
- La CSP (T-512), le stockage session (T-503), le mode admin déplacé vers la gestion (T-302, lot 3).

## Vérification / scénario de test
- DEV : scénarios ci-dessus en transaction annulée pour le SQL ; en navigateur pour le rendu. PROD : rejouer le scénario galerie après exécution de 0029.
