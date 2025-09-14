// Social Features Manager
class SocialManager {
    constructor() {
        this.friends = [];
        this.watchParties = [];
        this.notifications = [];
        this.currentUser = null;
        this.unsubscribers = [];
        this.friendProfileCache = new Map();
        this.init();
    }

    init() {
        this.setupAuthListener();
        this.setupEventListeners();
        this.initializeNotifications();
    }

    setupAuthListener() {
        if (!window.firebaseAuth) return;
        const unsub = window.firebaseAuth.onAuthStateChanged(async (user) => {
            this.clearListeners();
            if (user) {
                this.currentUser = { uid: user.uid, email: user.email };
                // Load full profile if available
                try {
                    const doc = await window.firebaseDb.collection('users').doc(user.uid).get();
                    if (doc.exists) {
                        this.currentUser = { ...this.currentUser, ...doc.data() };
                    }
                } catch (e) { console.warn('Failed to load user profile for social:', e); }

                this.loadFriends();
                this.loadWatchParties();
                this.loadNotifications();
            } else {
                this.currentUser = null;
                this.friends = [];
                this.watchParties = [];
                this.notifications = [];
                this.updateFriendsDisplay();
                this.updateNotificationDisplay();
            }
        });
        this.unsubscribers.push(unsub);
    }

    clearListeners() {
        try { this.unsubscribers.forEach(u => { try { u(); } catch {} }); } catch {}
        this.unsubscribers = [];
    }

    // Friend System
    async sendFriendRequest(userId, userName) {
        if (!this.currentUser) {
            this.showLoginPrompt();
            return;
        }

        try {
            const req = {
                from: this.currentUser.uid,
                to: userId,
                fromName: this.currentUser.displayName || (this.currentUser.email ? this.currentUser.email.split('@')[0] : 'User'),
                toName: userName || '',
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                status: 'pending'
            };
            await window.firebaseDb.collection('friendRequests').add(req);
            this.showNotification(`Friend request sent to ${userName || 'user'}!`, 'success');
            // Create notification for recipient
            await this.addNotification(userId, {
                type: 'friend_request',
                message: `${req.fromName} sent you a friend request`,
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                data: { fromUserId: this.currentUser.uid, fromUserName: req.fromName }
            });

        } catch (error) {
            console.error('Error sending friend request:', error);
            this.showNotification('Failed to send friend request', 'error');
        }
    }

    async acceptFriendRequest(fromUserId, fromUserName) {
        try {
            if (!this.currentUser) return this.showLoginPrompt();
            // Find pending request doc
            const snap = await window.firebaseDb.collection('friendRequests')
                .where('to', '==', this.currentUser.uid)
                .where('from', '==', fromUserId)
                .where('status', '==', 'pending')
                .limit(1)
                .get();
            if (!snap.empty) {
                const docRef = snap.docs[0].ref;
                await docRef.update({ status: 'accepted', respondedAt: firebase.firestore.FieldValue.serverTimestamp() });
            }
            this.showNotification(`You are now friends with ${fromUserName || 'user'}!`, 'success');
            this.removeNotificationByType('friend_request', fromUserId);
        } catch (error) {
            console.error('Error accepting friend request:', error);
            this.showNotification('Failed to accept friend request', 'error');
        }
    }

    loadFriends() {
        if (!this.currentUser) return;
        // Listen for accepted friendships where current user is either from or to
        const q1 = window.firebaseDb.collection('friendRequests')
            .where('from', '==', this.currentUser.uid)
            .where('status', '==', 'accepted');
        const q2 = window.firebaseDb.collection('friendRequests')
            .where('to', '==', this.currentUser.uid)
            .where('status', '==', 'accepted');

        const handleSnapshot = async (snapshot) => {
            const friendIds = new Set(this.friends.map(f => f.id));
            const neededIds = new Set();
            snapshot.forEach(doc => {
                const data = doc.data();
                const fid = data.from === this.currentUser.uid ? data.to : data.from;
                neededIds.add(fid);
            });
            // Fetch profiles for any new ids
            const profiles = await Promise.all(Array.from(neededIds).map(id => this.fetchFriendProfile(id)));
            // Merge unique
            const map = new Map();
            [...this.friends, ...profiles.filter(Boolean)].forEach(f => { if (f) map.set(f.id, f); });
            this.friends = Array.from(map.values());
            this.updateFriendsDisplay();
        };

        const unsub1 = q1.onSnapshot(handleSnapshot);
        const unsub2 = q2.onSnapshot(handleSnapshot);
        this.unsubscribers.push(unsub1, unsub2);
    }

    async fetchFriendProfile(uid) {
        if (this.friendProfileCache.has(uid)) return this.friendProfileCache.get(uid);
        try {
            const doc = await window.firebaseDb.collection('users').doc(uid).get();
            if (doc.exists) {
                const d = doc.data();
                const isInPages = window.location.pathname.includes('/pages/');
                const baseToRoot = isInPages ? '../' : '';
                const profile = {
                    id: uid,
                    name: d.displayName || (d.email ? d.email.split('@')[0] : 'User'),
                    avatar: d.avatarUrl ? d.avatarUrl : `${baseToRoot}assets/img/avatar-40.svg`,
                    status: 'offline',
                    lastSeen: d.lastSeen || new Date(0),
                    currentlyWatching: d.currentlyWatching ? `${d.currentlyWatching.animeId || ''} Episode ${d.currentlyWatching.episodeNumber || ''}` : null
                };
                this.friendProfileCache.set(uid, profile);
                return profile;
            }
        } catch (e) { console.warn('Failed to fetch profile', uid, e); }
        return null;
    }

    // Watch Party System
    async createWatchParty(animeTitle, episodeNumber, scheduledTime) {
        if (!this.currentUser) {
            this.showLoginPrompt();
            return;
        }

        const doc = {
            host: this.currentUser.uid,
            hostName: this.currentUser.displayName || (this.currentUser.email ? this.currentUser.email.split('@')[0] : 'Host'),
            anime: animeTitle,
            episode: episodeNumber,
            scheduledTime: scheduledTime instanceof Date ? scheduledTime : new Date(scheduledTime || Date.now()),
            participants: [this.currentUser.uid],
            status: 'scheduled',
            created: firebase.firestore.FieldValue.serverTimestamp(),
            isPlaying: false,
            currentTime: 0
        };
        const ref = await window.firebaseDb.collection('watchParties').add(doc);
        this.showNotification('Watch party created! Invite your friends!', 'success');
        return ref.id;
    }

    async joinWatchParty(partyId) {
        if (!this.currentUser) return this.showLoginPrompt();
        try {
            const partyRef = window.firebaseDb.collection('watchParties').doc(partyId);
            await partyRef.update({ participants: firebase.firestore.FieldValue.arrayUnion(this.currentUser.uid) });
            const partySnap = await partyRef.get();
            const party = partySnap.data();
            this.showNotification(`Joined watch party for ${party?.anime || 'anime'}!`, 'success');
            // Notify host
            if (party?.host) {
                await this.addNotification(party.host, {
                    type: 'watch_party_join',
                    message: `${this.currentUser.displayName || 'A user'} joined your watch party for ${party.anime}`,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                    data: { partyId }
                });
            }
        } catch (e) {
            console.error('Failed to join watch party', e);
            this.showNotification('Failed to join watch party', 'error');
        }
    }

    async inviteToWatchParty(partyId, friendId, friendName) {
        await this.addNotification(friendId, {
            type: 'watch_party_invite',
            message: `${this.currentUser?.displayName || 'A user'} invited you to a watch party`,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            data: { partyId: partyId }
        });
        this.showNotification(`Invited ${friendName || 'friend'} to watch party!`, 'success');
    }

    loadWatchParties() {
        if (!this.currentUser) return;
        const q = window.firebaseDb.collection('watchParties')
            .where('participants', 'array-contains', this.currentUser.uid);
        const unsub = q.onSnapshot((snapshot) => {
            const parties = [];
            snapshot.forEach(doc => parties.push({ id: doc.id, ...doc.data() }));
            this.watchParties = parties;
            this.checkForWatchParties();
        });
        this.unsubscribers.push(unsub);
    }

    checkForWatchParties() {
        // Check for upcoming watch parties (within next 5 minutes)
        const now = Date.now();
        const upcomingParties = this.watchParties.filter(party => {
            const sched = party.scheduledTime?.toMillis ? party.scheduledTime.toMillis() : (party.scheduledTime?.seconds ? party.scheduledTime.seconds * 1000 : new Date(party.scheduledTime || now).getTime());
            const diff = sched - now;
            return diff > 0 && diff < 300000 && party.participants?.includes(this.currentUser?.uid);
        });
        upcomingParties.forEach(party => this.showWatchPartyNotification(party));
    }

    showWatchPartyNotification(party) {
        const notification = document.createElement('div');
        notification.className = 'watch-party-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <h4>Watch Party Starting Soon!</h4>
                <p>${party.anime} Episode ${party.episode}</p>
                <p>Host: ${party.hostName}</p>
                <div class="notification-actions">
                    <button onclick="joinWatchPartyNow('${party.id}')" class="join-party-btn">Join Now</button>
                    <button onclick="dismissNotification(this)" class="dismiss-btn">Dismiss</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 30 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 30000);
    }

    // Chat System for Watch Parties
    async sendChatMessage(partyId, message) {
        if (!this.currentUser) return this.showLoginPrompt();
        try {
            const msg = {
                userId: this.currentUser.uid,
                userName: this.currentUser.displayName || (this.currentUser.email ? this.currentUser.email.split('@')[0] : 'User'),
                message: message,
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                type: 'chat'
            };
            await window.firebaseDb.collection('watchParties').doc(partyId).collection('messages').add(msg);
        } catch (e) {
            console.error('Failed to send chat message', e);
            this.showNotification('Failed to send message', 'error');
        }
    }

    async sendWatchPartyAction(partyId, action, data = {}) {
        if (!this.currentUser) return this.showLoginPrompt();
        try {
            const msg = {
                userId: this.currentUser.uid,
                userName: this.currentUser.displayName || (this.currentUser.email ? this.currentUser.email.split('@')[0] : 'User'),
                action: action,
                data: data,
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                type: 'action'
            };
            await window.firebaseDb.collection('watchParties').doc(partyId).collection('messages').add(msg);
        } catch (e) {
            console.error('Failed to send party action', e);
        }
    }

    // Notification System
    loadNotifications() {
        if (!this.currentUser) return;
        const q = window.firebaseDb.collection('notifications')
            .where('userId', '==', this.currentUser.uid)
            .orderBy('timestamp', 'desc');
        const unsub = q.onSnapshot((snapshot) => {
            const notifs = [];
            snapshot.forEach(doc => notifs.push({ id: doc.id, ...doc.data() }));
            this.notifications = notifs;
            this.updateNotificationDisplay();
        });
        this.unsubscribers.push(unsub);
    }

    async addNotification(userId, notification) {
        try {
            await window.firebaseDb.collection('notifications').add({
                userId,
                read: false,
                ...notification
            });
        } catch (e) {
            console.error('Failed to add notification', e);
        }
    }

    async markNotificationAsRead(notificationId) {
        try {
            await window.firebaseDb.collection('notifications').doc(notificationId).update({ read: true });
        } catch (e) {
            console.error('Failed to mark notification as read', e);
        }
    }

    async removeNotificationByType(type, relatedUserId) {
        // Remove notifications of a given type related to a user
        try {
            const snaps = await window.firebaseDb.collection('notifications')
                .where('userId', '==', this.currentUser.uid)
                .where('type', '==', type)
                .get();
            const batch = window.firebaseDb.batch();
            snaps.forEach(doc => {
                const data = doc.data();
                if (data?.data?.fromUserId === relatedUserId) {
                    batch.delete(doc.ref);
                }
            });
            await batch.commit();
        } catch (e) {
            console.error('Failed to remove notifications by type', e);
        }
    }

    getUnreadNotificationCount() {
        return this.notifications.filter(n => !n.read).length;
    }

    // Discussion System
    async createDiscussion(title, content, animeTitle = null) {
        if (!this.currentUser) {
            this.showLoginPrompt();
            return;
        }

        const discussion = {
            id: `disc_${Date.now()}`,
            title: title,
            content: content,
            author: this.currentUser.uid,
            authorName: this.currentUser.displayName,
            authorAvatar: this.currentUser.photoURL || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&h=50&fit=crop&crop=face&seed=${this.currentUser.uid}`,
            animeTitle: animeTitle,
            replies: [],
            likes: 0,
            timestamp: new Date(),
            pinned: false,
            tags: []
        };

        // Mock save to database
        console.log('Creating discussion:', discussion);
        this.showNotification('Discussion created successfully!', 'success');
        
        return discussion.id;
    }

    async replyToDiscussion(discussionId, content) {
        const reply = {
            id: `reply_${Date.now()}`,
            content: content,
            author: this.currentUser.uid,
            authorName: this.currentUser.displayName,
            authorAvatar: this.currentUser.photoURL || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&h=50&fit=crop&crop=face&seed=${this.currentUser.uid}`,
            timestamp: new Date(),
            likes: 0
        };

        // Mock save to database
        console.log('Adding reply to discussion:', discussionId, reply);
        this.showNotification('Reply posted!', 'success');
        
        return reply.id;
    }

    // UI Update Functions
    updateFriendsDisplay() {
        const friendsContainer = document.getElementById('friends-list');
        if (friendsContainer) {
            this.renderFriendsList(friendsContainer);
        }
    }

    updateNotificationDisplay() {
        const notificationBadge = document.getElementById('notification-badge');
        const notificationList = document.getElementById('notifications-list');
        
        if (notificationBadge) {
            const unreadCount = this.getUnreadNotificationCount();
            notificationBadge.textContent = unreadCount;
            notificationBadge.style.display = unreadCount > 0 ? 'block' : 'none';
        }

        if (notificationList) {
            this.renderNotificationsList(notificationList);
        }
    }

    renderFriendsList(container) {
        container.innerHTML = this.friends.map(friend => `
            <div class="friend-item">
                <div class="friend-avatar">
                    <img src="${friend.avatar}" alt="${friend.name}">
                    <span class="status-indicator ${friend.status}"></span>
                </div>
                <div class="friend-info">
                    <h4>${friend.name}</h4>
                    ${friend.status === 'watching' && friend.currentlyWatching ? 
                        `<p class="watching-status">Watching: ${friend.currentlyWatching}</p>` :
                        `<p class="last-seen">Last seen: ${this.formatTimeAgo(friend.lastSeen)}</p>`
                    }
                </div>
                <div class="friend-actions">
                    ${friend.status === 'watching' ? 
                        `<button onclick="joinFriend('${friend.id}')" class="join-btn">Join</button>` : ''
                    }
                    <button onclick="messageFriend('${friend.id}')" class="message-btn">
                        <i class="fas fa-comment"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderNotificationsList(container) {
        container.innerHTML = this.notifications.map(notification => `
            <div class="notification-item ${notification.read ? 'read' : 'unread'}" data-id="${notification.id}">
                <div class="notification-content">
                    <p>${notification.message}</p>
                    <span class="notification-time">${this.formatTimeAgo(notification.timestamp)}</span>
                </div>
                <div class="notification-actions">
                    ${this.getNotificationActions(notification)}
                </div>
                ${!notification.read ? '<div class="unread-indicator"></div>' : ''}
            </div>
        `).join('');
    }

    getNotificationActions(notification) {
        switch (notification.type) {
            case 'friend_request':
                return `
                    <button onclick="acceptFriendRequest('${notification.data.fromUserId}', '${notification.data.fromUserName}')" 
                            class="accept-btn">Accept</button>
                    <button onclick="declineFriendRequest('${notification.id}')" 
                            class="decline-btn">Decline</button>
                `;
            case 'watch_party_invite':
                return `
                    <button onclick="joinWatchParty('${notification.data.partyId}')" 
                            class="join-btn">Join Party</button>
                    <button onclick="dismissNotification('${notification.id}')" 
                            class="dismiss-btn">Dismiss</button>
                `;
            default:
                return `
                    <button onclick="markAsRead('${notification.id}')" 
                            class="mark-read-btn">Mark as Read</button>
                `;
        }
    }

    // Utility Functions
    formatTimeAgo(timestamp) {
        const now = new Date();
        const diff = now - new Date(timestamp);
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    }

    showNotification(message, type = 'info') {
        if (window.authManager && window.authManager.showNotification) {
            window.authManager.showNotification(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }

    showLoginPrompt() {
        this.showNotification('Please log in to use social features', 'warning');
        if (window.openLoginModal) {
            window.openLoginModal();
        }
    }

    setupEventListeners() {
        // Initialize notification system when page loads
        this.initializeNotifications();
    }

    initializeNotifications() {
        // Create notification badge in navbar if it doesn't exist
        const navbar = document.querySelector('.nav-actions');
        if (navbar && !document.getElementById('notification-badge')) {
            const notificationBtn = document.createElement('button');
            notificationBtn.className = 'notification-btn';
            notificationBtn.innerHTML = `
                <i class="fas fa-bell"></i>
                <span id="notification-badge" class="notification-badge">0</span>
            `;
            notificationBtn.onclick = () => this.toggleNotificationPanel();
            
            navbar.insertBefore(notificationBtn, navbar.firstChild);
            this.updateNotificationDisplay();
        }
    }

    toggleNotificationPanel() {
        let panel = document.getElementById('notification-panel');
        
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'notification-panel';
            panel.className = 'notification-panel';
            panel.innerHTML = `
                <div class="notification-header">
                    <h3>Notifications</h3>
                    <button onclick="markAllAsRead()" class="mark-all-read-btn">Mark all as read</button>
                </div>
                <div id="notifications-list" class="notifications-list">
                    <!-- Notifications will be populated here -->
                </div>
            `;
            document.body.appendChild(panel);
        }
        
        panel.classList.toggle('active');
        if (panel.classList.contains('active')) {
            this.updateNotificationDisplay();
        }
    }
}

// Global social functions
function acceptFriendRequest(fromUserId, fromUserName) {
    if (window.socialManager) {
        window.socialManager.acceptFriendRequest(fromUserId, fromUserName);
    }
}

function declineFriendRequest(notificationId) {
    if (window.socialManager) {
        window.socialManager.notifications = window.socialManager.notifications.filter(n => n.id !== notificationId);
        window.socialManager.updateNotificationDisplay();
        window.socialManager.showNotification('Friend request declined', 'info');
    }
}

function joinWatchParty(partyId) {
    if (window.socialManager) {
        window.socialManager.joinWatchParty(partyId);
    }
}

function joinWatchPartyNow(partyId) {
    if (window.socialManager) {
        window.socialManager.joinWatchParty(partyId);
        // Redirect to watch party page
        window.location.href = `watch-party.html?id=${partyId}`;
    }
}

function dismissNotification(element) {
    if (typeof element === 'string') {
        // Called with notification ID
        const notificationId = element;
        if (window.socialManager) {
            window.socialManager.notifications = window.socialManager.notifications.filter(n => n.id !== notificationId);
            window.socialManager.updateNotificationDisplay();
        }
    } else {
        // Called with DOM element
        element.closest('.watch-party-notification').remove();
    }
}

function markAsRead(notificationId) {
    if (window.socialManager) {
        window.socialManager.markNotificationAsRead(notificationId);
    }
}

function markAllAsRead() {
    if (window.socialManager) {
        window.socialManager.notifications.forEach(n => n.read = true);
        window.socialManager.updateNotificationDisplay();
    }
}

function joinFriend(friendId) {
    if (window.socialManager) {
        const friend = window.socialManager.friends.find(f => f.id === friendId);
        if (friend && friend.currentlyWatching) {
            window.socialManager.showNotification(`Joining ${friend.name} to watch ${friend.currentlyWatching}`, 'success');
            // In real app, this would redirect to the episode they're watching
        }
    }
}

function messageFriend(friendId) {
    if (window.socialManager) {
        window.socialManager.showNotification('Direct messaging coming soon!', 'info');
    }
}

// Initialize social manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.socialManager = new SocialManager();
});