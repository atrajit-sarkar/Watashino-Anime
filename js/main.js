// Main JavaScript functionality for Watashino Anime

class WatashiNoAnime {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'dark';
        this.init();
    }

    init() {
        this.setupTheme();
        this.setupNavigation();
        this.setupAnimations();
        this.setupScrollEffects();
        this.setupStatsCounter();
        this.removeLoadingScreen();
        this.setupLazyLoading();
    }

    // Theme Management
    setupTheme() {
        document.body.className = `${this.currentTheme}-theme`;
        this.updateThemeIcon();

        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        document.body.className = `${this.currentTheme}-theme`;
        localStorage.setItem('theme', this.currentTheme);
        this.updateThemeIcon();
        this.showThemeTransition();
    }

    updateThemeIcon() {
        const themeIcon = document.getElementById('theme-icon');
        if (themeIcon) {
            themeIcon.className = this.currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }

    showThemeTransition() {
        document.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    // Navigation
    setupNavigation() {
        // Mobile menu toggle
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');

        if (hamburger && navMenu) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('active');
            });
        }

        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Active navigation highlighting
        this.highlightActiveNavigation();
    }

    highlightActiveNavigation() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');

        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                if (window.pageYOffset >= sectionTop - 200) {
                    current = section.getAttribute('id');
                }
            });

            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href').includes(current)) {
                    link.classList.add('active');
                }
            });
        });
    }

    // Animations
    setupAnimations() {
        // Add anime effects to cards
        this.addAnimeEffects();
        
        // Intersection Observer for scroll animations
        this.setupScrollAnimations();
    }

    addAnimeEffects() {
        // Add naruto effects to featured cards
        document.querySelectorAll('.featured-card').forEach((card, index) => {
            switch (index % 3) {
                case 0:
                    card.classList.add('naruto-effects');
                    break;
                case 1:
                    card.classList.add('dragon-ball-energy');
                    break;
                case 2:
                    card.classList.add('breathing-effect');
                    break;
            }
            card.classList.add('anime-card-hover');
        });

        // Add effects to category cards
        document.querySelectorAll('.category-card').forEach(card => {
            card.classList.add('sparkle-effect');
            
            // Add specific breathing effects based on genre
            const genre = card.dataset.genre;
            switch (genre) {
                case 'action':
                    card.classList.add('fire-breathing');
                    break;
                case 'fantasy':
                    card.classList.add('water-breathing');
                    break;
                case 'sci-fi':
                    card.classList.add('thunder-breathing');
                    break;
            }
        });

        // Add rasengan effect to CTA buttons
        document.querySelectorAll('.cta-primary').forEach(btn => {
            btn.classList.add('rasengan-effect');
        });
    }

    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);

        // Observe elements for animation
        document.querySelectorAll('.featured-card, .category-card, .stat-card').forEach(el => {
            observer.observe(el);
        });
    }

    // Scroll Effects
    setupScrollEffects() {
        // Parallax effect for hero background
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const parallax = document.querySelector('.hero-background');
            if (parallax) {
                const speed = scrolled * 0.5;
                parallax.style.transform = `translateY(${speed}px)`;
            }

            // Navbar background on scroll
            const navbar = document.querySelector('.navbar');
            if (navbar) {
                if (scrolled > 100) {
                    navbar.style.background = 'rgba(26, 26, 46, 0.98)';
                } else {
                    navbar.style.background = 'rgba(26, 26, 46, 0.95)';
                }
            }
        });
    }

    // Stats Counter Animation
    setupStatsCounter() {
        const counters = document.querySelectorAll('.stat-number');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        });

        counters.forEach(counter => observer.observe(counter));
    }

    animateCounter(element) {
        const target = parseInt(element.dataset.target);
        const duration = 2000; // 2 seconds
        const step = target / (duration / 16); // 60fps
        let current = 0;

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current).toLocaleString();
        }, 16);
    }

    // Loading Screen
    removeLoadingScreen() {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const loadingScreen = document.getElementById('loading-screen');
                if (loadingScreen) {
                    loadingScreen.classList.add('hidden');
                    setTimeout(() => {
                        loadingScreen.remove();
                    }, 500);
                }
            }, 1500); // Show loading for 1.5 seconds minimum
        });
    }

    // Lazy Loading for Images
    setupLazyLoading() {
        const images = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    // Utility functions
    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // Search functionality
    setupSearch() {
        const searchInput = document.querySelector('.search-input');
        const searchResults = document.querySelector('.search-results');

        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.performSearch(e.target.value);
                }, 300);
            });
        }
    }

    async performSearch(query) {
        if (query.length < 2) return;

        try {
            // Try Firestore-backed search if available
            if (window.firebaseDb) {
                // Very simple prefix search on a small 'animes' collection (requires an index for production)
                const snap = await window.firebaseDb.collection('animes')
                    .where('keywords', 'array-contains', query.toLowerCase())
                    .limit(10)
                    .get()
                    .catch(() => null);
                if (snap && !snap.empty) {
                    const results = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                    this.displaySearchResults(results.map(r => ({ id: r.id, title: r.title || r.name, image: r.image || 'placeholder.jpg', rating: r.rating || 0 })));
                    return;
                }
            }
            // Fallback to mock
            const results = this.mockSearchResults(query);
            this.displaySearchResults(results);
        } catch (error) {
            console.error('Search error:', error);
        }
    }

    mockSearchResults(query) {
        const mockAnimes = [
            { id: 1, title: 'Naruto', image: 'naruto.jpg', rating: 8.7 },
            { id: 2, title: 'Dragon Ball Z', image: 'dbz.jpg', rating: 9.0 },
            { id: 3, title: 'Demon Slayer', image: 'demon-slayer.jpg', rating: 9.3 },
            { id: 4, title: 'Attack on Titan', image: 'aot.jpg', rating: 9.5 },
            { id: 5, title: 'One Piece', image: 'one-piece.jpg', rating: 8.9 }
        ];

        return mockAnimes.filter(anime => 
            anime.title.toLowerCase().includes(query.toLowerCase())
        );
    }

    displaySearchResults(results) {
        const searchResults = document.querySelector('.search-results');
        if (!searchResults) return;

        if (results.length === 0) {
            searchResults.innerHTML = '<p>No results found</p>';
            return;
        }

        searchResults.innerHTML = results.map(anime => `
            <div class="search-result-item" onclick="viewAnime(${anime.id})">
                <img src="images/anime/${anime.image}" alt="${anime.title}">
                <div class="result-info">
                    <h4>${anime.title}</h4>
                    <span class="rating">⭐ ${anime.rating}</span>
                </div>
            </div>
        `).join('');
    }

    // Social features
    setupSocialFeatures() {
        // Share functionality
        document.querySelectorAll('.share-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const animeId = e.target.dataset.animeId;
                this.shareAnime(animeId);
            });
        });

        // Like functionality
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const animeId = e.target.dataset.animeId;
                this.toggleLike(animeId);
            });
        });
    }

    shareAnime(animeId) {
        if (navigator.share) {
            navigator.share({
                title: 'Check out this anime!',
                url: `${window.location.origin}/anime/${animeId}`
            });
        } else {
            // Fallback for browsers that don't support Web Share API
            const url = `${window.location.origin}/anime/${animeId}`;
            navigator.clipboard.writeText(url);
            this.showNotification('Link copied to clipboard!', 'success');
        }
    }

    async toggleLike(animeId) {
        if (!authManager.isLoggedIn()) {
            openLoginModal();
            return;
        }

        try {
            const uid = window.authManager.getCurrentUser().uid;
            const likeRef = window.firebaseDb.collection('users').doc(uid).collection('likes').doc(String(animeId));
            const doc = await likeRef.get();
            if (doc.exists) {
                await likeRef.delete();
                this.showNotification('Removed like', 'info');
            } else {
                await likeRef.set({ animeId: String(animeId), likedAt: firebase.firestore.FieldValue.serverTimestamp() });
                this.showNotification('Liked!', 'success');
            }
        } catch (e) {
            console.error('Failed to toggle like', e);
            this.showNotification('Failed to update like', 'error');
        }
    }

    showNotification(message, type = 'info') {
        // Use the same notification system as auth.js
        if (window.authManager) {
            window.authManager.showNotification(message, type);
        }
    }
}

// Global functions
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function viewAnime(animeId) {
    window.location.href = `pages/anime-detail.html?id=${animeId}`;
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.watashiNoAnime = new WatashiNoAnime();
});

// CSS for animations that need to be added dynamically
const dynamicStyles = `
    .animate-in {
        animation: slideInUp 0.6s ease forwards;
    }

    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .user-menu {
        position: relative;
        display: flex;
        align-items: center;
        cursor: pointer;
    }

    .user-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        overflow: hidden;
        border: 2px solid var(--primary-color);
    }

    .user-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .user-dropdown {
        position: absolute;
        top: 100%;
        right: 0;
        background: var(--bg-color);
        border: 1px solid var(--border-color);
        border-radius: var(--radius-sm);
        min-width: 150px;
        box-shadow: 0 10px 25px var(--shadow-color);
        opacity: 0;
        visibility: hidden;
        transform: translateY(-10px);
        transition: all 0.3s ease;
        z-index: 1000;
    }

    .user-menu:hover .user-dropdown {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
    }

    .dropdown-item {
        display: flex;
        align-items: center;
        gap: var(--spacing-xs);
        padding: var(--spacing-sm);
        color: var(--text-color);
        text-decoration: none;
        transition: background 0.2s ease;
    }

    .dropdown-item:hover {
        background: var(--bg-secondary);
    }

    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: var(--spacing-md);
        border-radius: var(--radius-sm);
        color: white;
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--spacing-sm);
        min-width: 250px;
        animation: slideInRight 0.3s ease;
    }

    .notification-success {
        background: #4caf50;
    }

    .notification-error {
        background: #f44336;
    }

    .notification-info {
        background: #2196f3;
    }

    .notification button {
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
    }

    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    .lazy {
        opacity: 0;
        transition: opacity 0.3s;
    }

    .lazy.loaded {
        opacity: 1;
    }

    @media (max-width: 768px) {
        .nav-menu.active {
            display: flex;
            flex-direction: column;
            position: absolute;
            top: 100%;
            left: 0;
            width: 100%;
            background: var(--bg-color);
            border-top: 1px solid var(--border-color);
            box-shadow: 0 5px 15px var(--shadow-color);
        }

        .hamburger.active span:nth-child(1) {
            transform: rotate(45deg) translate(5px, 5px);
        }

        .hamburger.active span:nth-child(2) {
            opacity: 0;
        }

        .hamburger.active span:nth-child(3) {
            transform: rotate(-45deg) translate(7px, -6px);
        }
    }
`;

// Add dynamic styles to the page
const styleSheet = document.createElement('style');
styleSheet.textContent = dynamicStyles;
document.head.appendChild(styleSheet);