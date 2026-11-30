# Méthode de travail — développement multi-IA

Comment on découpe, délègue, vérifie et intègre le travail sur CSB Karaté quand plusieurs IA (Claude Code, Mistral…) et un humain y contribuent en même temps.

---

## 1. Rôles

| Rôle | Qui | Responsabilités |
|---|---|---|
| **Propriétaire** | Humain | Tranche les ADR, fait les actions « 👤 » (dashboards Supabase/Vercel/GitHub, mots de passe, données réelles), exécute les migrations en PROD, valide la mise en ligne |
| **Intégrateur / architecte** | Une seule IA (par défaut Claude Code) | Tient le plan et les tickets, relit chaque PR, merge, met à jour les fichiers partagés (`CLAUDE.md`, `rebuild_database.sql`, journal des migrations), arbitre les conflits |
| **Exécutant** | N'importe quelle IA | Prend **un** ticket, travaille sur **sa** branche, ouvre une PR conforme à la définition de « terminé ». Ne touche à rien hors du périmètre du ticket |

Un exécutant qui découvre un problème hors de son ticket **ne le corrige pas**. Il le signale dans sa PR, section « Constats hors périmètre », et l'intégrateur en fera un ticket.

---

## 2. Cycle de vie d'un ticket

```
À faire ─► En cours (branche créée) ─► PR ouverte ─► Revue intégrateur ─► Mergé ─► (👤 migration PROD si besoin) ─► Fait
                                          │
                                          └─► Changements demandés ─► En cours
```

- **Suivi :** le champ `Statut` en tête du fichier ticket, mis à jour par l'intégrateur, et l'index de [PLAN-REPRISE.md](PLAN-REPRISE.md).
- **Un ticket = une branche = une PR.** Nom de branche : `t-<numéro>-<slug>`, par exemple `t-101-rls-cms`.
- **Commits :** en français, préfixés `feat:` / `fix:` / `style:` / `docs:` / `chore:` / `sec:`, et référençant le ticket (`fix(T-102): …`).
- **Plus de commit direct sur `main`**, même pour une typo : une fois la protection de branche active (T-003), tout passe par une PR. Cette règle remplace celle de CLAUDE.md, qui sera mise à jour par T-114.

---

## 3. Fichiers sensibles aux conflits

Ces fichiers sont modifiés **uniquement par l'intégrateur**, ou par un ticket qui les nomme explicitement :

| Fichier | Pourquoi |
|---|---|
| `CLAUDE.md`, `AGENTS.md`, `docs/reprise/**` | Mémoire partagée du projet |
| `supabase/rebuild_database.sql` | Reflète toutes les migrations : l'intégrateur y ajoute chaque migration mergée |
| `supabase/MIGRATIONS_LOG.md` | Journal de ce qui a tourné en DEV/PROD |
| `components/header.html`, `assets/js/main.js` | Communs à toutes les pages |
| `.github/workflows/**` | CI |

### Numéros de migration réservés

Ne jamais choisir un numéro soi-même : prendre celui que le ticket indique.

| N° | Ticket |
|---|---|
| 0021 | T-101 — RLS CMS bureau |
| 0022 | T-201 — trigger colonnes staff `adherents` |
| 0023 | T-202 — garde à l'INSERT des `dossiers` |
| 0024 | T-207 — limites du bucket `dossiers` |
| 0025 | T-305 — remises configurables par saison |
| 0026 | T-209 — purge RGPD |
| 0027 | T-407 — colonne `adherents.qualification` |
| 0028 | T-505 — hardening : REVOKE EXECUTE fonctions + email `profiles` contraint |
| 0029 | T-502 — contraintes contenu vitrine (CHECK `couleur_hex`, préfixes Storage `galerie`) |
| 0030 | T-510 — limites MIME/taille buckets `news`/`galerie` (+ rappel `dossiers`) |
| 0031 | T-511 — table `notify_log` (rate-limit Edge Function `notify`) |

| 0032+ | à attribuer par l'intégrateur |

---

## 3 bis. Protocole git en parallèle (plusieurs agents, un seul dépôt local)

Le but : plusieurs IA travaillent en même temps **sans jamais se bloquer ni écraser le travail d'une autre**.

1. **Un worktree par agent et par ticket.** On ne fait jamais `git checkout` / `git switch` dans le dossier principal du dépôt : c'est celui de l'humain et de l'intégrateur. Chaque agent crée son propre dossier de travail :
   ```bash
   git worktree add ../csbkarate-wt/t-xxx-slug -b t-xxx-slug <base>
   cd ../csbkarate-wt/t-xxx-slug
   ```
   `<base>` vaut `docs/plan-reprise` tant que cette branche n'est pas mergée, puis `main`.
2. **Réserver un ticket = créer sa branche.** Avant de commencer, `git branch --list 't-xxx*'` doit être vide. Si la branche existe, le ticket est pris : demander à l'intégrateur.
3. **Chacun ne touche que sa branche et son worktree.** Les gestes suivants sont interdits :
   - `merge` / `rebase` d'une autre branche, ou de `main` vers une branche partagée ;
   - `push --force` ;
   - `reset --hard`, `clean -fd` ou `stash` hors de son worktree ;
   - modifier `.git/config` ;
   - supprimer une branche ou un worktree qui ne nous appartient pas.
4. **Pas de `git push` par les agents.** Tant que le dépôt est public et que les failles C1/C2 ne sont pas corrigées en prod, la documentation (qui décrit ces failles) et les correctifs restent **locaux**. C'est l'intégrateur qui pousse, au bon moment.
5. **Verrou git** : si une commande échoue sur `index.lock` ou `*.lock`, attendre quelques secondes et réessayer. Ne supprimer le fichier de verrou que si aucun processus git ne tourne.
6. **Fin de ticket** : committer le rapport `docs/reprise/pr/T-xxx.md` (gabarit §4) **sur sa branche**, puis donner à l'intégrateur le nom de la branche et le hash du dernier commit. Ne pas supprimer le worktree : l'intégrateur s'en charge après le merge.
7. **Besoin d'un fichier hors périmètre** : s'arrêter et le signaler, au lieu de le modifier.

## 4. Définition de « terminé » (toute PR)

- [ ] Le périmètre est respecté : seuls les fichiers listés dans le ticket ont changé, sinon c'est justifié dans la PR.
- [ ] Les contraintes CLAUDE.md sont respectées : Vanilla JS, pas de npm, pas de build local, charte graphique, commentaires en français, `defer`, classes Tailwind **littérales** (jamais concaténées).
- [ ] Zéro erreur console sur les pages touchées, vérifié en mobile (DevTools responsive) et en desktop.
- [ ] Tout contenu dynamique injecté par `innerHTML` passe par `esc()`.
- [ ] Toute migration SQL est **idempotente** (`if not exists`, `drop policy if exists`…), commentée en tête (pourquoi / quoi / comment la tester), et accompagnée d'une **requête de vérification**.
- [ ] Le ticket touche la sécurité ? La PR contient le **scénario d'attaque testé** et son résultat attendu (refus RLS…).
- [ ] La description de PR suit ce gabarit :

```markdown
## Ticket
T-xxx — titre

## Ce qui change
- …

## Comment vérifier
1. …

## Actions humaines requises après merge
- (ex. exécuter supabase/migrations/0021_….sql en DEV puis PROD) / aucune

## Constats hors périmètre
- …
```

Les IA qui n'ont pas `gh` peuvent pousser la branche et déposer ce texte dans `docs/reprise/pr/T-xxx.md`. L'intégrateur ouvre alors la PR.

---

## 5. Base de données : règles de sécurité

1. **La RLS est la seule barrière.** Une page cachée ou un bouton masqué n'est pas une protection : tout ce que le navigateur peut faire, un attaquant peut le faire avec la clé `anon` publique.
2. **Les 3 profils à considérer** pour chaque table et chaque bucket :
   - `anon` (visiteur) ;
   - `authenticated` sans rôle particulier (n'importe qui peut créer un compte dès que les inscriptions sont ouvertes) ;
   - `bureau` / `enseignant`.

   Toute policy `to authenticated using (true)` est **suspecte par défaut**.
3. **La RLS ne filtre pas par colonne.** Si un rôle peut faire un UPDATE sur une ligne, il peut modifier **toutes** ses colonnes. Les colonnes réservées au staff sont protégées par un trigger (cf. T-201).
4. **Ne jamais faire confiance à un montant ou un statut calculé côté client.** Soit c'est le bureau qui l'écrit, soit le serveur le recalcule ou le vérifie (trigger / RPC).
5. **Exécution des migrations :** d'abord **DEV**, puis la suite RLS (T-206), puis **PROD**, et enfin une ligne dans `supabase/MIGRATIONS_LOG.md` (date, environnement, qui). C'est l'humain qui exécute en PROD.
6. **Scripts destructifs** (`rebuild_database.sql`, `seed_*`, `setup_*`) : **DEV uniquement**, protégés par le garde-fou d'environnement (T-107). Ils ne contiennent **jamais** de mot de passe réel.

## 6. Secrets

- Aucun secret dans le dépôt : mot de passe, clé `service_role`, clé Resend, `client_secret` HelloAsso. Les clés `anon` / `publishable` Supabase sont publiques par nature : ce ne sont pas des secrets.
- Les secrets serveur vivent dans les **secrets des Edge Functions Supabase** ou les **variables d'environnement Vercel**.
- Un secret commité par erreur est **compromis pour de bon** (historique git) : on le change, on ne se contente pas de le supprimer.
- La détection de secrets de GitHub (push protection) est activée (T-003).

## 7. Ergonomie : règles d'interface

- **Vitrine :** mobile-first, images compressées (WebP, ≤ 300 Ko pour les visuels), textes alternatifs, contrastes de la charte, aucune fonction réservée aux membres.
- **Gestion :**
  - pas de `alert` / `confirm` / `prompt` dans le code nouveau : utiliser les toasts et modales (T-303) ;
  - chaque action asynchrone a un état de chargement (bouton désactivé + libellé) et un message d'erreur **en français, compréhensible par un bénévole** ;
  - aucune erreur avalée en silence (`catch` vide) : au minimum un toast ;
  - les actions destructrices demandent une confirmation qui nomme l'objet (« Supprimer le règlement de 70 € de la famille X ? ») ;
  - les états vides sont explicites (« Aucun dossier pour cette saison »).
- **Accessibilité :** `label` sur chaque champ, focus visible, Échap ferme les modales, `aria-expanded` sur les menus.

## 8. Vérification avant merge (intégrateur)

1. Relire le diff ligne par ligne, en particulier SQL et RLS.
2. Pour tout ticket marqué « sécurité » : rejouer le scénario d'attaque de la PR sur DEV.
3. Tester la **preview Vercel** de la branche (chemin CSS purgé), pas seulement le local (chemin CDN).
4. Merger, mettre à jour l'index des tickets et `CLAUDE.md` si une règle ou un état a changé.
5. Lister à l'humain les actions post-merge (migrations PROD…).

## 9. Briefing d'un exécutant

À envoyer à une IA qui prend un ticket :

> Lis `AGENTS.md`, puis `CLAUDE.md`, puis `docs/reprise/WORKFLOW.md`, puis le ticket `docs/reprise/tickets/T-xxx-….md`. Crée la branche indiquée, réalise **uniquement** le ticket, vérifie chaque critère d'acceptation, puis ouvre la PR avec le gabarit de WORKFLOW.md §4. Si une information manque ou qu'une décision est nécessaire, arrête-toi et pose la question au lieu de supposer.
