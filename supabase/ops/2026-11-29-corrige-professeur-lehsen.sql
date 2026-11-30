-- =============================================================================
-- T-111 — Correction orthographe : professeur « Leshen » → « Lehsen »
-- Pourquoi : l'orthographe validée par le propriétaire est « Lehsen Moukaddi »
--            (affichée telle quelle sur site/club.html).
-- Quoi     : une seule ligne est concernée en PROD — le cours Self-Défense
--            Féminine de la saison active 2026-2027 (cours.id = 4).
-- Comment vérifier : la requête d'aperçu ci-dessous doit renvoyer exactement
--            1 ligne avant l'UPDATE, et la requête de vérification doit
--            renvoyer 0 ligne « Leshen » et 1 ligne « Lehsen » après.
-- Retour arrière : UPDATE public.cours SET professeur = 'Leshen'
--            WHERE saison_id = (SELECT id FROM public.saisons WHERE active)
--              AND professeur = 'Lehsen';
-- À exécuter dans le SQL Editor, PROD uniquement, après validation du propriétaire.
-- =============================================================================

-- 1) Aperçu des lignes concernées (lecture seule)
SELECT c.id, c.cours_type, c.libelle, c.professeur, s.label AS saison
FROM public.cours c
JOIN public.saisons s ON s.id = c.saison_id
WHERE c.professeur = 'Leshen' AND s.active = true;

-- 2) Mise à jour (idempotente : ne touche que « Leshen » sur la saison active)
UPDATE public.cours
SET professeur = 'Lehsen'
WHERE professeur = 'Leshen'
  AND saison_id IN (SELECT id FROM public.saisons WHERE active = true);

-- 3) Vérification
SELECT c.id, c.professeur, s.label AS saison
FROM public.cours c
JOIN public.saisons s ON s.id = c.saison_id
WHERE s.active = true
  AND c.professeur IN ('Leshen', 'Lehsen');
-- Attendu après UPDATE : 1 ligne, professeur = 'Lehsen'.
-- Et aucune ligne « Leshen » ne doit rester sur la saison active :
SELECT count(*) AS leshen_restant
FROM public.cours c
JOIN public.saisons s ON s.id = c.saison_id
WHERE s.active = true AND c.professeur = 'Leshen';
-- Attendu : 0.
