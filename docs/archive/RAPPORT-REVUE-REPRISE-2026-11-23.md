# CSB Karaté — Revue complète de reprise

**Date :** 23/11/2026 · **Base revue :** `main` @ `d8719f1` (01/07/2026)
**Périmètre :** les 20 migrations SQL, `rebuild_database.sql`, l'Edge Function `notify`, tout le JS du module Gestion (`inscription`, `adherent`, `membres`, `tarifs`, `saisons`, `pdf`, `files`), le socle (`main`, `supabase`, `store`, `admin`), le chargement des scripts sur les 13 pages et la CI.
**Limites :** je n'ai pas accès à la base Supabase ni à l'onglet GitHub Actions, et rien n'a été testé dans un navigateur. Tout ce qui suit vient de la lecture du code.

---

## Verdict

L'architecture est saine et le code est propre (échappement HTML partout, montants en centimes, logique métier isolée). Plusieurs verrous sont bien conçus : encaissements réservés au bureau, numérotation des factures en base, bucket privé par utilisateur, vérification des droits dans `notify`.

En revanche, **4 problèmes de sécurité** sont à corriger avant toute ouverture au public, et **la CI CSS est en panne depuis le 24/06**, ce qui veut dire que la prod affiche des écrans à moitié stylés.

| # | Gravité | Sujet |
|---|---|---|
| C1 | 🔴 Critique | Mot de passe du compte bureau publié sur GitHub (dépôt public) |
| C2 | 🔴 Critique | N'importe quel compte peut réécrire ou supprimer le contenu public du site |
| C3 | 🔴 Élevée | Une famille peut s'auto-valider (validation bureau, pièces, tarif bureau) |
| C4 | 🔴 Élevée | Attestation (et facture) affichent un montant fourni par la famille |
| F1 | 🟠 Élevée | CI CSS invalide → `tailwind.min.css` figé au 24/06 |
| F2–F10 | 🟠/🟡 | Bugs fonctionnels (saison codée en dur, remise famille, prix à 0 €…) |

---

## 🔴 Sécurité

### C1 — Mot de passe bureau en clair dans un dépôt public

- Le dépôt `github.com/laside/csbkarate` est **public** (vérifié : l'API GitHub répond sans authentification).
- Le mot de passe de `admin@csbk.com` est écrit en clair dans [supabase/setup_test_admin_account.sql](supabase/setup_test_admin_account.sql) et [supabase/rebuild_database.sql](supabase/rebuild_database.sql) (section 3), depuis le commit `041098e`.
- Ce compte a le rôle `bureau`, et c'est **l'email de connexion du site** (`ADMIN_EMAIL` dans [supabase.js](assets/js/supabase.js)).
- **Conséquence :** quiconque lit le dépôt a un accès complet à l'Espace Bureau, donc aux données de mineurs (photos, santé, contacts d'urgence), aux paiements et aux factures.

**À faire tout de suite :**
1. Changer ce mot de passe dans Supabase (Authentication > Users).
2. Remplacer la valeur dans les 2 fichiers SQL par un placeholder (`'<MOT_DE_PASSE>'`).
3. Le considérer comme compromis pour de bon : il reste dans l'historique git public.
4. Consulter les logs Auth Supabase pour repérer des connexions inattendues.
5. À terme, passer le bureau sur des comptes nominatifs plutôt qu'un compte partagé.

Le mot de passe de `construction.html` est lui aussi public (3 occurrences), mais il ne s'agit que d'un verrou d'affichage : ce n'est pas grave.

### C2 — Le contenu public du site est modifiable par n'importe quel compte

Les policies d'écriture des tables `news`, `competitions`, `galerie`, `grades` et `saison` (migrations 0001→0005), ainsi que celles des buckets `news` et `galerie` (0011, 0012), sont de la forme `to authenticated with check (true)`.

C'était acceptable quand le seul compte existant était celui de l'admin. Ce n'est plus le cas : [inscription.html](inscription.html) laisse **n'importe qui** créer un compte (`signUp`, sans confirmation d'email). Il suffit ensuite d'un appel API pour vider les actualités, réécrire le palmarès ou supprimer les photos de la galerie.

**Correctif :** remplacer `true` par `public.is_bureau()` dans ces policies. Le compte admin du CMS a déjà le rôle `bureau`, donc rien ne change pour lui.

Effet de bord à corriger en même temps : `grades_select_auth` montre les grades masqués à **tout** compte connecté. Elle aussi doit passer à `is_bureau()`.

### C3 — Une famille peut s'auto-valider

`adherents_insert_owner` et `adherents_update` (0006) autorisent la famille à écrire **toutes les colonnes** de ses adhérents. La RLS ne filtre pas colonne par colonne, et seule l'interface limite ce que la famille peut modifier.

En appelant l'API directement, une famille peut donc :
- passer `statut_validation` à `'accepte'`, alors que cette décision revient au bureau ;
- cocher elle-même toute la checklist `documents`, celle que le bureau valide ;
- passer `membre_bureau` à `true`, ce qui donne le tarif à 37 € au prochain calcul ;
- modifier `statut_dossier` ou `grade_actuel`.

**Correctif :** ajouter un trigger `BEFORE INSERT OR UPDATE` sur `adherents`. Si l'utilisateur n'est pas staff, le trigger impose les valeurs par défaut à l'insertion et conserve les anciennes valeurs (`OLD`) à la mise à jour, pour ces colonnes. Un brouillon est proposé plus bas (migration 0021).

### C4 — L'attestation affiche un montant fourni par la famille

- À l'inscription, c'est la famille qui fait l'INSERT du dossier, avec `montant_total` **et** `detail_calcul`. Cette limite était connue (0014), mais elle a une conséquence concrète.
- [pdf.js](assets/js/pdf.js) imprime `detail_calcul.total`, **pas** `montant_total` ni les sommes réellement encaissées.
- **Scénario :** la famille envoie `montant_total: 0` et `detail_calcul.total: 50000`. L'Espace Famille affiche aussitôt « Soldé », puisque 0 € encaissé ≥ 0 € dû, et propose une **attestation CE/CAF « a réglé la somme de 500 € »**, sans aucun paiement.
- La **facture** (document fiscal, émise par le bureau) prend son total dans `snapshot.detail.total`, lui-même copié de `detail_calcul`, et non dans `factures.montant`.

**Correctifs :**
- `pdf.js` :
  - la facture affiche `fac.montant` ;
  - l'attestation affiche la somme **encaissée**.
- `estSolde` ([adherent.js](assets/js/adherent.js)) exige `montant_total > 0`, comme le fait déjà `refreshStatuts` côté bureau.
- Un trigger sur l'INSERT de `dossiers` par un non-bureau impose `statut = 'Incomplet'` et vérifie que `montant_total` correspond à `detail_calcul->>'total'` et qu'il est strictement positif.

La vraie solution, à terme, est de calculer le montant côté serveur (Phase 3 HelloAsso ou une RPC).

---

## 🟠 Bugs fonctionnels

### F1 — CI CSS en panne depuis le 24/06 (impact visible en prod)

[.github/workflows/build-css.yml](.github/workflows/build-css.yml) déclare `branches` **et** `branches-ignore` sur le même événement `push`. GitHub refuse cette combinaison, donc le workflow ne s'exécute plus.

- **Preuve :** le dernier commit du bot date du 24/06 (`e51cd51`). Il est arrivé juste avant l'ajout de `branches-ignore` (`cfb66b2`). Depuis, 5 PR ont été mergées.
- **Mesure :** sur les classes ajoutées depuis, **au moins 22 sont absentes** de `tailwind.min.css`. Exemples :
  - toasts : `bottom-6`, `z-[70]` ;
  - onglets de l'Espace Bureau : `border-transparent`, `-mb-px` ;
  - autres : `disabled:opacity-40`, `font-medium`, `justify-end`, `py-6`…

  Ce chiffre est un minimum : les classes écrites dans des template strings JS n'ont pas pu être comptées.
- **Pourquoi personne ne l'a vu :** en local, le CDN masque le problème.
- **Correctif :** supprimer le bloc `branches: - '**'` et garder `branches-ignore`. Au push suivant, vérifier dans l'onglet Actions que le bot recommite bien le CSS.

### F2 — Saison codée en dur (bloquant pour 2027-2028)

- `membres.js:902` : `SAISON = '2026-2027'` sert à étiqueter les dossiers créés par le bureau et pour la recherche de tarifs de secours. CLAUDE.md affirme que c'est dynamique : c'est faux côté bureau.
- `inscription.js:22` : `ANNEE_RENTREE = 2026` sert à calculer l'âge au 1er septembre, donc la règle self-défense ≥ 13 ans et la détection des mineurs.

Dès l'ouverture des inscriptions 2027-2028, les âges et les étiquettes de saison seront faux. **Correctif :** déduire les deux valeurs de la saison active (`label`, `date_debut`).

### F3 — La remise famille ne porte que sur un seul ajout

Quand une famille déjà connectée repasse par l'inscription, un **nouveau dossier** est créé avec seulement les nouveaux adhérents, donc sans remise sur l'ensemble du foyer. L'ajout depuis l'Espace Famille, lui, ne crée aucun dossier.

Résultat : le bureau doit corriger à la main. **C'est à vous de trancher :** un dossier par famille et par saison, recalculé à chaque ajout, ou bien un réajustement manuel assumé.

### F4 — Prix à 0 € si un cours manque dans la saison

Les types de cours proposés dans [inscription.html](inscription.html) sont écrits en dur (Baby, Enfant, Adulte, Self-Defense). Si la saison active n'a pas de cours pour l'un de ces types, [tarifs.js](assets/js/tarifs.js) se rabat sur l'ancien barème :
- **Baby** → cours à 0 € ;
- les autres → anciens prix 2022.

Aucune erreur ne s'affiche. **Correctif :** construire la liste à partir des cours de la saison active, ou bloquer le type de cours absent.

### F5 — Ce qu'une famille peut modifier après coup

Depuis l'Espace Famille, une famille peut changer le `cours_type` ou le `grade_actuel` après la création du dossier. Le montant n'est pas recalculé, et le grade devient déclaratif alors que la Phase 5 le confie à l'enseignant.

**Correctif :** verrouiller ces deux champs côté famille une fois le dossier créé (trigger C3 + interface).

### F6 — Uploads en `upsert: true` sans policy UPDATE (à vérifier)

Les 4 uploads vers le bucket `dossiers` utilisent `upsert: true`. Or la doc Supabase indique qu'un upsert demande aussi les droits UPDATE et SELECT, et il n'existe pas de policy UPDATE sur ce bucket.

Si les uploads échouent par moments, c'est probablement la cause. Les chemins sont de toute façon uniques (horodatage), donc **passer à `upsert: false` règle la question sans risque**.

### F7 — Le profil famille ne se synchronise pas

`saveProfil` ([adherent.js](assets/js/adherent.js)) met à jour `profiles`, mais aucune policy n'autorise un adhérent à modifier son propre profil. La requête touche 0 ligne, sans message d'erreur.

**Attention :** ne pas ajouter une policy UPDATE large, car elle permettrait à un adhérent de s'auto-promouvoir. Mieux vaut supprimer cette synchronisation ou passer par une RPC.

### F8 — Remises non configurables

Pass'Sport (50 €) et remises famille sont des constantes de `DEFAULT_CONFIG`. La table `saisons` n'a pas de colonne pour elles, alors que CLAUDE.md les dit configurables. Or le montant du Pass'Sport change chaque année.

### F9 — Promotion d'un admin par email

La promotion se fait avec `ilike('email', …)`. Dans un `ilike`, le `_` est un joker, et il est fréquent dans les emails. Utiliser `eq` sur l'email mis en minuscules.

### F10 — Fermer l'admin CMS déconnecte tout

Fermer le mode admin CMS appelle `signOut()`, ce qui coupe aussi une session bureau ou famille ouverte dans le même navigateur. C'est mineur, mais déroutant pendant les tests.

---

## 🟡 Dette et documentation

- **[CLAUDE.md](CLAUDE.md) n'est plus à jour sur plusieurs points :**
  - il dit que la branche saisons/cours n'est pas mergée, alors qu'elle l'est (PR #34) ;
  - il donne `attente_paiement` comme statut initial, alors que c'est `Incomplet` ;
  - il présente le modèle RLS « écriture = authenticated » comme valide.
- Le commentaire de [supabase.js](assets/js/supabase.js) (« écriture réservée au compte admin ») est faux tant que C2 n'est pas corrigé.
- [README.md](README.md) est faux (« SPA », « CDN », « Boutique »).
- L'en-tête de `rebuild_database.sql` annonce les migrations 0001→0019, alors que le script contient bien la 0020.
- Environ 30 branches déjà mergées peuvent être supprimées.
- **Points ouverts déjà connus :**
  - compléter `CLUB` dans `pdf.js` et les `[À REMPLIR]` des mentions légales ;
  - déployer `notify` ;
  - configurer les limites du bucket `dossiers` (taille, types de fichiers) ;
  - mettre en place la purge RGPD ;
  - photos HEIC refusées ;
  - photo trop lourde perdue sans message ;
  - pas de rollback si l'inscription échoue en cours de route.

---

## Ce qui est solide (à ne pas casser)

- Les **encaissements** (`paiements`) et la **mise à jour des dossiers** sont réservés au bureau par la RLS (0006, 0014).
- `emettre_facture` : réservée au bureau, idempotente, avec un numéro atomique et une copie figée du dossier.
- Bucket `dossiers` : dossier par `uid` et accès bureau, bien cloisonnés.
- `notify` : JWT vérifié, droits vérifiés selon le type d'email, HTML échappé, clé Resend gardée côté serveur.
- Échappement `esc()` systématique dans les rendus `innerHTML` (aucune injection trouvée).
- Moteur de tarif pur, en centimes, partagé entre l'inscription et le bureau.
- Ordre de chargement des scripts cohérent sur toutes les pages (`supabase.js` en module avant les scripts `defer` qui l'utilisent).

---

## Plan de reprise proposé

1. **Aujourd'hui (C1) :** changer le mot de passe de `admin@csbk.com` et retirer les mots de passe des fichiers SQL.
2. **Réveiller Supabase** et contrôler l'état réel des migrations avec la requête ci-dessous.
3. **Migration `0021_securite_reprise.sql`** (C2, C3, C4 côté base), à tester sur une base de DEV d'abord.
4. **Branche `fix/reprise`** : CI (F1), `pdf.js` et `estSolde` (C4), saison dynamique (F2), `upsert: false` (F6), mise à jour de CLAUDE.md et du README.
5. **Recette complète** sur une preview Vercel : inscription → validation bureau → paiement → attestation et facture. Vérifier aussi qu'un compte famille **ne peut plus** écrire dans `news`.
6. Ensuite seulement : décision sur F3, puis la Phase 5 (grades par l'enseignant).

### Vérifier les migrations exécutées (SQL Editor)

```sql
select
  to_regclass('public.factures')  is not null                                         as m0013_factures,
  exists (select 1 from information_schema.columns
          where table_name='tarifs'    and column_name='tarif_licence')                as m0015_licence,
  to_regclass('public.saisons')   is not null                                         as m0016_saisons,
  exists (select 1 from information_schema.columns
          where table_name='profiles'  and column_name='prenom')                       as m0017_profil,
  exists (select 1 from information_schema.columns
          where table_name='familles'  and column_name='email')                        as m0018_email,
  to_regprocedure('public.ensure_profile()') is not null                              as m0019_rpc,
  exists (select 1 from information_schema.columns
          where table_name='adherents' and column_name='statut_validation')            as m0020_famille,
  (select count(*) from public.saisons where active)                                  as saisons_actives;
```

Toutes les colonnes doivent valoir `true`, et `saisons_actives` doit valoir `1`.

### Brouillon de la migration 0021 (à relire et tester avant exécution)

```sql
-- C2 : contenu public modifiable par le bureau uniquement (même schéma pour
-- competitions, galerie, grades, saison et les buckets news/galerie).
drop policy if exists "news_insert_auth" on public.news;
create policy "news_insert_auth" on public.news for insert to authenticated with check (public.is_bureau());
drop policy if exists "news_update_auth" on public.news;
create policy "news_update_auth" on public.news for update to authenticated using (public.is_bureau()) with check (public.is_bureau());
drop policy if exists "news_delete_auth" on public.news;
create policy "news_delete_auth" on public.news for delete to authenticated using (public.is_bureau());
-- … idem competitions / galerie / grades / saison ;
-- storage.objects : bucket_id = 'news' and public.is_bureau() (idem 'galerie') ;
-- grades_select_auth : using (public.is_bureau()).

-- C3 : colonnes réservées au staff sur `adherents`.
create or replace function public.protect_adherent_staff_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
    if public.is_staff() then return new; end if;
    if tg_op = 'INSERT' then
        new.statut_validation := 'en_attente';
        new.validation_note   := '';
        new.documents         := '{}'::jsonb;
        new.statut_dossier    := 'Incomplet';
        new.membre_bureau     := false;
    else
        new.statut_validation := old.statut_validation;
        new.validation_note   := old.validation_note;
        new.documents         := old.documents;
        new.statut_dossier    := old.statut_dossier;
        new.membre_bureau     := old.membre_bureau;
        new.grade_actuel      := old.grade_actuel;   -- grade = enseignant (Phase 5)
        new.is_new            := old.is_new or new.is_new;
    end if;
    return new;
end; $$;
drop trigger if exists trg_protect_adherent on public.adherents;
create trigger trg_protect_adherent before insert or update on public.adherents
    for each row execute function public.protect_adherent_staff_columns();

-- C4 : dossier créé par une famille = cohérent et en statut initial.
create or replace function public.guard_dossier_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
    if public.is_bureau() then return new; end if;
    new.statut := 'Incomplet';
    if new.montant_total <= 0
       or new.montant_total is distinct from (new.detail_calcul->>'total')::int then
        raise exception 'Montant de dossier incohérent.' using errcode = '22023';
    end if;
    return new;
end; $$;
drop trigger if exists trg_guard_dossier on public.dossiers;
create trigger trg_guard_dossier before insert on public.dossiers
    for each row execute function public.guard_dossier_insert();
```

> Le trigger C3 suppose que la famille n'a plus le droit de modifier le grade (cf. F5). Retirer la ligne `grade_actuel` si vous voulez garder ce comportement.
>
> Le trigger C4 ne vérifie que la **cohérence** entre `montant_total` et `detail_calcul`, pas l'**exactitude** du calcul : le bureau reste le contrôle humain jusqu'à la Phase 3.
