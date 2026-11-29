# T-105 — Vitrine : retirer toute surface gestion et le verrou « en construction »

| Champ | Valeur |
|---|---|
| Statut | **Fait — intégré sur `main`** (vérifié le 29/11/2026 : plus de `construction.html`, plus de `csb_access_granted` dans `site/` ; bloc « Nous rejoindre » avec fiche PDF + placeholders contact T-111 sur l'accueil) |
| Lot | 1 — vitrine |
| Type | 🤖 agent |
| Taille | M |
| Dépend de | T-103 ; contenu de contact fourni par T-111 (placeholders acceptés en attendant) |
| Branche | `t-105-vitrine-publique` |
| Migration réservée | — |
| Constat d'origine | ADR-3 (inscriptions fermées en V1) |

## Contexte
En V1, la vitrine ne doit proposer **aucune** fonction de gestion. Les inscriptions en ligne sont fermées et l'inscription se fait par dossier papier. Le verrou « en construction » (redirection JS + mot de passe en clair dans la page) doit disparaître au moment de la mise en ligne.

## Fichiers concernés
- Modifiables : `site/index.html`, `site/assets/js/main.js`, `site/components/*.html`, `site/construction.html` (à supprimer).
- À lire : `site/assets/docs/` (fiche de renseignements PDF existante).

## Tâches
1. `site/assets/js/main.js` : supprimer le bloc « SYSTÈME DE BLOCAGE DE PAGE » et toute utilisation de `csb_access_granted` / `csb_redirect_after_unlock`.
2. Supprimer `site/construction.html`.
3. `site/index.html`, section « Nous rejoindre » / boutons « Démarrer l'inscription » et « Espace Famille » : les remplacer par un bloc qui contient :
   - « Inscriptions : dossier à remplir et à remettre au club », avec un lien de téléchargement de la fiche PDF **de la saison en cours**. Signaler si le seul PDF disponible est celui de 2024-2025 ;
   - les coordonnées de contact (email / téléphone, en placeholders `[CONTACT — T-111]` si T-111 n'est pas fait) ;
   - la mention « Inscription en ligne : bientôt disponible ».
4. Retirer le commentaire HTML d'`index.html` qui mentionne `membres.html`.
5. Le mode admin CMS discret (`admin.js`) **reste** en V1 (ADR-2).

## Critères d'acceptation
- [ ] `grep -rn "inscription.html\|membres.html\|adherent.html\|construction\|csb_access_granted" site/` ne renvoie rien.
- [ ] Une navigation privée sur la preview arrive directement sur l'accueil, sans redirection.
- [ ] Le bloc « Nous rejoindre » est lisible en mobile, respecte la charte (Barlow Condensed pour les titres et boutons, couleurs `csb-*`) et le lien PDF fonctionne.
- [ ] Zéro erreur console sur les 8 pages.

## Hors périmètre
- Le SEO (T-110), le contenu légal (T-111).
