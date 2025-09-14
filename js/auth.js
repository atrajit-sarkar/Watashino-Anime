// Authentication functions and user management

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.userProfile = null;
        this.init();
    }

    init() {
        // Listen for authentication state changes
        firebaseAuth.onAuthStateChanged((user) => {
            if (user) {
                this.currentUser = user;
                this.loadUserProfile();
                this.updateUIForLoggedInUser();
            } else {
                this.currentUser = null;
                this.userProfile = null;
                this.updateUIForLoggedOutUser();
            }
        });

        // Set up event listeners
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login form
        document.getElementById('login-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Signup form
        document.getElementById('signup-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSignup();
        });

        // Logout
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('logout-btn')) {
                this.handleLogout();
            }
        });
    }

    async handleLogin() {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        try {
            await firebaseAuth.signInWithEmailAndPassword(email, password);
            this.closeModal('login-modal');
            this.showNotification('Welcome back!', 'success');
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    async handleSignup() {
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('signup-confirm').value;

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }

        try {
            const userCredential = await firebaseAuth.createUserWithEmailAndPassword(email, password);
            await this.createUserProfile(userCredential.user);
            this.closeModal('signup-modal');
            this.showNotification('Account created successfully!', 'success');
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    async handleLogout() {
        try {
            await firebaseAuth.signOut();
            this.showNotification('Logged out successfully', 'success');
            // Redirect to home if on protected page
            if (window.location.pathname.includes('profile')) {
                window.location.href = '/index.html';
            }
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    async createUserProfile(user) {
        const defaultProfile = {
            uid: user.uid,
            email: user.email,
            displayName: user.email.split('@')[0],
            avatar: 'naruto-avatar.png', // Default avatar
            joinDate: new Date().toISOString(),
            watchHistory: [],
            favorites: [],
            watchTime: 0, // in minutes
            currentlyWatching: null,
            interests: [],
            followers: [],
            following: [],
            profileViews: 0,
            lastSeen: new Date().toISOString(),
            settings: {
                theme: 'dark',
                notifications: true,
                privacy: 'public'
            },
            stats: {
                animesWatched: 0,
                episodesWatched: 0,
                hoursWatched: 0,
                favoriteGenres: []
            }
        };

        try {
            await firebaseDb.collection('users').doc(user.uid).set(defaultProfile);
            this.userProfile = defaultProfile;
        } catch (error) {
            console.error('Error creating user profile:', error);
        }
    }

    async loadUserProfile() {
        if (!this.currentUser) return;

        try {
            const doc = await firebaseDb.collection('users').doc(this.currentUser.uid).get();
            if (doc.exists) {
                this.userProfile = doc.data();
                // Update last seen
                await this.updateLastSeen();
            } else {
                // Create profile if it doesn't exist
                await this.createUserProfile(this.currentUser);
            }
        } catch (error) {
            console.error('Error loading user profile:', error);
        }
    }

    async updateUserProfile(updates) {
        if (!this.currentUser) return;

        try {
            await firebaseDb.collection('users').doc(this.currentUser.uid).update(updates);
            this.userProfile = { ...this.userProfile, ...updates };
            this.showNotification('Profile updated successfully', 'success');
        } catch (error) {
            console.error('Error updating profile:', error);
            this.showNotification('Error updating profile', 'error');
        }
    }

    async updateWatchProgress(animeId, episodeNumber, timeWatched, completed = false) {
        if (!this.currentUser) return;

        const watchEntry = {
            animeId,
            episodeNumber,
            timeWatched,
            completed,
            lastWatched: new Date().toISOString()
        };

        try {
            // Update watch history
            const watchHistory = this.userProfile.watchHistory || [];
            const existingIndex = watchHistory.findIndex(w => w.animeId === animeId && w.episodeNumber === episodeNumber);
            
            if (existingIndex >= 0) {
                watchHistory[existingIndex] = watchEntry;
            } else {
                watchHistory.push(watchEntry);
            }

            // Update currently watching if not completed
            let currentlyWatching = this.userProfile.currentlyWatching;
            if (!completed) {
                currentlyWatching = { animeId, episodeNumber, lastWatched: new Date().toISOString() };
            }

            // Update total watch time
            const totalWatchTime = (this.userProfile.watchTime || 0) + timeWatched;

            const updates = {
                watchHistory,
                currentlyWatching,
                watchTime: totalWatchTime,
                lastSeen: new Date().toISOString()
            };

            await this.updateUserProfile(updates);
        } catch (error) {
            console.error('Error updating watch progress:', error);
        }
    }

    async updateLastSeen() {
        if (!this.currentUser) return;

        try {
            await firebaseDb.collection('users').doc(this.currentUser.uid).update({
                lastSeen: new Date().toISOString()
            });
        } catch (error) {
            console.error('Error updating last seen:', error);
        }
    }

    updateUIForLoggedInUser() {
        // Hide login/signup buttons
        const loginBtn = document.getElementById('login-btn');
        const signupBtn = document.getElementById('signup-btn');
        
        if (loginBtn) loginBtn.style.display = 'none';
        if (signupBtn) signupBtn.style.display = 'none';

        // Show user menu
        this.createUserMenu();
    }

    updateUIForLoggedOutUser() {
        // Show login/signup buttons
        const loginBtn = document.getElementById('login-btn');
        const signupBtn = document.getElementById('signup-btn');
        
        if (loginBtn) loginBtn.style.display = 'block';
        if (signupBtn) signupBtn.style.display = 'block';

        // Remove user menu
        const userMenu = document.querySelector('.user-menu');
        if (userMenu) userMenu.remove();
    }

    createUserMenu() {
        // Remove existing user menu
        const existingMenu = document.querySelector('.user-menu');
        if (existingMenu) existingMenu.remove();

        // Create new user menu
        const navActions = document.querySelector('.nav-actions');
        if (!navActions) return;

        const userMenu = document.createElement('div');
        userMenu.className = 'user-menu';
        // Compute a base path so links and images work from both root and nested pages
        const isInPages = window.location.pathname.includes('/pages/');
        const baseToRoot = isInPages ? '../' : '';
        const avatarSrc = this.userProfile?.avatarUrl
            ? this.userProfile.avatarUrl
            : `${baseToRoot}assets/img/avatar.svg`;

        userMenu.innerHTML = `
            <div class="user-avatar">
                <img src="${avatarSrc}" alt="Avatar">
            </div>
            <div class="user-dropdown">
                <a href="${baseToRoot}pages/profile.html" class="dropdown-item">
                    <i class="fas fa-user"></i> Profile
                </a>
                <a href="#" class="dropdown-item logout-btn">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </a>
            </div>
        `;

        navActions.appendChild(userMenu);
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Public methods for external use
    isLoggedIn() {
        return !!this.currentUser;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getUserProfile() {
        return this.userProfile;
    }
}

// Initialize authentication manager
const authManager = new AuthManager();

// Modal functions for global use
function openLoginModal() {
    document.getElementById('login-modal').classList.add('active');
}

function openSignupModal() {
    document.getElementById('signup-modal').classList.add('active');
}

function switchToSignup() {
    document.getElementById('login-modal').classList.remove('active');
    document.getElementById('signup-modal').classList.add('active');
}

function switchToLogin() {
    document.getElementById('signup-modal').classList.remove('active');
    document.getElementById('login-modal').classList.add('active');
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
    
    if (e.target.classList.contains('close-modal')) {
        e.target.closest('.modal').classList.remove('active');
    }
});

// Setup login/signup button events
document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('login-btn');
    const signupBtn = document.getElementById('signup-btn');

    if (loginBtn) {
        loginBtn.addEventListener('click', openLoginModal);
    }

    if (signupBtn) {
        signupBtn.addEventListener('click', openSignupModal);
    }
});

// Export for use in other files
window.authManager = authManager;