# T-401 — Phase 5 : validation des grades par l'enseignant

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 4 — fonctionnalités |
| Type | 🤖 agent |
| Taille | M |
| Dépend de | T-201 (l'enseignant ne peut modifier que `grade_actuel`), T-301 (navigation par rôle) |
| Branche | `t-401-grades-enseignant` |
| Migration réservée | à attribuer (0027+), seulement si un historique des passages est retenu |
| Constat d'origine | Phase 5 de la feuille de route d'origine (CLAUDE.md) |

## Contexte
Le rôle `enseignant` existe (`profiles.role`, `is_staff()`), mais aucun écran ne l'utilise. Les grades de référence (Kyu, Dan, dans l'ordre de progression) sont dans la table `grades`, triée par `position`.

## Tâches
1. Page `gestion/enseignant.html`, accessible aux rôles `enseignant` et `bureau` :
   - la liste des adhérents, filtrable par cours de la saison active ;
   - pour chaque adhérent : grade actuel, grade suivant (d'après l'ordre de la table `grades`), bouton « Valider le passage » qui demande une confirmation nommant l'adhérent et le grade.
2. Option à faire trancher par le propriétaire : une table `passages_grade` (`adherent_id`, `ancien`, `nouveau`, `date`, `valide_par`), en lecture pour le staff et la famille concernée, en écriture pour le staff.
3. Espace Famille : afficher le grade et, si l'option 2 est retenue, l'historique.

## Critères d'acceptation
- [ ] DEV : un enseignant valide un passage, et le grade est mis à jour. Ce même enseignant ne peut pas modifier d'autres colonnes (le trigger de T-201 le neutralise).
- [ ] Une famille ne voit pas cette page (redirection).
