# T-303 — Remplacer `alert`/`confirm`/`prompt` par des modales et des toasts

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 3 — ergonomie |
| Type | 🤖 agent |
| Taille | M |
| Dépend de | T-301 |
| Branche | `t-303-composants-ui` |
| Migration réservée | — |
| Constat d'origine | Ergonomie : 33 appels natifs bloquants (`membres.js` 23, `adherent.js` 4, `inscription.js` 3…), et deux implémentations de toast dupliquées |

## Tâches
1. Créer `gestion/assets/js/ui.js` (`window.CSBUI`) avec les fonctions suivantes :
   - `toast(message, type)` ;
   - `confirmDialog({ title, message, confirmLabel, danger }) → Promise<boolean>` ;
   - `promptDialog({ title, label, initial }) → Promise<string|null>` ;
   - `busy(button, label)`, pour l'état de chargement.

   Les composants sont accessibles :
   - le focus est piégé dans la modale ;
   - Échap annule ;
   - le focus revient sur le déclencheur ;
   - `role="dialog"` et `aria-modal`.

   Classes Tailwind littérales, palette de la charte.
2. Remplacer tous les `alert(` / `confirm(` / `prompt(` de `gestion/assets/js/*.js`. Les messages de confirmation destructrice **nomment l'objet** (« Supprimer le règlement de 70 € (chèque n° …) ? »).
3. Supprimer les fonctions `toast` locales de `membres.js` et `adherent.js` au profit de `CSBUI.toast`.

## Critères d'acceptation
- [ ] `grep -rnE "\b(alert|confirm|prompt)\(" gestion/assets/js` ne renvoie rien.
- [ ] Parcours au clavier seul possible : ouvrir une confirmation, valider ou annuler.
- [ ] Aucune régression fonctionnelle (tour complet sur DEV).
