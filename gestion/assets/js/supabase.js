// =============================================================
// CLIENT SUPABASE — supabase.js  (module ES, chargé en <script type="module">)
// =============================================================
// Crée le client Supabase partagé et l'expose en global (window.sb) pour
// les scripts classiques store.js / admin.js (on n'a pas de bundler).
//
// POURQUOI ÇA MARCHE SANS BUILD : les modules ES et les scripts `defer`
// s'exécutent TOUS avant l'événement DOMContentLoaded. Or toute la logique
// des pages tourne dans un handler `DOMContentLoaded` → window.sb est
// garanti prêt au moment où store.js / admin.js l'utilisent (au clic,
// au chargement des données…), jamais avant.
//
// SÉLECTION DEV/PROD (T-107) : le projet Supabase utilisé dépend du nom
// d'hôte — PROD si l'hôte est dans PROD_HOSTS (domaines renseignés en T-104),
// DEV partout ailleurs (localhost, 127.0.0.1, previews *.vercel.app…).
// Règle de sécurité de transition : tant que les valeurs « dev » sont des
// placeholders (elles commencent par « __ » — le projet DEV n'existe pas
// encore, cf. T-106), l'environnement « dev » se connecte à la base PROD,
// pour ne pas casser le développement local.
//   window.CSB_ENV = 'prod' | 'dev' → l'environnement de l'hôte ;
//   window.CSB_DB  = 'prod' | 'dev' → la base RÉELLEMENT utilisée
//                                     (diffère de CSB_ENV pendant la transition).
// Hors prod, un badge fixe « DEV » (ou « DEV → base PROD » en corail) est
// affiché en bas à gauche (inséré au DOMContentLoaded, voir en bas de fichier).
//
// SÉCURITÉ : l'URL et la clé `anon` / `publishable` sont PUBLIQUES par
// conception. La protection vient de la RLS définie côté base
// (cf. supabase/migrations/). Lecture ouverte à tous, écriture réservée
// au compte admin connecté via Supabase Auth.
// ⚠️ Ne JAMAIS coller ici la clé `service_role` / `secret`.
// =============================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// --- Configuration des deux projets Supabase (valeurs publiques) ---
// prod : projet actuel (valeurs historiques du site ; la clé `publishable`
//        est publique par nature). dev : placeholders à remplacer par l'URL
//        et la clé `publishable` du futur projet DEV (T-106-E) — tant qu'ils
//        commencent par « __ », la règle de transition ci-dessous retombe
//        sur la prod.
const ENVS = {
    prod: {
        url: 'https://xeagkreeuhppcrqtppfd.supabase.co',
        key: 'sb_publishable_XdUwPKwx_RwEJXReduSuwA_o4vTYIM6'
    },
    dev: {
        url: 'https://jmvkfaiowhirkwijzpph.supabase.co',
        key: 'sb_publishable_H6XHLQqscDYIRp8vVsh22A_Dy2Ef3eX'
    }
};

// --- Hôtes de production (domaines renseignés en T-104) ---
// Tels que renvoyés par window.location.hostname : sans protocole, sans
// chemin, sans port. Les placeholders ne correspondent à aucun vrai hôte.
const PROD_HOSTS = [
    'csbkarate.com',
    'csbkarate.vercel.app',
    'gestion.csbkarate.com'
];

// --- Sélection de l'environnement selon le nom d'hôte ---
const host = window.location.hostname;
const CSB_ENV = PROD_HOSTS.includes(host) ? 'prod' : 'dev';

// --- Règle de sécurité de transition ---
// Projet DEV pas encore configuré (placeholders « __… ») → un environnement
// « dev » utilise les valeurs PROD, avec un avertissement en console.
let CSB_DB = CSB_ENV;
let envConfig = ENVS[CSB_ENV];
if (CSB_ENV === 'dev' && (ENVS.dev.url.startsWith('__') || ENVS.dev.key.startsWith('__'))) {
    CSB_DB = 'prod';
    envConfig = ENVS.prod;
    console.warn('[CSB] Base DEV non configurée : connexion à la PROD');
}

// Email du compte admin du CMS (boutons « Admin » : l'admin ne saisit que
// son mot de passe, l'email est constant). Utilisé aussi comme identifiant
// pré-rempli de l'Espace Bureau.
// ⚠️ PHASE DE RECETTE : pointé sur le compte de TEST partagé `admin@csbk.com`
// (mot de passe géré par supabase/setup_test_admin_account.sql), pour que le
// bureau teste sans utiliser de compte personnel. À repasser sur l'email
// définitif du club après la phase de test.
const ADMIN_EMAIL = 'admin@csbk.com';

// --- Client partagé ---
const client = createClient(envConfig.url, envConfig.key);

// Exposition globale pour les scripts classiques (store.js, admin.js).
window.sb = client;
window.CSB_ENV = CSB_ENV; // environnement demandé par l'hôte ('prod' | 'dev')
window.CSB_DB = CSB_DB;   // base réellement utilisée ('prod' | 'dev')
window.CSB_ADMIN_EMAIL = ADMIN_EMAIL;

// --- Badge « DEV » hors production ---
// Avertit testeurs et IA sur la base réellement utilisée. Classes Tailwind
// LITTÉRALES uniquement (charte : csb-dojo / csb-corail, texte blanc) pour
// que le scanner du build CI les génère dans tailwind.min.css.
// Inséré au DOMContentLoaded : les modules ES s'exécutent avant cet
// événement, l'ordre d'exécution reste donc compatible avec les scripts
// `defer` des pages (window.sb est posé avant, quoi qu'il arrive).
if (CSB_ENV === 'dev') {
    const injecterBadge = () => {
        const surProd = CSB_DB !== 'dev';
        const badge = document.createElement('div');
        badge.textContent = surProd ? 'DEV → base PROD' : 'DEV';
        badge.title = surProd
            ? 'Environnement dev : base DEV non configurée, connexion à la base PROD (T-107)'
            : 'Environnement dev : connexion à la base DEV (T-107)';
        if (surProd) {
            badge.className = 'fixed bottom-4 left-4 z-50 px-3 py-1 rounded-full text-xs font-condensed uppercase tracking-widest text-white shadow-lg bg-csb-corail';
        } else {
            badge.className = 'fixed bottom-4 left-4 z-50 px-3 py-1 rounded-full text-xs font-condensed uppercase tracking-widest text-white shadow-lg bg-csb-dojo';
        }
        document.body.appendChild(badge);
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injecterBadge);
    } else {
        injecterBadge();
    }
}
