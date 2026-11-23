# T-201 — Migration 0022 : colonnes réservées au staff sur `adherents`

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 2 — sécurisation gestion |
| Type | 🤖 agent (exécution = 👤) |
| Taille | M |
| Dépend de | T-101. Décision F5 ci-dessous (grade) |
| Branche | `t-201-colonnes-staff` |
| Migration réservée | **0022** → `supabase/migrations/0022_adherents_colonnes_staff.sql` |
| Constat d'origine | C3, F5 — sécurité |

## Contexte
Les policies `adherents_insert_owner` et `adherents_update` (migration 0006) laissent une famille écrire **toutes les colonnes** de ses adhérents, car la RLS ne filtre pas par colonne. Par appel API direct, elle peut s'auto-accepter (`statut_validation`), cocher la checklist de pièces du bureau (`documents`), passer `membre_bureau` à `true` (tarif à 37 €) ou modifier son `grade_actuel`. De même, un `enseignant` (`is_staff()`) peut aujourd'hui tout modifier, alors qu'il ne devrait toucher qu'au grade.

## Règles cibles

| Colonne | Famille (INSERT) | Famille (UPDATE) | Enseignant | Bureau |
|---|---|---|---|---|
| `statut_validation`, `validation_note` | forcé `en_attente` / `''` | inchangé | inchangé | libre |
| `documents` (checklist bureau) | forcé `{}` | inchangé | inchangé | libre |
| `statut_dossier` | forcé `Incomplet` | inchangé | inchangé | libre |
| `membre_bureau` | forcé `false` | inchangé | inchangé | libre |
| `grade_actuel` | libre (déclaratif à l'inscription) | **inchangé** | **libre** | libre |
| `cours_type`, `date_naissance` | libre | libre tant que `statut_validation <> 'accepte'`, figé ensuite | inchangé | libre |
| `is_new` | libre | ne peut que passer à `true` | inchangé | libre |
| autres (nom, prénom, pièces `documents_files`, `photo_path`…) | libre | libre | inchangé | libre |

## Tâches
1. Créer une fonction `public.protect_adherent_columns()` (`SECURITY DEFINER`, `search_path = public`) et un trigger `BEFORE INSERT OR UPDATE` qui appliquent ce tableau. Ils réaffectent les colonnes `NEW.x := OLD.x` (ou la valeur forcée) **sans lever d'erreur** : l'interface ne casse pas, et la tentative est simplement neutralisée.
2. Test de rôle : `public.is_bureau()` d'abord, puis `public.is_staff()` pour l'enseignant, sinon famille.
3. Interface `gestion/assets/js/adherent.js` (Espace Famille) :
   - retirer le champ `grade_actuel` du formulaire d'édition d'un adhérent existant ;
   - désactiver `cours_type` et `date_naissance` quand l'adhérent est accepté, avec la mention « modifiable par le bureau uniquement ».
4. En-tête de migration + requêtes de test (cf. ci-dessous) en commentaire.

## Critères d'acceptation
- [ ] **Scénarios** (DEV, en transaction annulée, avec un `sub` d'adhérent via `request.jwt.claims` comme dans T-101) :
  - `update adherents set statut_validation='accepte', membre_bureau=true, documents='{"photo":true}' where id=<son adhérent>` : la ligne est relue **inchangée** ;
  - un insert avec `statut_validation='accepte'` donne une ligne relue en `en_attente` ;
  - en enseignant, un update de `grade_actuel` est appliqué, mais un update de `statut_validation` est ignoré ;
  - en bureau, tout est appliqué.
- [ ] Parcours DEV non régressé : inscription en ligne, ajout d'un adhérent depuis l'Espace Famille, acceptation et refus par le bureau, cochage des pièces.

## Hors périmètre
- Montants et dossiers (T-202). L'écran enseignant (T-401).
