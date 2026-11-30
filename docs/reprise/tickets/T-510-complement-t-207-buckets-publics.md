# T-510 — Complément T-207 : limites des buckets publics `news`/`galerie` + validation client stricte

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 5 — sécurité post-audit V1 (complément du lot 2) |
| Type | 🤖 agent (exécution = 👤 en PROD) |
| Taille | S |
| Dépend de | T-207 (migration 0024, bucket `dossiers`) |
| Branche | `t-510-buckets-publics` |
| Migration réservée | **0030** → `supabase/migrations/0030_limites_buckets_publics.sql` |
| Constat d'origine | AUD-04 — audit sécurité 2026-11-30 (vérifié live PROD : `allowed_mime_types=null`, `file_size_limit=null` sur les 3 buckets) |

## Contexte
T-207 couvre le bucket privé `dossiers`. L'audit a montré que les buckets **publics** `news` et `galerie` n'ont eux non plus aucune limite (vérifié en PROD le 2026-11-30) : un compte bureau compromis (ex. via la chaîne XSS AUD-05) pourrait déposer un `text/html`/`image/svg+xml` servi publiquement par le domaine Supabase du club. Côté client, `files.js` accepte un fichier **par extension** (`x.png` contenant du HTML passe) et l'upload envoie un `contentType` choisi par le client.

## Objectif
Limites serveur identiques sur les 3 buckets + validation client qui ne se fie qu'au `file.type`.

## Fichiers concernés
- Modifiables : `supabase/migrations/0030_limites_buckets_publics.sql` (nouveau), `supabase/rebuild_database.sql` (rejeu — intégrateur), `gestion/assets/js/files.js` **et** `site/assets/js/files.js` (miroirs), `supabase/migrations/0011_storage_galerie.sql` + `0012_storage_news.sql` (commentaire : les limites sont posées par 0030 pour rester idempotentes).
- À lire seulement : `supabase/migrations/0006_gestion_foundations.sql` (bucket dossiers), `site/assets/js/news.js`, `site/assets/js/galerie.js` (appelants).

## Tâches
1. Migration **0030** idempotente :
   ```sql
   update storage.buckets set allowed_mime_types = array['image/jpeg','image/png','image/webp'], file_size_limit = 5242880 where id in ('news','galerie');
   -- dossiers (T-207/0024) : array['image/jpeg','image/png','image/webp','application/pdf'], 5 Mo
   ```
2. `files.js` (les deux miroirs) : `isImage()`/`isPdf()` ne se fie **qu'à** `file.type` (plus à l'extension) ; `extOf()` dérive l'extension du type validé ; l'upload force `contentType` depuis cette whitelist (jamais `file.type` brut en fallback) — ou omet contentType pour laisser le serveur sniffer.
3. Appelants (`news.js`, `galerie.js`, `inscription.js`, `adherent.js`) : adapter si un nom de fichier dépendait de l'ancienne logique d'extension.

## Critères d'acceptation
- [ ] DEV puis PROD : `select id, allowed_mime_types, file_size_limit from storage.buckets` → limites posées sur les 3 buckets.
- [ ] Scénario d'attaque (DEV, compte bureau) : uploader `evil.png` contenant du HTML avec `contentType: text/html` via API direct → **refusé** par le bucket (mimetype non autorisé) ; upload légitime jpg/webp/pdf → OK.
- [ ] Parcours non régressé : upload photo galerie/news, upload pièce dossier (inscription + espace famille), compression WebP.
- [ ] Miroirs `files.js` identiques (`diff`).

## Hors périmètre
- Le bucket `dossiers` lui-même (T-207/0024) ; la suppression de fichiers (T-209).

## Vérification / scénario de test
- DEV : scénarios ci-dessus ; PROD : requête de vérification + un upload réel de test par le bureau.
