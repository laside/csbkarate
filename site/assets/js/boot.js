// boot.js — script classique SYNCHRONE (sans defer), chargé dans le <head> de chaque page.
// Remplace les anciens blocs <script> inline (interdits par la CSP, T-512) :
//   1. Tailwind CDN (JIT) uniquement en local ; en ligne, le CSS purgé suffit.
//   2. Stubs Vercel Web Analytics / Speed Insights.
//   3. Repli des images en erreur (remplace les attributs onerror="…" inline).
// Doit rester avant tailwind.js : le CDN doit être chargé avant la config.
(function () {
    'use strict';

    // 1. Tailwind CDN en local (document.write d'un script externe : synchrone, bloquant)
    if (['localhost', '127.0.0.1'].includes(location.hostname)) {
        document.write('<script src="https://cdn.tailwindcss.com"><\/script>');
    }

    // 2. Files d'attente Vercel (les scripts /_vercel/... les vident au chargement)
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };

    // 3. Repli d'image : l'évènement « error » ne remonte pas → écoute en phase de capture.
    //    Usage : <img data-img-fallback="hide | hide-parent | figure | next">
    document.addEventListener('error', function (e) {
        const img = e.target;
        if (!img || img.tagName !== 'IMG') return;
        switch (img.dataset.imgFallback) {
            case 'hide':        // masque l'image
                img.style.display = 'none';
                break;
            case 'hide-parent': // masque le conteneur (tuile de galerie)
                if (img.parentElement) img.parentElement.classList.add('hidden');
                break;
            case 'figure': {    // affiche .img-fallback de la <figure>, retire l'image
                const fb = img.closest('figure') && img.closest('figure').querySelector('.img-fallback');
                if (fb) fb.classList.remove('hidden');
                img.remove();
                break;
            }
            case 'next':        // affiche l'élément suivant, retire l'image
                if (img.nextElementSibling) img.nextElementSibling.classList.remove('hidden');
                img.remove();
                break;
        }
    }, true);
})();
