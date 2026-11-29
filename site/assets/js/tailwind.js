// En production le CDN Tailwind n'est pas chargé : sans ce guard,
// « tailwind is not defined » plantait ce script (erreur console sur chaque page).
window.tailwind = window.tailwind || {};
tailwind.config = {
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                serif: ['"Cormorant Garamond"', 'serif'],
                condensed: ['"Barlow Condensed"', 'sans-serif'],
            },
            colors: {
                csb: {
                    washi: '#FAF9F6',
                    encre: '#0D1B2A',
                    dojo: '#1B263B',
                    corail: '#E63946',
                    tatami: '#E0E1DD'
                }
            }
        }
    }
}
