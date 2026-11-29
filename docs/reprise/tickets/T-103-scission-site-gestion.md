# T-103 — Scission physique `site/` + `gestion/`

| Champ | Valeur |
|---|---|
| Statut | **Fait — mergé sur `main` le 29/11/2026 (PR #39, commit `5adc336`)** ; CI réparée et vérifiée sur `main` (run Build CSS success, génère `site/` + `gestion/`) ; recette navigateur reste à faire |
| Lot | 1 — vitrine |
| Type | 🤖 agent (intégrateur recommandé) |
| Taille | L |
| Dépend de | T-002, T-102, ADR-1 validé |
| Branche | `t-103-scission` |
| Migration réservée | — |
| Constat d'origine | Décision d'architecture (PLAN-REPRISE.md §2) |

> ⚠️ **Gel :** ce ticket déplace presque tous les fichiers. Aucune autre branche touchant `*.html`, `assets/` ou `components/` ne doit être ouverte pendant ce temps. Les tickets SQL purs (T-101…) peuvent continuer.
>
> ⚠️ **Coordination du merge :** dès le merge, le projet Vercel actuel (Root Directory = racine) ne trouvera plus de `index.html`. Il faut faire **T-104 immédiatement après**, et prévenir l'humain avant de merger. Le site est encore derrière le verrou « en construction », donc l'impact est limité.

## Contexte
On sépare la vitrine publique et l'outil de gestion en deux applis statiques indépendantes, déployées par deux projets Vercel (même dépôt, *Root Directory* différent) et branchées sur la même base Supabase. Toujours sans npm ni build local.

## Objectif
Arborescence cible, sans changement fonctionnel, sauf les points listés en tâche 4 :

```
site/                          gestion/
  index.html                     membres.html      (Espace Bureau)
  wadoryu.html club.html         adherent.html     (Espace Famille)
  news.html competitions.html    inscription.html
  galerie.html grades.html       index.html        (nouvelle page : liens Bureau / Famille)
  mentions-legales.html          components/header.html (en-tête minimal gestion)
  construction.html (retiré en T-105)
  components/header.html footer.html
  assets/css  assets/js          assets/css  assets/js
  assets/photos assets/docs      assets/photos (logo uniquement)
  tailwind.config.js             tailwind.config.js
archive/      ← data/*.json, template.html (non déployés)
supabase/  docs/  .github/  CLAUDE.md  AGENTS.md  README.md   ← restent à la racine
```

### Répartition du JS (à confirmer par `grep` des `<script src>` de chaque page)

| Fichier | site | gestion | Miroir (identique des deux côtés) |
|---|---|---|---|
| main.js | ✔ | ✔ (version sans verrou, cf. tâche 4) | non |
| supabase.js | ✔ | ✔ | **oui** |
| saisons.js | ✔ | ✔ | **oui** |
| files.js | ✔ (uploads admin CMS) | ✔ | **oui** |
| tailwind.js, tailwind.config.js | ✔ | ✔ | **oui** |
| store.js, admin.js, news.js, galerie.js, grades.js, saison.js, club.js | ✔ | — | — |
| tarifs.js, pdf.js, membres.js, adherent.js, inscription.js | — | ✔ | — |
| assets/css/style.css, tailwind-input.css | ✔ | ✔ | non (style.css pourra diverger) |

## Tâches
1. `git mv` pour conserver l'historique. Les fichiers qui deviennent des miroirs sont **copiés** dans `gestion/`.
2. Les chemins des pages sont relatifs (`./assets/...`) : vérifier qu'aucun chemin ne remonte hors de l'appli (`../`), et qu'aucune référence à un fichier non copié ne subsiste (logo, `icon-kick.png`, PDF).
3. **CI** (`.github/workflows/build-css.yml`) : générer **deux** CSS, en exécutant le CLI depuis chaque dossier pour que les chemins `content` restent relatifs :
   ```bash
   (cd site    && ../tailwindcss -i ./assets/css/tailwind-input.css -o ./assets/css/tailwind.min.css -c ./tailwind.config.js --minify)
   (cd gestion && ../tailwindcss -i ./assets/css/tailwind-input.css -o ./assets/css/tailwind.min.css -c ./tailwind.config.js --minify)
   ```
   Committer les deux fichiers s'ils ont changé. Ajouter une étape **« miroirs identiques »** : `diff -q` sur chaque paire de fichiers miroirs, qui fait échouer le job en cas de différence.
4. Changements fonctionnels minimaux, et seulement ceux-là :
   - `gestion/assets/js/main.js` : **retirer** le verrou « en construction » (la gestion est protégée par l'authentification, et `construction.html` n'existe pas côté gestion) ;
   - `gestion/components/header.html` : en-tête minimal (logo, « Espace Bureau », « Espace Famille », « Retour au site »). Le lien vers le site utilise une constante `SITE_URL` définie en tête de `gestion/assets/js/main.js` (valeur temporaire `'/'`, renseignée en T-104) ;
   - `site/components/header.html` et `footer.html` : **supprimer** les entrées « Inscription en ligne », « Espace Bureau » et « Espace Famille », en desktop et en mobile. Les boutons de l'accueil sont traités en T-105 ;
   - `gestion/index.html` : petite page d'entrée avec deux boutons, Espace Bureau et Espace Famille.
5. `data/` et `template.html` vont dans `archive/`, avec un `archive/README.md` d'une ligne : « non déployé, trace historique ».

## Critères d'acceptation
- [ ] Live Server ouvert sur `site/` : les 8 pages s'affichent, header et footer sont injectés, zéro erreur console.
- [ ] Live Server ouvert sur `gestion/` : les 3 pages et l'index s'affichent, la connexion bureau fonctionne, zéro erreur console.
- [ ] `grep -rn "inscription.html\|membres.html\|adherent.html" site/` ne renvoie que les boutons de l'accueil, laissés à T-105.
- [ ] Le workflow CI passe et produit deux `tailwind.min.css`. Une modification volontaire d'un miroir fait échouer le job (à tester puis annuler).
- [ ] La PR contient la liste complète des `git mv` et des copies.

## Hors périmètre
- Toute refonte visuelle (T-301), le retrait du verrou côté site (T-105), le choix DEV/PROD (T-107).
