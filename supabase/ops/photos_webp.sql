-- T-113 : passage des images servies depuis le dépôt (site/assets/photos/) en .webp.
-- À exécuter dans le SQL Editor : DEV d'abord, PROD ensuite (au moment du merge de t-113-recette).
-- Idempotent. Les URLs absolues (Supabase Storage, http...) ne sont jamais modifiées.

-- news : une image par actualité (nom relatif ou URL absolue)
UPDATE news
SET image = regexp_replace(image, '\.(jpe?g|png)$', '.webp', 'i')
WHERE image IS NOT NULL
  AND image !~* '^https?'
  AND image ~* '\.(jpe?g|png)$';

-- competitions : liste d'images séparées par des virgules (ex. "T1.jpg,T2.jpg")
UPDATE competitions
SET image = regexp_replace(image, '\.(jpe?g|png)(?=,|$)', '.webp', 'gi')
WHERE image IS NOT NULL
  AND image !~* '^https?'
  AND image ~* '\.(jpe?g|png)';

-- galerie (collection JSONB) : voir photos_webp_galerie.sql (même dossier), généré et vérifié en DEV.

-- Vérifications : aucune référence relative d'image en jpg/png ne doit rester
SELECT 'news' AS table_name, count(*) AS refs_restantes FROM news
WHERE image IS NOT NULL AND image !~* '^https?' AND image ~* '\.(jpe?g|png)$'
UNION ALL
SELECT 'competitions', count(*) FROM competitions
WHERE image IS NOT NULL AND image !~* '^https?' AND image ~* '\.(jpe?g|png)';
