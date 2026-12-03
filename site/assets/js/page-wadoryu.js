// Logique de la page wadoryu.html — extraite du <script> inline (CSP T-512 : plus aucun script inline).
// Chargé en <script defer> : s'exécute avant DOMContentLoaded, dans l'ordre du document.
document.addEventListener("DOMContentLoaded", () => {

    // --- Couleurs de la charte (pour Chart.js) ---
    const C = { corail: "#E63946", encre: "#0D1B2A", tatami: "#E0E1DD" };

    /* ---------- 1. Encyclopédie des katas (grille filtrable) ---------- */
    const katas = [
        { name: "Pinan Nidan",   cat: "pinan",    origin: "Initiation", desc: "Parades de base et déplacements linéaires." },
        { name: "Pinan Shodan",  cat: "pinan",    origin: "Initiation", desc: "Pivots de hanche et changements de garde." },
        { name: "Pinan Sandan",  cat: "pinan",    origin: "Okinawa",    desc: "Dégagements sur saisies arrière." },
        { name: "Pinan Yondan",  cat: "pinan",    origin: "Okinawa",    desc: "Frappes de coude (empi) et coups latéraux." },
        { name: "Pinan Godan",   cat: "pinan",    origin: "Okinawa",    desc: "Synthèse avec saut et feintes complexes." },
        { name: "Kushanku",      cat: "advanced", origin: "Chine/Okinawa", desc: "Le plus long : synthèse des cinq Pinan." },
        { name: "Naihanchi",     cat: "advanced", origin: "Okinawa",    desc: "Combat rapproché latéral (cavalier de fer)." },
        { name: "Seishan",       cat: "advanced", origin: "Okinawa",    desc: "Postures et rythme lent puis explosif." },
        { name: "Chinto",        cat: "advanced", origin: "Okinawa",    desc: "Équilibre sur une jambe (la grue)." },
        { name: "Wanshu",        cat: "advanced", origin: "Okinawa",    desc: "Esquives de buste et projections (l'hirondelle)." },
        { name: "Bassai",        cat: "advanced", origin: "Okinawa",    desc: "Puissance de rotation pour briser la garde." },
        { name: "Jion",          cat: "advanced", origin: "Temple Jion", desc: "Mouvements amples et rectilignes puissants." },
        { name: "Jitte",         cat: "advanced", origin: "Okinawa",    desc: "Défenses contre bâton (« dix mains »)." },
        { name: "Niseishi",      cat: "advanced", origin: "Okinawa",    desc: "Travail du rythme et des 24 pas." },
        { name: "Rohai",         cat: "advanced", origin: "Okinawa",    desc: "Esquives aériennes et vision du héron." }
    ];

    const grid = document.getElementById("kataGrid");
    const kataBtns = document.querySelectorAll(".kata-btn");

    const renderKatas = (filter = "all") => {
        const list = filter === "all" ? katas : katas.filter(k => k.cat === filter);
        grid.innerHTML = list.map(k => `
            <div class="bento-card bg-white p-5">
                <p class="font-condensed uppercase tracking-widest text-[10px] text-csb-corail mb-1">${k.origin}</p>
                <h4 class="font-condensed uppercase tracking-wider text-csb-encre mb-2">${k.name}</h4>
                <p class="text-xs text-gray-500 leading-snug">${k.desc}</p>
            </div>`).join("");
    };

    const setKataActive = (btn) => {
        kataBtns.forEach(b => b.classList.remove("bg-white", "shadow-sm", "text-csb-corail"));
        btn.classList.add("bg-white", "shadow-sm", "text-csb-corail");
    };

    kataBtns.forEach(btn => btn.addEventListener("click", () => {
        renderKatas(btn.dataset.filter);
        setKataActive(btn);
    }));
    renderKatas();
    setKataActive(document.querySelector('.kata-btn[data-filter="all"]'));

    /* ---------- 2. Sanmi Ittai (biomécanique) ---------- */
    const biomech = {
        "ten-i":   { title: "Ten-I · Le déplacement", desc: "Quitter la ligne de force adverse par un déplacement minimal du corps. La sécurité naît de l'évitement." },
        "ten-tai": { title: "Ten-Tai · L'orientation", desc: "La torsion du tronc présente un profil étroit : on réduit la cible tout en chargeant l'énergie du contre." },
        "ten-gi":  { title: "Ten-Gi · La technique", desc: "Parade et riposte appliquées en un seul instant. Le coup adverse ne traverse plus que le vide." }
    };
    const bioTitle = document.getElementById("bioTitle");
    const bioDesc  = document.getElementById("bioDesc");
    document.querySelectorAll(".bio-btn").forEach(btn => btn.addEventListener("click", () => {
        const data = biomech[btn.dataset.bio];
        bioTitle.textContent = data.title;
        bioDesc.textContent  = data.desc;
        document.querySelectorAll(".bio-btn").forEach(b => b.classList.remove("border-csb-corail", "bg-csb-corail/5"));
        btn.classList.add("border-csb-corail", "bg-csb-corail/5");
    }));

    /* ---------- 3. Onglets de combat ---------- */
    const combatData = {
        kihon: { title: "Les 10 Kihon Kumite", metric: "10", sub: "Enchaînements fondamentaux",
                 desc: "La quintessence technique d'Hironori Ōtsuka. Ces leçons de géométrie enseignent l'esquive millimétrée : le défenseur absorbe l'attaque sans blocage rigide.",
                 points: ["Maîtrise du millimètre", "Gestion de l'angle mort", "Atemi décisif instantané"] },
        tanto: { title: "Tantō Dori — Défense au couteau", metric: "7", sub: "Clés traditionnelles",
                 desc: "Défenses contre attaques au couteau héritées du Ju-Jitsu. Désarmé, le pratiquant neutralise l'agresseur par des clés articulaires et des projections.",
                 points: ["Ude Garami (enroulement du bras)", "Kote Nage (projection par le poignet)", "Eri Nage (projection par le col)"] },
        idori: { title: "Idori — Combat à genoux", metric: "7", sub: "Formes assises (Seiza)",
                 desc: "Héritage pur des samouraïs pratiquant en seiza. Sans la mobilité des jambes, on projette grâce à la colonne vertébrale et aux hanches.",
                 points: ["Gestion du centre de gravité", "Contrôles articulaires", "Ashi Dori (fauchage de jambe)"] }
    };
    const combatTabs = document.querySelectorAll(".combat-tab");
    const setCombat = (key, btn) => {
        const d = combatData[key];
        document.getElementById("combatTitle").textContent  = d.title;
        document.getElementById("combatDesc").textContent   = d.desc;
        document.getElementById("combatMetric").textContent = d.metric;
        document.getElementById("combatSub").textContent    = d.sub;
        document.getElementById("combatList").innerHTML = d.points
            .map(p => `<li class="flex items-center gap-2"><span class="text-csb-corail">▸</span> ${p}</li>`).join("");
        combatTabs.forEach(t => t.classList.remove("text-white", "border-b-2", "border-csb-corail"));
        combatTabs.forEach(t => t.classList.add("text-gray-500"));
        btn.classList.add("text-white", "border-b-2", "border-csb-corail");
        btn.classList.remove("text-gray-500");
    };
    combatTabs.forEach(btn => btn.addEventListener("click", () => setCombat(btn.dataset.tab, btn)));
    setCombat("kihon", document.querySelector('.combat-tab[data-tab="kihon"]'));

    /* ---------- 4. Radar comparatif (Chart.js) ---------- */
    const canvas = document.getElementById("bioRadar");
    if (canvas && window.Chart) {
        Chart.defaults.font.family = "'Barlow Condensed', sans-serif";
        new Chart(canvas.getContext("2d"), {
            type: "radar",
            data: {
                labels: ["Vitesse", "Souplesse", "Économie", "Force directe", "Esquive"],
                datasets: [
                    { label: "Wadō-Ryū", data: [95, 90, 100, 40, 95],
                      backgroundColor: "rgba(230, 57, 70, 0.2)", borderColor: C.corail, pointBackgroundColor: C.corail },
                    { label: "Okinawa (standard)", data: [70, 60, 60, 95, 50],
                      backgroundColor: "rgba(13, 27, 42, 0.1)", borderColor: C.encre, pointBackgroundColor: C.encre }
                ]
            },
            options: {
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom", labels: { font: { size: 13 }, padding: 16 } } },
                scales: { r: { suggestedMin: 0, suggestedMax: 100, angleLines: { color: C.tatami },
                               grid: { color: C.tatami }, ticks: { display: false },
                               pointLabels: { font: { size: 12 }, color: C.encre } } }
            }
        });
    }
});
