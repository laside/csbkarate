# T-302 — Migrer l'édition CMS dans la gestion : vitrine 100 % lecture seule

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 3 — ergonomie et sécurité |
| Type | 🤖 agent |
| Taille | L (2 PR conseillées : a) éditeur dans la gestion ; b) retrait côté vitrine) |
| Dépend de | T-301 |
| Branche | `t-302a-cms-gestion`, puis `t-302b-vitrine-lecture-seule` |
| Migration réservée | — |
| Constat d'origine | ADR-2 (temporaire) ; sécurité : la vitrine ne doit porter aucune session |

## Contexte
En V1, le bureau édite actualités, compétitions, galerie et grades **directement sur les pages publiques**, via `site/assets/js/admin.js` et des modales intégrées aux pages. Le but est que la vitrine n'ait plus ni connexion, ni session, ni code d'écriture.

## Tâches
1. **PR a** : nouvel espace « Site public » dans la gestion (onglets Actualités, Compétitions, Galerie, Grades) qui reprend :
   - la logique d'écriture de `site/assets/js/store.js` (`saveToSupabase`, `replaceSupabaseTable`) ;
   - les formulaires et le CRUD de `news.js`, `galerie.js`, `grades.js` et du JS de `competitions.html` ;
   - les uploads via `CSBFiles.prepare` (images seulement, buckets `news`/`galerie`).

   Ajouter un aperçu (« voir sur le site »). Accès : `bureau` uniquement (`CSBAuth.requireRole`).
2. **PR b**, une fois la PR a validée en recette par le bureau :
   - supprimer `site/assets/js/admin.js`, les modales et boutons admin des 4 pages, et le code d'écriture de `news.js`, `galerie.js`, `grades.js`, `competitions.html` et `store.js` (`store.js` ne garde que la lecture) ;
   - mettre à jour l'étape CI des miroirs si `files.js` n'est plus utilisé côté site (le retirer du site).

## Critères d'acceptation
- [ ] Le bureau peut créer, modifier et supprimer une actualité (avec image), une compétition, une photo de galerie (section ou stage) et un grade (y compris masquer ou afficher, et l'ordre), entièrement depuis la gestion.
- [ ] Après la PR b : `grep -rn "signInWithPassword\|admin.js\|saveCollection" site/` ne renvoie rien, et aucune page de la vitrine n'ouvre de session Supabase.
- [ ] Le rendu public est inchangé.
