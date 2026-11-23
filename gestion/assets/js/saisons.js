// =============================================================
// SAISONS & COURS — saisons.js  (script classique, window.CSBSaisons)
// =============================================================
// Couche d'accès LECTURE aux saisons & cours (modèle relationnel, migration
// 0016), partagée par les pages publiques (accueil, club) et le module gestion
// (inscription, espace bureau). Évite de dupliquer la requête « saison active
// + ses cours » sur chaque page.
//
// RLS : lecture ouverte à anon (ce sont des horaires/prix publics) ; l'écriture
// (CRUD) reste réservée au bureau et vit dans membres.js. Ce module ne fait que
// lire — il n'écrit jamais.
//
// window.sb est garanti prêt dans tout handler DOMContentLoaded (module ESM +
// scripts defer s'exécutent avant), donc loadActive() y est appelable sans délai.
//
// Chargé en vanilla JS via <script defer> : expose un objet global `CSBSaisons`.
// =============================================================

(function (global) {
    'use strict';

    // Saison active + ses cours (triés par position). Renvoie :
    //   { saison: {...}, cours: [...] }  si une saison est active,
    //   null                              sinon (aucune active / erreur / hors-ligne).
    // Les appelants publics gardent alors leur fallback statique (HTML en dur).
    async function loadActive() {
        const sb = global.sb;
        if (!sb) return null;
        const { data: saison, error } = await sb
            .from('saisons').select('*').eq('active', true).maybeSingle();
        if (error || !saison) return null;
        const { data: cours } = await sb
            .from('cours').select('*').eq('saison_id', saison.id)
            .order('position', { ascending: true });
        return { saison, cours: cours || [] };
    }

    // Année de rentrée d'une saison (pure, sans accès réseau) : sert à évaluer
    // l'âge au 1er septembre. Priorité à `date_debut` (YYYY-MM-DD), sinon le
    // premier nombre à 4 chiffres du libellé (« 2027-2028 » -> 2027), sinon null.
    function anneeRentree(saison) {
        if (!saison) return null;
        const m1 = /^(\d{4})-\d{2}-\d{2}/.exec(String(saison.date_debut || ''));
        if (m1) return Number(m1[1]);
        const m2 = /\b(\d{4})\b/.exec(String(saison.label || ''));
        return m2 ? Number(m2[1]) : null;
    }

    // Options de type de cours d'une saison (pure) : une entrée par `cours_type`
    // (le 1er cours rencontré, trié par `position`), libellé = `libelle` du cours
    // (à défaut, le type). Les cours sans type sont ignorés. -> [{ value, label }]
    function typesCours(cours) {
        const rows = (cours || []).filter(c => c && c.cours_type)
            .slice().sort((a, b) => (a.position || 0) - (b.position || 0));
        const seen = {};
        const out = [];
        rows.forEach(c => {
            if (seen[c.cours_type]) return;
            seen[c.cours_type] = true;
            out.push({ value: c.cours_type, label: c.libelle || c.cours_type });
        });
        return out;
    }

    global.CSBSaisons = { loadActive, anneeRentree, typesCours };

})(window);
