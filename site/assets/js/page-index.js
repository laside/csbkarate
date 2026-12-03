// Logique de la page index.html — extraite du <script> inline (CSP T-512 : plus aucun script inline).
// Chargé en <script defer> : s'exécute avant DOMContentLoaded, dans l'ordre du document.
document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('carousel-container');
    const btnNext = document.getElementById('btn-next');
    const btnPrev = document.getElementById('btn-prev');

    // Échappe le HTML pour injecter du contenu utilisateur en toute sécurité.
    const esc = (str) => String(str ?? '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    Store.loadCollection('news')
        .then(data => {
            // On charge un peu plus de news pour que le défilement soit utile (ex: 6)
            const latestNews = data.slice(0, 6);
            container.innerHTML = ''; // Nettoyage de sécurité

            latestNews.forEach(news => {
                const card = document.createElement('div');
                // Largeurs calibrées pour l'alignement du scroll-snap
                card.className = "w-[85vw] md:w-[300px] flex-shrink-0 snap-center bento-card flex flex-col justify-between";

                let imageHTML = '';
                if (news.image && news.image.trim() !== '') {
                    const imgUrl = news.image.startsWith('http') ? esc(news.image) : `./assets/photos/${esc(news.image)}`;
                    imageHTML = `
                        <div class="media-frame h-36 w-full mb-4 flex-shrink-0">
                            <img src="${imgUrl}" alt="${esc(news.title)}" loading="lazy" class="w-full h-full object-cover" data-img-fallback="hide">
                        </div>
                    `;
                }

                card.innerHTML = `
                    <div>
                        ${imageHTML}
                        <div class="flex justify-between items-start mb-4">
                            <span class="font-sans text-xs font-semibold text-csb-encre/50">${esc(news.date)}</span>
                            <span class="px-2.5 py-1 bg-csb-washi text-csb-dojo text-[10px] font-bold uppercase tracking-wider rounded-full font-sans">${esc(news.category)}</span>
                        </div>
                        <h3 class="font-condensed text-2xl uppercase tracking-wider text-csb-encre mb-3">${esc(news.title)}</h3>
                        <p class="text-sm text-csb-encre/60 font-sans leading-relaxed line-clamp-3">${esc(news.excerpt)}</p>
                    </div>
                    <div class="pt-4">
                        <a href="./news.html" class="link-arrow !text-xs">
                            Lire l'article
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                        </a>
                    </div>
                `;
                container.appendChild(card);
            });
        })
        .catch(error => {
            console.error("Erreur lors du chargement des news :", error);
            container.innerHTML = `<p class="text-csb-corail px-6">Impossible de charger les actualités pour le moment.</p>`;
        });

    if(btnNext && btnPrev) {
        btnNext.addEventListener('click', () => {
            // Récupérer la largeur de la première carte existante + l'espacement (gap-6 = 24px)
            const firstCard = container.querySelector('.bento-card');
            if (firstCard) {
                const cardWidth = firstCard.offsetWidth + 24;
                container.scrollBy({ left: cardWidth, behavior: 'smooth' });
            }
        });
        btnPrev.addEventListener('click', () => {
            const firstCard = container.querySelector('.bento-card');
            if (firstCard) {
                const cardWidth = firstCard.offsetWidth + 24;
                container.scrollBy({ left: -cardWidth, behavior: 'smooth' });
            }
        });
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('main > section > div').forEach(block => {
        if (!block.closest('#accueil')) observer.observe(block);
    });

    // Cartes disciplines : retournement au clic (et au clavier pour l'accessibilité).
    document.querySelectorAll('.flip-card').forEach(card => {
        const toggle = () => {
            const flipped = card.classList.toggle('is-flipped');
            card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
        };
        card.addEventListener('click', toggle);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
        });
    });
});
