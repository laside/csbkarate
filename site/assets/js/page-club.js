// Logique de la page club.html — extraite du <script> inline (CSP T-512 : plus aucun script inline).
// Chargé en <script defer> : s'exécute avant DOMContentLoaded, dans l'ordre du document.
document.addEventListener("DOMContentLoaded", () => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                // Optionnel: arrêter l'observation une fois animé
                observer.unobserve(entry.target); 
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in').forEach(el => {
        // S'assurer que l'élément est invisible avant l'animation si on veut un effet pop
        el.style.opacity = '0';
        observer.observe(el);
    });
});
