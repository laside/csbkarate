# T-207 — Limites serveur des buckets Storage

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 2 — gestion |
| Type | 🤖 agent (exécution = 👤) |
| Taille | S |
| Dépend de | T-004 |
| Branche | `t-207-limites-buckets` |
| Migration réservée | **0024** → `supabase/migrations/0024_buckets_limites.sql` |
| Constat d'origine | Garde-fou serveur manquant (rapport de démo N4, TODO CLAUDE.md) |

## Contexte
La validation des fichiers (`files.js`) se fait côté navigateur, et se contourne donc. Les limites côté client : images ≤ 15 Mo avant compression, ≤ 5 Mo après ; PDF ≤ 5 Mo. Types : jpg, png, webp, pdf (images seulement pour la galerie et les actualités).

## Tâches
1. Écrire la migration :
   ```sql
   update storage.buckets set file_size_limit = 5242880,
     allowed_mime_types = array['image/jpeg','image/png','image/webp','application/pdf']
   where id = 'dossiers';
   update storage.buckets set file_size_limit = 5242880,
     allowed_mime_types = array['image/jpeg','image/png','image/webp']
   where id in ('news','galerie');
   ```
   Plus une requête de vérification. Si le SQL Editor refuse la modification de `storage.buckets`, documenter la marche à suivre dans le Dashboard (Storage > bucket > Edit).
2. Vérifier que tous les uploads du code envoient bien `contentType` (sinon le type MIME pourrait être `application/octet-stream` et serait refusé).

## Critères d'acceptation
- [ ] DEV : envoyer un `.txt` ou un fichier de 6 Mo directement par l'API (console) vers `dossiers` est refusé. Les parcours normaux fonctionnent.
