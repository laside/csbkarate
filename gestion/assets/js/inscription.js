// =============================================================
// INSCRIPTION EN LIGNE — inscription.js
// =============================================================
// Parcours multi-étapes (famille → adhérents → autorisations → récap) qui,
// à la validation, crée le compte référent (Supabase Auth) puis insère la
// famille, les adhérents (+ photos dans le bucket privé) et le dossier en
// statut « attente paiement ». Paiement « au club » (pas de paiement en ligne).
//
// PATTERN : le module gestion N'utilise PAS store.js (CRUD relationnel avec
// auth, différent du CMS). Il parle directement à window.sb sous la session
// du référent ; la RLS (migration 0005) restreint chaque écriture à sa famille.
//
// ⚠️ Les paiements ne sont PAS créés ici : seul le bureau encaisse (RLS).
// =============================================================

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // --- Constantes métier ---
    // Saison active : renseignée par initInscription() (aucune valeur en dur).
    // `null` = aucune saison active -> inscriptions fermées.
    let activeSaisonLabel = null;
    let anneeRentree = null;             // âge évalué au 1er sept. de cette année
    let typesCours = [];                 // [{ value, label }] : cours de la saison active
    const AGE_MIN_SELF = 13;             // self-défense : ≥ 13 ans au 1er sept.
    const AGE_MAJORITE = 18;             // < 18 → autorisation parentale requise
    const MAX_ADHERENTS = 5;

    // --- Échappement HTML (mêmes raisons que news.js / grades.js) ---
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    // --- Raccourcis DOM ---
    const $ = (sel, root = document) => root.querySelector(sel);
    const form = $('#form-inscription');
    const container = $('#adherents-container');
    const template = $('#adherent-template');
    const btnAdd = $('#btn-add-adherent');
    const btnPrev = $('#btn-prev');
    const btnNext = $('#btn-next');
    const btnSubmit = $('#btn-submit');
    const navButtons = $('#nav-buttons');
    const statusBox = $('#submit-status');

    // --- État ---
    let currentStep = 1;
    let config = CSBTarifs.DEFAULT_CONFIG; // remplacé par les données saison si dispo
    let existingSession = false;           // true si l'utilisateur est déjà connecté
    let existingFamilleId = null;          // famille_id si déjà existant → on saute l'étape 1

    // =========================================================
    // Chargement de la config tarifaire depuis la SAISON ACTIVE
    // (tables `saisons` + `cours`, migration 0016, via CSBSaisons). Les tarifs
    // saisis par le bureau dans l'onglet « Saisons & Cours » pilotent le calcul,
    // et le libellé de la saison active tague le dossier créé.
    // =========================================================
    async function initInscription() {
        // 1) Config tarifaire
        try {
            const res = await CSBSaisons.loadActive();
            if (res && res.saison) {
                activeSaisonLabel = res.saison.label || null;
                anneeRentree = CSBSaisons.anneeRentree(res.saison);
                const dyn = CSBTarifs.configFromCours(res.cours, res.saison.tarif_licence);
                if (dyn) config = Object.assign({}, config, dyn);
                typesCours = CSBSaisons.typesCours(res.cours);
            }
        } catch (_) { /* garde DEFAULT_CONFIG */ }

        // Sans saison exploitable (aucune active, ni année déductible, ou aucun
        // cours typé), on ferme les inscriptions au lieu de calculer sur une année
        // arbitraire. Rien d'autre n'est initialisé : le formulaire est masqué.
        if (!activeSaisonLabel || anneeRentree === null || !typesCours.length) {
            activeSaisonLabel = null;
            anneeRentree = null;
            fermerInscriptions();
            return;
        }

        // 2) Détection session existante → skip étape 1
        try {
            const { data: { session } } = await sb.auth.getSession();
            if (session) {
                const { data: { user } } = await sb.auth.getUser();
                if (user) {
                    const { data: fam } = await sb.from('familles')
                        .select('id, nom_referent, email, telephone_urgence, adresse, code_postal, ville')
                        .eq('referent_user_id', user.id).maybeSingle();
                    if (fam) {
                        existingSession = true;
                        existingFamilleId = fam.id;
                        // Pré-remplir l'étape 1 (cache) et la masquer
                        const step1 = form.querySelector('[data-step="1"]');
                        if (step1) step1.classList.add('hidden');
                        // Bannière info
                        const banner = document.createElement('div');
                        banner.className = 'bg-green-50 border border-green-300 rounded-2xl p-4 mb-6 text-sm text-green-800';
                        banner.innerHTML = `<strong>Connecté en tant que ${esc(user.email)}</strong> — vous ajoutez des adhérents à votre dossier famille existant (<em>${esc(fam.nom_referent || '—')}</em>). <button type="button" id="btn-switch-account" class="text-csb-corail font-bold hover:underline ml-2">Changer de compte</button>`;
                        form.insertBefore(banner, form.firstChild);
                        $('#btn-switch-account').addEventListener('click', async () => {
                            await sb.auth.signOut();
                            location.reload();
                        });
                        // Sauter à l'étape 2
                        currentStep = 2;
                        addAdherent();
                    }
                }
            }
        } catch (_) { /* utilisateur non connecté, parcours normal */ }

        recompute();
        showStep(currentStep); // 2 si famille existante, 1 sinon
        // Corriger le stepper visuel si on a sauté l'étape 1
        if (currentStep > 1) {
            document.querySelectorAll('[data-step-indicator]').forEach((li) => {
                const s = Number(li.dataset.stepIndicator);
                if (s === 1) li.classList.add('is-done');
            });
        }
    }

    // Affiche « Inscriptions fermées » à la place du formulaire (aucune saison active).
    function fermerInscriptions() {
        form.classList.add('hidden');
        if (document.getElementById('inscriptions-fermees')) return;
        const box = document.createElement('div');
        box.id = 'inscriptions-fermees';
        box.className = 'lg:col-span-2 bg-white border border-csb-tatami rounded-2xl p-6 text-center';
        box.innerHTML = '<h2 class="font-condensed text-2xl uppercase tracking-wider text-csb-encre mb-2">Inscriptions fermées</h2>'
            + '<p class="text-sm text-gray-600">Les inscriptions en ligne ne sont pas ouvertes pour le moment. Contactez le club pour plus d\'informations.</p>';
        form.parentNode.insertBefore(box, form);
    }

    initInscription();

    // =========================================================
    // Cartes adhérents
    // =========================================================
    function countCards() { return container.querySelectorAll('.adherent-card').length; }

    function addAdherent() {
        if (countCards() >= MAX_ADHERENTS) return;
        const card = template.content.firstElementChild.cloneNode(true);

        // Options de cours = cours de la saison active (rien n'est écrit en dur).
        const coursSel = $('[data-field="coursType"]', card);
        coursSel.innerHTML = '<option value="">—</option>'
            + typesCours.map(o => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('');

        // Retirer cette carte
        $('[data-role="remove"]', card).addEventListener('click', () => {
            card.remove();
            refreshCards();
            recompute();
        });

        // Pass'Sport : afficher le champ « code » quand coché
        const passChk = $('[data-field="passSport"]', card);
        const passCode = $('[data-role="passsport-code"]', card);
        passChk.addEventListener('change', () => {
            passCode.classList.toggle('hidden', !passChk.checked);
            recompute();
        });

        // Recalcul + indices d'âge à chaque saisie pertinente
        card.addEventListener('input', recompute);
        card.addEventListener('change', recompute);
        $('[data-field="dateNaissance"]', card).addEventListener('change', () => updateHint(card));
        $('[data-field="coursType"]', card).addEventListener('change', () => updateHint(card));

        container.appendChild(card);
        refreshCards();
        recompute();
    }

    // Renumérote, gère l'affichage des boutons « Retirer » et de « Ajouter ».
    function refreshCards() {
        const cards = container.querySelectorAll('.adherent-card');
        cards.forEach((card, i) => {
            $('[data-role="num"]', card).textContent = i + 1;
            // On ne peut pas retirer s'il ne reste qu'un seul adhérent.
            $('[data-role="remove"]', card).classList.toggle('hidden', cards.length === 1);
        });
        const full = cards.length >= MAX_ADHERENTS;
        btnAdd.disabled = full;
        btnAdd.classList.toggle('opacity-40', full);
        btnAdd.classList.toggle('cursor-not-allowed', full);
    }

    // Âge atteint au 1er septembre de l'année de rentrée.
    function ageAuPremierSeptembre(dateStr) {
        if (!dateStr) return null;
        const d = new Date(dateStr);
        if (isNaN(d)) return null;
        if (anneeRentree === null) return null;
        const ref = new Date(anneeRentree, 8, 1); // mois 8 = septembre
        let age = ref.getFullYear() - d.getFullYear();
        const m = ref.getMonth() - d.getMonth();
        if (m < 0 || (m === 0 && ref.getDate() < d.getDate())) age--;
        return age;
    }

    // Message d'aide sous une carte (éligibilité self-défense, minorité).
    function updateHint(card) {
        const hint = $('[data-role="hint"]', card);
        const age = ageAuPremierSeptembre($('[data-field="dateNaissance"]', card).value);
        const cours = $('[data-field="coursType"]', card).value;
        const msgs = [];
        let isError = false;

        if (age !== null && cours === 'Self-Defense' && age < AGE_MIN_SELF) {
            msgs.push(`La self-défense est réservée aux ${AGE_MIN_SELF} ans et plus (au 1er septembre).`);
            isError = true;
        }
        if (age !== null && age < AGE_MAJORITE) {
            msgs.push('Mineur : une autorisation parentale sera demandée à l\'étape 3.');
        }

        if (!msgs.length) { hint.classList.add('hidden'); return; }
        hint.className = 'mt-3 text-sm rounded-lg px-3 py-2 ' +
            (isError ? 'bg-red-50 text-csb-corail' : 'bg-blue-50 text-csb-dojo');
        hint.textContent = msgs.join(' ');
    }

    // Lit une carte adhérent → objet complet.
    function readCard(card) {
        const v = (f) => { const el = $(`[data-field="${f}"]`, card); return el ? el.value.trim() : ''; };
        const checked = (f) => { const el = $(`[data-field="${f}"]`, card); return !!(el && el.checked); };
        const fileEl = $('[data-field="photo"]', card);
        return {
            prenom: v('prenom'),
            nom: v('nom'),
            dateNaissance: v('dateNaissance'),
            genre: v('genre'),
            coursType: v('coursType'),
            grade: v('grade') || 'Ceinture Blanche',
            numeroPasseport: v('numeroPasseport'),
            // Case retirée du formulaire : la réduction « membre du bureau »
            // est gérée au back-office (membres.html), jamais à l'inscription.
            membreBureau: false,
            droitImage: checked('droitImage'),
            passSport: checked('passSport'),
            passSportCode: v('passSportCode'),
            photoFile: fileEl && fileEl.files ? fileEl.files[0] : null
        };
    }

    function readAllAdherents() {
        return Array.from(container.querySelectorAll('.adherent-card')).map(readCard);
    }

    // =========================================================
    // Tarif (récap live)
    // =========================================================
    function recompute() {
        const detail = CSBTarifs.computeTarif(readAllAdherents(), config);
        $('#recap-aside').innerHTML = buildRecap(detail, {
            muted: 'text-white/60', divider: 'border-white/15', discount: 'text-emerald-300'
        });
        const full = $('#recap-full');
        if (full) full.innerHTML = '<div class="rounded-xl border border-csb-tatami p-5">' +
            buildRecap(detail, { muted: 'text-gray-500', divider: 'border-csb-tatami', discount: 'text-green-600' }) +
            '</div>';
    }

    function buildRecap(detail, p) {
        const f = CSBTarifs.formatEuros;
        if (!detail.lignes.length) {
            return `<p class="${p.muted}">Ajoutez un adhérent pour voir le tarif.</p>`;
        }
        let html = '<ul class="space-y-2">';
        detail.lignes.forEach((l) => {
            html += `<li class="flex flex-col mb-2">
                        <div class="flex justify-between gap-3">
                            <span>${esc(l.nom)} <span class="${p.muted}">· ${esc(l.label)}</span></span>
                            <span class="whitespace-nowrap">${f(l.montant)}</span>
                        </div>
                        <div class="flex justify-between pl-4 mt-0.5 text-xs ${p.muted}">
                            <span>↳ Cours</span>
                            <span>${f(l.partCours)}</span>
                        </div>
                        <div class="flex justify-between pl-4 text-xs ${p.muted}">
                            <span>↳ Licence & assurance FFK</span>
                            <span>${f(l.partLicence)}</span>
                        </div>
                     </li>`;
        });
        html += '</ul>';
        html += `<div class="flex justify-between mt-3 pt-3 border-t ${p.divider}">
                    <span class="${p.muted}">Sous-total</span><span>${f(detail.sousTotal)}</span>
                 </div>`;
        if (detail.remiseFamille > 0) {
            html += `<div class="flex justify-between mt-1 ${p.discount}">
                        <span>Remise famille (${detail.nbInscrits} inscrits)</span>
                        <span>− ${f(detail.remiseFamille)}</span>
                     </div>`;
        }
        if (detail.remisePassSport > 0) {
            html += `<div class="flex justify-between mt-1 ${p.discount}">
                        <span>Pass'Sport (× ${detail.nbPassSport})</span>
                        <span>− ${f(detail.remisePassSport)}</span>
                     </div>`;
        }
        html += `<div class="flex justify-between items-center mt-3 pt-3 border-t ${p.divider} text-lg font-bold">
                    <span>Total</span><span>${f(detail.total)}</span>
                 </div>`;
        return html;
    }

    // =========================================================
    // Navigation entre étapes
    // =========================================================
    function showStep(n) {
        currentStep = n;
        form.querySelectorAll('[data-step]').forEach((sec) => {
            sec.classList.toggle('hidden', Number(sec.dataset.step) !== n);
        });
        // Pastilles d'étape
        document.querySelectorAll('[data-step-indicator]').forEach((li) => {
            const s = Number(li.dataset.stepIndicator);
            li.classList.toggle('is-active', s === n);
            li.classList.toggle('is-done', s < n);
        });
        // Boutons
        btnPrev.classList.toggle('invisible', n === 1 || (existingSession && n === 2));
        btnNext.classList.toggle('hidden', n === 4);

        if (n === 3) renderParental();
        if (n === 4) recompute();

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Autorisations parentales : une case par adhérent mineur.
    function renderParental() {
        const wrap = $('#parental-container');
        const adherents = readAllAdherents();
        const mineurs = adherents.filter((a) => {
            const age = ageAuPremierSeptembre(a.dateNaissance);
            return age !== null && age < AGE_MAJORITE;
        });
        if (!mineurs.length) { wrap.innerHTML = ''; return; }
        let html = '<div class="bg-blue-50 rounded-xl p-4 space-y-3">' +
            '<p class="font-condensed uppercase tracking-wider text-csb-dojo text-sm">Autorisations parentales</p>';
        mineurs.forEach((a, i) => {
            const nom = `${a.prenom} ${a.nom}`.trim() || `Adhérent mineur ${i + 1}`;
            html += `<label class="consent">
                        <input type="checkbox" class="chk parental-chk" required>
                        <span>J'autorise mon enfant mineur <strong>${esc(nom)}</strong> à pratiquer
                              au sein du CSB Karaté et atteste être titulaire de l'autorité parentale.</span>
                     </label>`;
        });
        html += '</div>';
        wrap.innerHTML = html;
    }

    // =========================================================
    // Validation par étape
    // =========================================================
    function setStatus(type, msg) {
        statusBox.classList.remove('hidden', 'bg-red-50', 'text-csb-corail', 'bg-blue-50', 'text-csb-dojo');
        if (type === 'error') statusBox.classList.add('bg-red-50', 'text-csb-corail');
        else statusBox.classList.add('bg-blue-50', 'text-csb-dojo');
        statusBox.textContent = msg;
    }

    function validateStep(n) {
        if (n === 1) {
            if (existingSession) return null; // déjà connecté → skip
            const get = (f) => $(`[data-field="${f}"]`).value.trim();
            if (!get('nomReferent')) return 'Indiquez le nom du référent.';
            const email = get('email');
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Email invalide.';
            if (get('password').length < 10) return 'Le mot de passe doit faire au moins 10 caractères.';
            if (get('password') !== get('password2')) return 'Les deux mots de passe ne correspondent pas.';
            if (!get('telephone')) return 'Indiquez un téléphone d\'urgence.';
            return null;
        }
        if (n === 2) {
            const cards = container.querySelectorAll('.adherent-card');
            if (!cards.length) return 'Ajoutez au moins un adhérent.';
            for (let i = 0; i < cards.length; i++) {
                const a = readCard(cards[i]);
                const label = a.prenom || `l'adhérent ${i + 1}`;
                if (!a.prenom || !a.nom) return `Nom et prénom requis pour ${label}.`;
                if (!a.dateNaissance) return `Date de naissance requise pour ${label}.`;
                if (!a.genre) return `Genre requis pour ${label}.`;
                if (!a.coursType) return `Type de cours requis pour ${label}.`;
                const age = ageAuPremierSeptembre(a.dateNaissance);
                if (a.coursType === 'Self-Defense' && age !== null && age < AGE_MIN_SELF) {
                    return `${label} : la self-défense est réservée aux ${AGE_MIN_SELF} ans et plus.`;
                }
            }
            // Tarif connu pour chaque cours choisi (jamais de 0 € silencieux).
            const tarifErr = CSBTarifs.computeTarif(readAllAdherents(), config).erreurs;
            if (tarifErr.length) return tarifErr[0].message;
            return null;
        }
        if (n === 3) {
            if (!$('#consent-reglement').checked) return 'Acceptez le règlement intérieur.';
            if (!$('#consent-medical').checked) return 'Confirmez l\'engagement de certificat médical.';
            if (!$('#consent-urgence').checked) return 'Confirmez l\'autorisation d\'intervention d\'urgence.';
            const parentaux = document.querySelectorAll('.parental-chk');
            for (const chk of parentaux) {
                if (!chk.checked) return 'Cochez toutes les autorisations parentales.';
            }
            return null;
        }
        return null;
    }

    btnNext.addEventListener('click', () => {
        const err = validateStep(currentStep);
        if (err) { alert(err); return; }
        showStep(Math.min(currentStep + 1, 4));
    });
    btnPrev.addEventListener('click', () => showStep(Math.max(currentStep - 1, 1)));
    btnAdd.addEventListener('click', addAdherent);

    // =========================================================
    // Soumission finale
    // =========================================================
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!activeSaisonLabel || anneeRentree === null) {
            alert('Les inscriptions sont fermées : aucune saison n\'est active.');
            return;
        }
        // Re-valider les étapes 1→3 ; sauter à la première en erreur.
        for (let n = 1; n <= 3; n++) {
            const err = validateStep(n);
            if (err) { showStep(n); alert(err); return; }
        }

        // Pré-validation des photos (type/taille) AVANT toute création de compte :
        // évite un compte Auth orphelin si un fichier est refusé.
        const preAdherents = readAllAdherents();
        for (let i = 0; i < preAdherents.length; i++) {
            const pf = preAdherents[i].photoFile;
            if (!pf) continue;
            try { CSBFiles.validate(pf); }
            catch (e) { showStep(2); alert(`Photo de « ${preAdherents[i].prenom || ('adhérent ' + (i + 1))} » : ${e.message}`); return; }
        }

        btnSubmit.disabled = true;
        const labelInitial = btnSubmit.textContent;
        btnSubmit.textContent = 'Enregistrement…';
        setStatus('info', 'Création de votre compte et de votre dossier…');

        try {
            // Si l'utilisateur est déjà connecté avec une famille, on saute
            // la création du compte Auth et de la famille. On insère juste
            // les adhérents et on met à jour / crée le dossier.
            let uid, familleId, familleEmail;

            if (existingSession && existingFamilleId) {
                const { data: { user } } = await sb.auth.getUser();
                if (!user) throw new Error('Session expirée, reconnectez-vous.');
                uid = user.id;
                familleId = existingFamilleId;
                // Récupérer l'email de la famille existante
                const { data: famData } = await sb.from('familles')
                    .select('email').eq('id', familleId).maybeSingle();
                familleEmail = (famData && famData.email) ? famData.email : (user.email || '');
            } else {
                const famille = {
                    nomReferent: $('[data-field="nomReferent"]').value.trim(),
                    email: $('[data-field="email"]').value.trim(),
                    password: $('[data-field="password"]').value,
                    telephone: $('[data-field="telephone"]').value.trim(),
                    adresse: $('[data-field="adresse"]').value.trim(),
                    codePostal: $('[data-field="codePostal"]').value.trim(),
                    ville: $('[data-field="ville"]').value.trim()
                };
                const { data: signup, error: authErr } = await sb.auth.signUp({
                    email: famille.email,
                    password: famille.password,
                    options: { data: { nom_referent: famille.nomReferent } }
                });
                if (authErr) throw new Error(traduireAuthErreur(authErr.message));
                if (!signup.session) {
                    throw new Error('Compte créé : confirmez votre email puis revenez finaliser l\'inscription.');
                }
                uid = signup.user.id;
                familleEmail = famille.email;

                const { data: famRow, error: famErr } = await sb.from('familles')
                    .upsert({
                        referent_user_id: uid,
                        nom_referent: famille.nomReferent,
                        email: famille.email,
                        telephone_urgence: famille.telephone,
                        adresse: famille.adresse,
                        code_postal: famille.codePostal,
                        ville: famille.ville
                    }, { onConflict: 'referent_user_id' })
                    .select('id').single();
                if (famErr) throw famErr;
                familleId = famRow.id;
            }

            const adherents = readAllAdherents();
            const detail = CSBTarifs.computeTarif(adherents, config);
            if (detail.erreurs.length) throw new Error(detail.erreurs[0].message);
            const rows = [];
            const photoFailures = []; // prénoms dont la photo n'a pas pu être envoyée
            for (let i = 0; i < adherents.length; i++) {
                const a = adherents[i];
                let photoPath = '';
                if (a.photoFile) {
                    try {
                        const prepared = await CSBFiles.prepare(a.photoFile); // validation + compression
                        const ext = CSBFiles.extOf(prepared);
                        const path = `${uid}/${Date.now()}-${i}.${ext}`;
                        const { error: upErr } = await sb.storage.from('dossiers')
                            .upload(path, prepared, { upsert: false, contentType: prepared.type || undefined });
                        if (upErr) { console.warn('Photo non envoyée :', upErr.message); photoFailures.push(a.prenom); }
                        else photoPath = path;
                    } catch (e) { console.warn('Photo ignorée :', e.message); photoFailures.push(a.prenom); }
                }
                rows.push({
                    famille_id: familleId,
                    nom: a.nom,
                    prenom: a.prenom,
                    date_naissance: a.dateNaissance || null,
                    genre: a.genre || null,
                    email: familleEmail,
                    cours_type: a.coursType || null,
                    membre_bureau: a.membreBureau,
                    passeport_sportif: !!a.numeroPasseport,
                    numero_passeport: a.numeroPasseport,
                    pass_sport: a.passSport,
                    pass_sport_code: a.passSportCode,
                    droit_image: a.droitImage,
                    photo_path: photoPath,
                    grade_actuel: a.grade,
                    statut_dossier: 'Incomplet', // statut combiné dérivé ensuite par le bureau (pièces × règlement)
                    statut_validation: 'en_attente', // le bureau accepte/refuse explicitement
                    is_new: true // badge « Nouveau » côté Espace Bureau (effacé à la 1re ouverture)
                });
            }
            const { error: adhErr } = await sb.from('adherents').insert(rows);
            if (adhErr) throw adhErr;

            // 4) Dossier (le « panier ») en attente de paiement. Pas de `paiements` ici.
            const splitWish = Number($('#paiement-split').value) || 1;
            const { error: dosErr } = await sb.from('dossiers').insert({
                famille_id: familleId,
                saison: activeSaisonLabel,
                montant_total: detail.total,
                detail_calcul: { ...detail, souhaitReglement: splitWish, modePaiement: 'au_club' },
                mode_paiement: 'au_club',
                statut: 'Incomplet'
            });
            if (dosErr) throw dosErr;

            // 4bis) Notifie le bureau du nouveau dossier famille (email, non bloquant).
            try { await sb.functions.invoke('notify', { body: { type: 'new_member', famille_id: familleId } }); }
            catch (notifErr) { console.warn('[notify] non envoyé :', notifErr && notifErr.message); }

            // 5) Succès.
            form.querySelectorAll('[data-step]').forEach((s) => s.classList.add('hidden'));
            navButtons.classList.add('hidden');
            $('#stepper').classList.add('opacity-40');
            // Avertit des photos perdues (textContent = pas d'injection HTML).
            const warnBox = $('#success-warnings');
            if (warnBox && photoFailures.length) {
                warnBox.replaceChildren(...photoFailures.map((prenom) => {
                    const p = document.createElement('p');
                    p.textContent = "La photo de " + prenom + " n'a pas pu être envoyée : ajoutez-la depuis votre Espace Famille.";
                    return p;
                }));
                warnBox.classList.remove('hidden');
            }
            $('#success-panel').classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });

        } catch (err) {
            console.error(err);
            setStatus('error', (err && err.message) ? err.message
                : 'Une erreur est survenue. Si un compte a été créé, contactez le club avant de resoumettre.');
            btnSubmit.disabled = false;
            btnSubmit.textContent = labelInitial;
        }
    });

    // Messages d'erreur Auth plus clairs en français.
    function traduireAuthErreur(msg) {
        if (/already registered|already been registered|exists/i.test(msg)) {
            return 'Création du compte impossible. Si cet email est déjà inscrit, utilisez « Mot de passe oublié » depuis votre espace.';
        }
        if (/password/i.test(msg)) return 'Mot de passe trop faible (10 caractères minimum).';
        return msg;
    }

    // --- Initialisation (addAdherent est appelé dans initInscription) ---
});
