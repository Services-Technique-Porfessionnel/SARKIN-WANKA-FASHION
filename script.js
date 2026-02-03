document.addEventListener('DOMContentLoaded', () => {
    // Liste des images avec noms et détails pour la galerie
    const galleryItems = [
        { src: '1.04.jpg', name: 'Robe d\'Apparat Or', detail: 'Finition artisanale haut de gamme' },
        { src: '1.08.jpg', name: 'Ensemble Traditionnel', detail: 'Tissu premium et broderies' },
        { src: '1.09.jpg', name: 'Costume Moderne', detail: 'Coupe ajustée élégante' },
        { src: '1.jpg', name: 'Modèle Prestige 1', detail: 'Idéal pour les grandes occasions' },
        { src: '2.jpg', name: 'Modèle Prestige 2', detail: 'Élégance et sobriété' },
        { src: '3.jpg', name: 'Création Unique', detail: 'Design exclusif Sarkin Wanka' },
        { src: 'c7.jpg', name: 'Tenue de Soirée', detail: 'Détails scintillants' },
        { src: 'c8.jpg', name: 'Robe de Gala', detail: 'Volume et prestige' },
        { src: 'f2.jpg', name: 'Ensemble Pastel', detail: 'Douceur et raffinement' },
        { src: 'f3.jpg', name: 'Tailleur Dame', detail: 'Style professionnel chic' },
        { src: 'f4.jpg', name: 'Robe Cocktail', detail: 'Modernité et confort' },
        { src: '3.14.jpg', name: 'Broderie Royale', detail: 'Travail minutieux à la main' },
        { src: '4.4.jpg', name: 'Modèle Élégance', detail: 'Coupe structurée' },
        { src: '4.5.jpg', name: 'Style Urbain', detail: 'Couture contemporaine' },
        { src: '6.1.jpg', name: 'Tradition Contrastée', detail: 'Mélange de couleurs vives' },
        { src: '7.jpg', name: 'Détail Finition', detail: 'Focus sur la qualité' },
        { src: '8.jpg', name: 'Ensemble Mariage', detail: 'Pour le plus beau jour' },
        { src: '9.jpg', name: 'Robe Ajustée', detail: 'Sublime la silhouette' },
        { src: 'royal décor 1.jpg', name: 'Décor Royal 1', detail: 'Art de vivre et couture' },
        { src: 'royal decor 3.jpg', name: 'Décor Royal 3', detail: 'Luxe d\'intérieur' }
    ];

    const whatsappNumber = "22791038061"; // Numéro du FAD

    const galleryGrid = document.getElementById('galleryGrid');

    // Génération dynamique de la galerie
    galleryItems.forEach(itemData => {
        const item = document.createElement('div');
        item.classList.add('gallery-item', 'reveal');

        // Préparation du lien complet de l'image pour le message
        const siteUrl = window.location.href.split('index.html')[0];
        const imageUrl = siteUrl + "img/" + itemData.src;
        const waLink = `https://wa.me/${whatsappNumber}?text=Bonjour, je souhaite commander ce modèle : ${itemData.name}. %0A%0AVoir l'image : ${imageUrl}`;

        item.innerHTML = `
            <div class="img-container">
                <img src="img/${itemData.src}" alt="${itemData.name}" loading="lazy">
                <div class="gallery-overlay">
                    <span>Agrandir</span>
                </div>
            </div>
            <div class="item-info">
                <h3>${itemData.name}</h3>
                <p>${itemData.detail}</p>
                <a href="${waLink}" target="_blank" class="wa-btn">Commander ce modèle</a>
            </div>
        `;

        item.querySelector('.img-container').addEventListener('click', () => {
            openLightbox(`img/${itemData.src}`);
        });

        galleryGrid.appendChild(item);
    });

    // Lightbox Logic
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const closeBtn = document.querySelector('.close');

    function openLightbox(src) {
        lightbox.style.display = 'flex';
        lightboxImg.src = src;
        document.body.style.overflow = 'hidden'; // Stop scrolling
    }

    closeBtn.addEventListener('click', () => {
        lightbox.style.display = 'none';
        document.body.style.overflow = 'auto';
    });

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });

    // Intersection Observer for Reveal Animations
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => {
        observer.observe(el);
    });

    // Smooth scroll for nav links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
});
