# T-115 — Liste de contrôle de mise en ligne et bascule du domaine

| Champ | Valeur |
|---|---|
| Statut | À faire |
| Lot | 1 — vitrine (clôture) |
| Type | 👤 humain (avec l'intégrateur) |
| Taille | S |
| Dépend de | tout le lot 0 et le lot 1 |
| Branche | — |
| Migration réservée | — |

## Liste de contrôle (tout doit être coché)
- [ ] T-001 et T-002 faits : mot de passe changé, aucun secret dans le dépôt.
- [ ] Migration 0021 exécutée en **PROD** et notée dans `MIGRATIONS_LOG.md`. Un compte non-bureau ne peut pas écrire dans `news` (test rejoué).
- [ ] Inscriptions Supabase fermées en PROD. Compte partagé supprimé. Données `@seed.test` absentes.
- [ ] Le CSS de prod est régénéré par la CI (dernier commit du bot postérieur au dernier merge).
- [ ] Aucun lien vers la gestion sur la vitrine. Pas de verrou « en construction ».
- [ ] Mentions légales complètes. Coordonnées de contact justes.
- [ ] Lighthouse et console conformes (T-113), testés depuis un vrai téléphone en 4G.
- [ ] `robots.txt`, `sitemap.xml` et aperçu de partage OK.
- [ ] Workflow keep-alive actif.
- [ ] Le bureau sait éditer les actualités, la galerie, etc. avec son compte nominatif (démonstration faite).

## Bascule
1. Rattacher le domaine public au projet Vercel « vitrine » (DNS).
2. Vérifier le HTTPS, les 8 pages et le partage d'un lien.
3. Déclarer la Vitrine V1 en ligne et taguer le commit : `git tag vitrine-v1.0`.
