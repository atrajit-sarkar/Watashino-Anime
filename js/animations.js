// Advanced animations and visual effects for Watashino Anime

class AnimeAnimations {
    constructor() {
        this.init();
    }

    init() {
        this.setupParticleSystem();
        this.setupAdvancedEffects();
        this.setupCharacterAnimations();
        this.setupBackgroundEffects();
    }

    // Particle System for background effects
    setupParticleSystem() {
        this.createFloatingParticles();
        this.createSakuraPetals();
    }

    createFloatingParticles() {
        const particleContainer = document.createElement('div');
        particleContainer.className = 'particle-container';
        particleContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
            overflow: hidden;
        `;

        document.body.appendChild(particleContainer);

        // Create particles
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                this.createParticle(particleContainer);
            }, i * 200);
        }

        // Continuously create new particles
        setInterval(() => {
            if (document.querySelectorAll('.floating-particle').length < 15) {
                this.createParticle(particleContainer);
            }
        }, 3000);
    }

    createParticle(container) {
        const particle = document.createElement('div');
        particle.className = 'floating-particle';
        
        // Random particle type
        const types = ['star', 'circle', 'triangle'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        const size = Math.random() * 8 + 4;
        const duration = Math.random() * 20 + 15;
        const delay = Math.random() * 5;
        
        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${this.getRandomColor()};
            opacity: ${Math.random() * 0.6 + 0.2};
            left: ${Math.random() * 100}%;
            top: 110%;
            border-radius: ${type === 'circle' ? '50%' : type === 'star' ? '0' : '0'};
            animation: floatUp ${duration}s linear ${delay}s infinite;
            pointer-events: none;
        `;

        if (type === 'triangle') {
            particle.style.clipPath = 'polygon(50% 0%, 0% 100%, 100% 100%)';
        } else if (type === 'star') {
            particle.innerHTML = '✦';
            particle.style.background = 'transparent';
            particle.style.color = this.getRandomColor();
            particle.style.fontSize = `${size}px`;
            particle.style.lineHeight = '1';
        }

        container.appendChild(particle);

        // Remove particle after animation
        setTimeout(() => {
            if (particle.parentNode) {
                particle.remove();
            }
        }, (duration + delay) * 1000);
    }

    createSakuraPetals() {
        const sakuraContainer = document.createElement('div');
        sakuraContainer.className = 'sakura-container';
        sakuraContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
            overflow: hidden;
        `;

        document.body.appendChild(sakuraContainer);

        // Create falling sakura petals
        setInterval(() => {
            if (Math.random() < 0.3) { // 30% chance every interval
                this.createSakuraPetal(sakuraContainer);
            }
        }, 2000);
    }

    createSakuraPetal(container) {
        const petal = document.createElement('div');
        petal.className = 'sakura-petal';
        petal.innerHTML = '🌸';
        
        const size = Math.random() * 15 + 10;
        const duration = Math.random() * 10 + 8;
        const horizontalMovement = Math.random() * 100 - 50;
        
        petal.style.cssText = `
            position: absolute;
            font-size: ${size}px;
            left: ${Math.random() * 100}%;
            top: -50px;
            opacity: ${Math.random() * 0.7 + 0.3};
            animation: sakuraFall ${duration}s ease-in-out infinite;
            --horizontal-movement: ${horizontalMovement}px;
            pointer-events: none;
        `;

        container.appendChild(petal);

        setTimeout(() => {
            if (petal.parentNode) {
                petal.remove();
            }
        }, duration * 1000);
    }

    getRandomColor() {
        const colors = [
            '#ff6b6b', '#4ecdc4', '#ffe66d', '#ff8b94', 
            '#a8e6cf', '#dcedc8', '#b39ddb', '#90caf9'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    // Advanced visual effects
    setupAdvancedEffects() {
        this.setupMouseTrail();
        this.setupRippleEffect();
        this.setupGlowEffects();
    }

    setupMouseTrail() {
        const trail = [];
        const trailLength = 20;

        document.addEventListener('mousemove', (e) => {
            // Add current position to trail
            trail.push({ x: e.clientX, y: e.clientY, time: Date.now() });

            // Remove old trail points
            while (trail.length > trailLength) {
                trail.shift();
            }

            this.updateMouseTrail(trail);
        });
    }

    updateMouseTrail(trail) {
        // Remove existing trail elements
        document.querySelectorAll('.mouse-trail').forEach(el => el.remove());

        trail.forEach((point, index) => {
            const trailElement = document.createElement('div');
            trailElement.className = 'mouse-trail';
            
            const age = (Date.now() - point.time) / 1000;
            const opacity = Math.max(0, 1 - age);
            const size = Math.max(2, 8 - age * 4);
            
            trailElement.style.cssText = `
                position: fixed;
                left: ${point.x}px;
                top: ${point.y}px;
                width: ${size}px;
                height: ${size}px;
                background: radial-gradient(circle, #ff6b6b, transparent);
                border-radius: 50%;
                opacity: ${opacity};
                pointer-events: none;
                z-index: 9999;
                transform: translate(-50%, -50%);
                transition: opacity 0.2s ease;
            `;

            document.body.appendChild(trailElement);

            // Remove after fade out
            setTimeout(() => {
                if (trailElement.parentNode) {
                    trailElement.remove();
                }
            }, 200);
        });
    }

    setupRippleEffect() {
        document.addEventListener('click', (e) => {
            this.createRipple(e.clientX, e.clientY);
        });
    }

    createRipple(x, y) {
        const ripple = document.createElement('div');
        ripple.className = 'click-ripple';
        
        ripple.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            width: 0;
            height: 0;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(255, 107, 107, 0.6), rgba(255, 107, 107, 0.1));
            pointer-events: none;
            z-index: 9998;
            transform: translate(-50%, -50%);
            animation: rippleExpand 0.6s ease-out forwards;
        `;

        document.body.appendChild(ripple);

        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.remove();
            }
        }, 600);
    }

    setupGlowEffects() {
        // Add glow effect to interactive elements
        const glowElements = document.querySelectorAll('.cta-primary, .play-btn, .special-btn');
        
        glowElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                this.addGlowEffect(element);
            });

            element.addEventListener('mouseleave', () => {
                this.removeGlowEffect(element);
            });
        });
    }

    addGlowEffect(element) {
        element.style.boxShadow = `
            0 0 20px rgba(255, 107, 107, 0.6),
            0 0 40px rgba(255, 107, 107, 0.4),
            0 0 60px rgba(255, 107, 107, 0.2)
        `;
    }

    removeGlowEffect(element) {
        element.style.boxShadow = '';
    }

    // Character-specific animations
    setupCharacterAnimations() {
        this.setupNarutoAnimations();
        this.setupDragonBallAnimations();
        this.setupDemonSlayerAnimations();
    }

    setupNarutoAnimations() {
        // Shadow clone effect
        document.querySelectorAll('.naruto-effect').forEach(element => {
            element.addEventListener('click', () => {
                this.shadowCloneEffect(element);
            });
        });
    }

    shadowCloneEffect(element) {
        const rect = element.getBoundingClientRect();
        const clones = 3;

        for (let i = 0; i < clones; i++) {
            setTimeout(() => {
                const clone = element.cloneNode(true);
                clone.style.cssText = `
                    position: fixed;
                    left: ${rect.left + Math.random() * 100 - 50}px;
                    top: ${rect.top + Math.random() * 100 - 50}px;
                    opacity: 0.7;
                    transform: scale(0.8);
                    z-index: 9999;
                    animation: shadowCloneFade 1s ease-out forwards;
                    pointer-events: none;
                `;

                document.body.appendChild(clone);

                setTimeout(() => {
                    if (clone.parentNode) {
                        clone.remove();
                    }
                }, 1000);
            }, i * 200);
        }
    }

    setupDragonBallAnimations() {
        // Energy charging effect
        document.querySelectorAll('.dragon-ball-effect').forEach(element => {
            element.addEventListener('mousedown', () => {
                this.startEnergyCharge(element);
            });

            element.addEventListener('mouseup', () => {
                this.releaseEnergyCharge(element);
            });
        });
    }

    startEnergyCharge(element) {
        const chargeEffect = document.createElement('div');
        chargeEffect.className = 'energy-charge';
        chargeEffect.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            background: radial-gradient(circle, #ffeb3b, #ff9800);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            animation: energyCharge 2s ease-out infinite;
            z-index: -1;
        `;

        element.style.position = 'relative';
        element.appendChild(chargeEffect);
    }

    releaseEnergyCharge(element) {
        const chargeEffect = element.querySelector('.energy-charge');
        if (chargeEffect) {
            chargeEffect.style.animation = 'energyRelease 0.5s ease-out forwards';
            setTimeout(() => {
                if (chargeEffect.parentNode) {
                    chargeEffect.remove();
                }
            }, 500);
        }
    }

    setupDemonSlayerAnimations() {
        // Breathing pattern visualization
        document.querySelectorAll('.breathing-pattern').forEach(element => {
            this.addBreathingPattern(element);
        });
    }

    addBreathingPattern(element) {
        const pattern = document.createElement('div');
        pattern.className = 'breathing-pattern-overlay';
        pattern.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(45deg, 
                rgba(76, 175, 80, 0.1), 
                rgba(33, 150, 243, 0.1),
                rgba(255, 152, 0, 0.1));
            opacity: 0;
            animation: breathingPattern 4s ease-in-out infinite;
            pointer-events: none;
            z-index: 1;
        `;

        element.style.position = 'relative';
        element.appendChild(pattern);
    }

    // Background effects
    setupBackgroundEffects() {
        this.createEnergyField();
        this.setupScrollParallax();
    }

    createEnergyField() {
        const energyField = document.createElement('canvas');
        energyField.className = 'energy-field';
        energyField.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -2;
            opacity: 0.1;
        `;

        document.body.appendChild(energyField);

        const ctx = energyField.getContext('2d');
        energyField.width = window.innerWidth;
        energyField.height = window.innerHeight;

        this.animateEnergyField(ctx, energyField);
    }

    animateEnergyField(ctx, canvas) {
        const particles = [];
        const particleCount = 50;

        // Initialize particles
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                radius: Math.random() * 3 + 1,
                color: this.getRandomColor()
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((particle, index) => {
                // Update position
                particle.x += particle.vx;
                particle.y += particle.vy;

                // Bounce off edges
                if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
                if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

                // Draw particle
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                ctx.fillStyle = particle.color;
                ctx.fill();

                // Draw connections to nearby particles
                particles.slice(index + 1).forEach(otherParticle => {
                    const distance = Math.sqrt(
                        Math.pow(particle.x - otherParticle.x, 2) +
                        Math.pow(particle.y - otherParticle.y, 2)
                    );

                    if (distance < 100) {
                        ctx.beginPath();
                        ctx.moveTo(particle.x, particle.y);
                        ctx.lineTo(otherParticle.x, otherParticle.y);
                        ctx.strokeStyle = `rgba(255, 107, 107, ${1 - distance / 100})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                });
            });

            requestAnimationFrame(animate);
        };

        animate();
    }

    setupScrollParallax() {
        const parallaxElements = document.querySelectorAll('.parallax-element');
        
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            
            parallaxElements.forEach(element => {
                const speed = element.dataset.speed || 0.5;
                const yPos = -(scrolled * speed);
                element.style.transform = `translateY(${yPos}px)`;
            });
        });
    }
}

// Add required CSS animations
const animationStyles = `
    @keyframes floatUp {
        from {
            transform: translateY(0) rotate(0deg);
            opacity: 0.8;
        }
        to {
            transform: translateY(-100vh) rotate(360deg);
            opacity: 0;
        }
    }

    @keyframes sakuraFall {
        0% {
            transform: translateY(-50px) translateX(0) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 1;
        }
        90% {
            opacity: 1;
        }
        100% {
            transform: translateY(100vh) translateX(var(--horizontal-movement)) rotate(360deg);
            opacity: 0;
        }
    }

    @keyframes rippleExpand {
        to {
            width: 100px;
            height: 100px;
            opacity: 0;
        }
    }

    @keyframes shadowCloneFade {
        0% {
            opacity: 0.7;
            transform: scale(0.8);
        }
        50% {
            opacity: 0.5;
            transform: scale(1);
        }
        100% {
            opacity: 0;
            transform: scale(1.2);
        }
    }

    @keyframes energyCharge {
        0% {
            width: 0;
            height: 0;
            opacity: 0.8;
        }
        100% {
            width: 200px;
            height: 200px;
            opacity: 0.3;
        }
    }

    @keyframes energyRelease {
        to {
            width: 500px;
            height: 500px;
            opacity: 0;
        }
    }

    @keyframes breathingPattern {
        0%, 100% {
            opacity: 0;
            transform: scale(1);
        }
        50% {
            opacity: 0.3;
            transform: scale(1.05);
        }
    }

    .parallax-element {
        transition: transform 0.1s ease-out;
    }

    /* Hide particles on mobile for performance */
    @media (max-width: 768px) {
        .particle-container,
        .sakura-container,
        .energy-field {
            display: none;
        }
    }

    /* Reduce animations for users who prefer reduced motion */
    @media (prefers-reduced-motion: reduce) {
        .floating-particle,
        .sakura-petal,
        .mouse-trail,
        .energy-field {
            display: none;
        }
        
        .click-ripple {
            animation: none;
        }
    }
`;

// Add animation styles to document
const animationStyleSheet = document.createElement('style');
animationStyleSheet.textContent = animationStyles;
document.head.appendChild(animationStyleSheet);

// Initialize animations when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize if user hasn't disabled animations
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.animeAnimations = new AnimeAnimations();
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    const energyField = document.querySelector('.energy-field');
    if (energyField) {
        energyField.width = window.innerWidth;
        energyField.height = window.innerHeight;
    }
});