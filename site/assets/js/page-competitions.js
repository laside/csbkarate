// Logique de la page competitions.html — extraite du <script> inline (CSP T-512 : plus aucun script inline).
// Chargé en <script defer> : s'exécute avant DOMContentLoaded, dans l'ordre du document.
document.addEventListener('DOMContentLoaded', () => {

    let compData = [];

    // DOM Elements
    const feed = document.getElementById('competitions-feed');

    // Échappe le HTML pour injecter du contenu utilisateur en toute sécurité.
    const esc = (str) => String(str ?? '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // Admin DOM (login/modales gérés par admin.js)
    const adminList = document.getElementById('admin-comp-list');

    // Form DOM
    const formTitle = document.getElementById('form-title');
    const inputId = document.getElementById('comp-id');
    const inputTitle = document.getElementById('comp-title');
    const inputDate = document.getElementById('comp-date');
    const inputLocation = document.getElementById('comp-location');
    const inputImage = document.getElementById('comp-image');
    const inputResults = document.getElementById('comp-results');
    const btnSave = document.getElementById('btn-save-comp');
    const btnCancelEdit = document.getElementById('btn-cancel-edit');
    const btnExport = document.getElementById('btn-export');

    const defaultData = [
        {
            "id": 1708500000000,
            "date": "21 Février 2025",
            "title": "Open d'Île de France Combat",
            "location": "Nogent-sur-Marne",
            "image": "",
            "results": "Junior Masculin (-61 kg) : Ryad Moukaddi (3ème - Qualifié aux Championnats de France)"
        },
        {
            "id": 1706800000000,
            "date": "02 Février 2025",
            "title": "Championnats d'Île de France Combat",
            "location": "Paris 14ème",
            "image": "",
            "results": "Benjamin Masculin (-55 kg) : Maxe Schording Bazin (3ème D2)"
        },
        {
            "id": 1705000000000,
            "date": "11 & 12 Janvier 2025",
            "title": "Championnats de l'Essonne Combat",
            "location": "Évry-Courcouronnes",
            "image": "",
            "results": "Junior Féminine (-66 kg) : Nejma Moukaddi (1ère)\nMinime Féminine (-40 kg) : Naomie Valluet (1ère)\nSénior Féminine (-66 kg) : Nejma Moukaddi (2ème)\nCadette (-60 kg) : Eva Bolhy (3ème)\nMinime Féminine (-45 kg) : Issra Amari (3ème)"
        },
        {
            "id": 1697800000000,
            "date": "20 Octobre 2024",
            "title": "Coupe de l'Essonne Combat",
            "location": "Saint-Michel-sur-Orge",
            "image": "",
            "results": "Benjamin Masculin (-55kg) : Maxe Schording Bazin (2ème)\nPupille Féminine (-40kg) : Emy Schording Bazin (3ème)\nPupille Féminine (-25kg) : Soraya Haouach (3ème)"
        },
        {
            "id": 1677300000000,
            "date": "25 Février 2024",
            "title": "Championnat Île de France Combat Minimes",
            "location": "Saint-Michel-sur-Orge",
            "image": "",
            "results": "Minime (-40 Kg) : Jack Bonneau (3ème div 1 - Qualifié Champ. France)\nMinime (-50 Kg) : Ryad Moukkadi (2ème div 1 - Qualifié Champ. France)"
        }
    ];

    try {
        Store.loadCollection('competitions')
            .then(data => {
                compData = data;
                renderPublicFeed();
            })
            .catch(error => {
                console.warn("Fichier JSON non trouvé (mode prévisualisation), utilisation des données par défaut.", error);
                compData = defaultData;
                renderPublicFeed();
            });
    } catch (error) {
        console.warn("Environnement sécurisé, utilisation des données par défaut.", error);
        compData = defaultData;
        renderPublicFeed();
    }

    // --- FONCTION DE TRI PAR DATE ---
    function getSortableDate(comp) {
        if (!comp.date) return comp.id || 0;
        const dateStr = comp.date.toLowerCase();
        // Dictionnaire pour convertir les mois français en index
        const months = { 'janvier': 0, 'février': 1, 'fevrier': 1, 'mars': 2, 'avril': 3, 'mai': 4, 'juin': 5, 'juillet': 6, 'août': 7, 'aout': 7, 'septembre': 8, 'octobre': 9, 'novembre': 10, 'décembre': 11, 'decembre': 11 };

        // Recherche de l'année
        const yearMatch = dateStr.match(/\d{4}/);
        const year = yearMatch ? parseInt(yearMatch[0]) : 0;

        // Recherche du mois
        let month = 0;
        let monthFound = false;
        for (let m in months) {
            if (dateStr.includes(m)) {
                month = months[m];
                monthFound = true;
                break;
            }
        }

        // Recherche du jour (premier nombre trouvé)
        const dayMatch = dateStr.match(/\d{1,2}/);
        const day = dayMatch ? parseInt(dayMatch[0]) : 1;

        // Si une date valide est trouvée, on retourne le timestamp pour le tri
        if (year && monthFound) {
            return new Date(year, month, day).getTime();
        }

        // Fallback sur l'ID de création si la date est atypique
        return comp.id || 0; 
    }

    // --- FONCTION D'AFFICHAGE PUBLIC (TIMELINE) ---
    function renderPublicFeed() {
        if (!feed) return;

        if (compData.length === 0) {
            feed.innerHTML = '<p class="text-gray-500 text-center">Aucune compétition enregistrée.</p>';
            return;
        }

        const sortedData = [...compData].sort((a, b) => getSortableDate(b) - getSortableDate(a));

        feed.innerHTML = sortedData.map((comp, index) => {
            const isEven = index % 2 === 0;
            const colorAccent = isEven ? 'text-csb-dojo border-csb-dojo' : 'text-csb-corail border-csb-corail';

            // Formater la zone de résultats (sauts de ligne vers liste HTML)
            const resultsArray = comp.results.split('\n').filter(r => r.trim() !== '');

            // Récupérer et nettoyer la liste des images
            const images = comp.image ? comp.image.split(',').map(i => i.trim()).filter(i => i !== '') : [];
            const hasImages = images.length > 0;

            if (hasImages) {
                // MISE EN PAGE : AVEC PHOTOS (CAROUSEL)
                const alignmentClass = isEven ? 'md:flex-row' : 'md:flex-row-reverse';
                const textAlignment = isEven ? 'md:text-right md:pr-12' : 'md:text-left md:pl-12';
                const carouselSpacing = isEven ? 'md:pl-12' : 'md:pr-12';

                const resultsHTML = resultsArray.map(res => `<li class="mb-2 flex items-start gap-2 ${isEven ? 'md:flex-row-reverse' : ''}"><span class="${colorAccent} font-bold opacity-50">▸</span> <span>${esc(res)}</span></li>`).join('');

                const carouselInner = images.map(img => `
                    <div class="w-full shrink-0 snap-center h-64 md:h-80 relative">
                        <img src="./assets/photos/${esc(img)}" alt="Podium ${esc(comp.title)}" loading="lazy" class="w-full h-full object-cover rounded-xl shadow-md bg-csb-tatami" data-img-fallback="hide">
                    </div>
                `).join('');

                const carouselControls = images.length > 1 ? `
                    <button data-carousel="carousel-${esc(comp.id)}" data-dir="-1" aria-label="Photo précédente" class="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 text-csb-encre w-8 h-8 flex items-center justify-center rounded-full shadow-lg hover:bg-white z-10 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity focus:outline-none">◀</button>
                    <button data-carousel="carousel-${esc(comp.id)}" data-dir="1" aria-label="Photo suivante" class="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 text-csb-encre w-8 h-8 flex items-center justify-center rounded-full shadow-lg hover:bg-white z-10 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity focus:outline-none">▶</button>
                ` : '';

                const carouselHTML = `
                    <div class="w-full md:w-1/2 relative mt-6 md:mt-0 ${carouselSpacing}">
                        <div class="relative rounded-xl overflow-hidden group shadow-lg border border-csb-tatami">
                            <div id="carousel-${esc(comp.id)}" class="flex overflow-x-auto snap-x snap-mandatory no-scrollbar w-full h-full scroll-smooth">
                                ${carouselInner}
                            </div>
                            ${carouselControls}
                        </div>
                    </div>
                `;

                return `
                    <div class="relative flex flex-col md:flex-row items-center w-full fade-in ml-8 md:ml-0 ${alignmentClass}">
                        <div class="absolute -left-[37px] md:left-1/2 w-4 h-4 rounded-full bg-white border-4 ${colorAccent} md:-translate-x-1/2 z-10 shadow-sm mt-6 md:mt-0"></div>

                        <div class="w-full md:w-1/2 ${textAlignment} relative">
                            <div class="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-csb-tatami hover:shadow-xl hover:border-csb-corail transition duration-300">
                                <div class="flex flex-col ${isEven ? 'md:items-end' : 'md:items-start'} mb-4">
                                    <span class="inline-block px-3 py-1 bg-csb-washi text-gray-500 rounded text-xs font-bold uppercase tracking-wider mb-2 font-condensed border border-csb-tatami">
                                        ${esc(comp.date)}
                                    </span>
                                    <h3 class="font-serif text-2xl md:text-3xl text-csb-encre leading-tight mb-1">${esc(comp.title)}</h3>
                                    <p class="text-sm text-gray-500 font-sans flex items-center gap-1 ${isEven ? 'md:flex-row-reverse' : ''}">
                                        <span class="flex items-center text-csb-corail"><svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/></svg></span> ${esc(comp.location)}
                                    </p>
                                </div>

                                <div class="bg-csb-washi rounded-xl p-5 border border-csb-tatami mt-4 text-left">
                                    <h4 class="font-condensed uppercase tracking-widest text-xs font-bold mb-3 ${colorAccent} ${isEven ? 'md:text-right' : ''}">Palmarès</h4>
                                    <ul class="text-sm font-sans text-gray-700 leading-relaxed ${isEven ? 'md:text-right' : ''}">
                                        ${resultsHTML}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        ${carouselHTML}
                    </div>
                `;
            } else {
                // MISE EN PAGE : SANS PHOTO (PLEINE LARGEUR)
                const resultsHTML = resultsArray.map(res => `<li class="mb-2 flex items-start gap-2 break-inside-avoid"><span class="${colorAccent} font-bold opacity-50">▸</span> <span>${esc(res)}</span></li>`).join('');

                return `
                    <div class="relative flex w-full fade-in ml-8 md:ml-0 justify-center">
                        <!-- Le point de la timeline décalé sur mobile, centré en haut sur desktop -->
                        <div class="absolute -left-[37px] md:left-1/2 md:-top-4 w-4 h-4 rounded-full bg-white border-4 ${colorAccent} md:-translate-x-1/2 z-10 shadow-sm mt-6 md:mt-0"></div>

                        <div class="w-full md:w-[85%] lg:w-3/4 md:mt-4 relative z-10">
                            <div class="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-csb-tatami hover:shadow-xl hover:border-csb-corail transition duration-300">
                                <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-csb-tatami pb-4">
                                    <div class="text-left">
                                        <span class="inline-block px-3 py-1 bg-csb-washi text-gray-500 rounded text-xs font-bold uppercase tracking-wider mb-2 font-condensed border border-csb-tatami">
                                            ${esc(comp.date)}
                                        </span>
                                        <h3 class="font-serif text-2xl md:text-3xl text-csb-encre leading-tight mb-1">${esc(comp.title)}</h3>
                                    </div>
                                    <p class="text-sm text-gray-500 font-sans flex items-center gap-1 bg-csb-washi px-3 py-2 rounded-lg border border-csb-tatami whitespace-nowrap">
                                        <span class="flex items-center text-csb-corail"><svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/></svg></span> ${esc(comp.location)}
                                    </p>
                                </div>

                                <div class="text-left">
                                    <h4 class="font-condensed uppercase tracking-widest text-xs font-bold mb-4 ${colorAccent}">Palmarès détaillé</h4>
                                    <ul class="text-sm font-sans text-gray-700 leading-relaxed md:columns-2 gap-12">
                                        ${resultsHTML}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
        }).join('');

        observeFadeIn();
    }

    // --- CAROUSEL : délégation d'évènements (remplace les onclick inline, CSP T-512) ---
    if (feed) feed.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-carousel]');
        if (!btn) return;
        const container = document.getElementById(btn.dataset.carousel);
        if (container) {
            container.scrollBy({ left: Number(btn.dataset.dir) * container.clientWidth, behavior: 'smooth' });
        }
    });

    // --- ANIMATION AU SCROLL ---
    function observeFadeIn() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
    }
    setTimeout(observeFadeIn, 100);

    // --- LOGIQUE ADMIN (connexion + dashboard, factorisée dans admin.js) ---
    Admin.init({
        onUnlock: renderAdminList,
        onCloseAdmin: renderPublicFeed
    });

    // --- RENDER LISTE ADMIN ---
    function renderAdminList() {
        // Tri décroissant pour la vue admin également (plus récent en haut)
        const sortedData = [...compData].sort((a, b) => getSortableDate(b) - getSortableDate(a));

        adminList.innerHTML = sortedData.map(comp => `
            <div class="bg-white p-4 rounded-xl border border-csb-tatami flex justify-between items-center gap-4 hover:border-csb-dojo transition">
                <div class="flex-grow">
                    <span class="text-xs text-csb-corail font-bold uppercase tracking-wider">${esc(comp.date)}</span>
                    <h4 class="font-bold text-csb-encre text-lg">${esc(comp.title)}</h4>
                    <p class="text-sm text-gray-500 line-clamp-1">${esc(comp.results.replace(/\n/g, ' | '))}</p>
                </div>
                <div class="flex flex-col sm:flex-row gap-2">
                    <button class="btn-edit px-3 py-1.5 bg-gray-100 text-gray-600 font-bold rounded hover:bg-csb-dojo hover:text-white transition text-xs" data-id="${comp.id}">Éditer</button>
                    <button class="btn-delete px-3 py-1.5 bg-red-50 text-csb-corail font-bold rounded hover:bg-csb-corail hover:text-white transition text-xs" data-id="${comp.id}">Supprimer</button>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => deleteComp(parseInt(e.target.dataset.id)));
        });
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => loadCompIntoForm(parseInt(e.target.dataset.id)));
        });
    }

    // --- CRUD ACTIONS ---
    function deleteComp(id) {
        if(confirm("Supprimer cette compétition du palmarès ?")) {
            compData = compData.filter(c => c.id !== id);
            renderAdminList();
        }
    }

    function loadCompIntoForm(id) {
        const comp = compData.find(c => c.id === id);
        if(!comp) return;

        formTitle.textContent = "Modifier le Résultat";
        formTitle.classList.replace('text-csb-corail', 'text-csb-dojo');

        inputId.value = comp.id;
        inputTitle.value = comp.title;
        inputDate.value = comp.date;
        inputLocation.value = comp.location;
        inputImage.value = comp.image || '';
        inputResults.value = comp.results;

        btnCancelEdit.classList.remove('hidden');
        document.getElementById('modal-admin').scrollTo({ top: 0, behavior: 'smooth' });
    }

    function resetForm() {
        formTitle.textContent = "Ajouter un Résultat";
        formTitle.classList.replace('text-csb-dojo', 'text-csb-corail');

        inputId.value = '';
        inputTitle.value = '';
        inputDate.value = '';
        inputLocation.value = '';
        inputImage.value = '';
        inputResults.value = '';

        btnCancelEdit.classList.add('hidden');
    }

    btnCancelEdit.addEventListener('click', resetForm);

    btnSave.addEventListener('click', () => {
        if(!inputTitle.value || !inputDate.value || !inputResults.value) {
            alert("Veuillez remplir le Titre, la Date et les Résultats.");
            return;
        }

        const compObj = {
            id: inputId.value ? parseInt(inputId.value) : Date.now(),
            date: inputDate.value,
            title: inputTitle.value,
            location: inputLocation.value,
            image: inputImage.value.trim(),
            results: inputResults.value.trim()
        };

        if(inputId.value) {
            const index = compData.findIndex(c => c.id === parseInt(inputId.value));
            if(index !== -1) compData[index] = compObj;
        } else {
            compData.unshift(compObj); // Ajout au début
        }

        resetForm();
        renderAdminList();
    });

    // --- EXPORT JSON ---
    btnExport.addEventListener('click', () => {
        // L'export passe désormais par la couche d'accès aux données (store.js).
        Store.saveCollection('competitions', compData);
    });
});
