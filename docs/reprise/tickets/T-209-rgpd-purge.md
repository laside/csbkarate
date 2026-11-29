# T-209 — RGPD : purge des pièces (dossiers annulés, saisons archivées)

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 2 — gestion |
| Type | 🤖 agent (+ 👤 validation des durées de conservation par le bureau) |
| Taille | M |
| Dépend de | T-203, T-206 |
| Branche | `t-209-rgpd-purge` |
| Migration réservée | **0026** (seulement si une colonne ou une fonction est nécessaire) |
| Constat d'origine | TODO CLAUDE.md « Rétention / purge » — données de mineurs |

## Contexte
Les pièces justificatives (photos, certificats médicaux, autorisations parentales) restent indéfiniment dans le bucket privé `dossiers`. Le plan gratuit offre 1 Go, et le RGPD impose une durée de conservation limitée.

⚠️ La suppression SQL directe dans `storage.objects` est **bloquée** par Supabase. Il faut passer par l'API Storage (`storage.from('dossiers').remove([...])`), depuis la session d'un bureau.

## Tâches
1. 👤 Faire valider par le bureau les durées de conservation. Proposition : pièces supprimées **3 mois après la fin de la saison**, ou dès qu'un dossier passe en `Annulé`. Les données d'identité et de règlement sont conservées pour la comptabilité.
2. Ajouter dans l'Espace Bureau (onglet Administration) un outil « Purger les pièces » :
   - choix « dossiers annulés » ou « saison X (terminée) » ;
   - **aperçu** du nombre de fichiers et d'adhérents concernés ;
   - confirmation qui nomme la portée ;
   - suppression par lots via l'API Storage, puis remise à vide de `photo_path` / `documents_files`. La checklist `documents` (booléens) est conservée comme trace de validation.
3. Créer `docs/rgpd/registre-traitements.md`, une page simple : finalités, données, durées, destinataires, sous-traitants (Supabase, Vercel, Resend).

## Critères d'acceptation
- [ ] DEV : la purge d'une saison de test supprime les objets du bucket (vérifier dans le Dashboard) et vide les chemins en base. Les autres saisons ne sont pas touchées.
- [ ] Le registre existe et est relu par le propriétaire.
