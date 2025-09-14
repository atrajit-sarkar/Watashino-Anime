// Social Features Manager
class SocialManager {
    constructor() {
        this.friends = [];
        this.watchParties = [];
        this.notifications = [];
        this.currentUser = null;
        this.init();
    }

    init() {
        this.loadUserData();
        this.setupEventListeners();
        this.initializeNotifications();
        this.checkForWatchParties();
    }

    loadUserData() {
        if (window.authManager && window.authManager.isLoggedIn()) {
            this.currentUser = window.authManager.getUserProfile();
            this.loadFriends();
            this.loadWatchParties();
            this.loadNotifications();
        }
    }

    // Friend System
    async sendFriendRequest(userId, userName) {
        if (!this.currentUser) {
            this.showLoginPrompt();
            return;
        }

        try {
            // Mock Firebase operation
            const friendRequest = {
                from: this.currentUser.uid,
                to: userId,
                fromName: this.currentUser.displayName,
                toName: userName,
                timestamp: new Date(),
                status: 'pending'
            };

            // In real app, save to Firebase
            console.log('Sending friend request:', friendRequest);
            
            this.showNotification(`Friend request sent to ${userName}!`, 'success');
            
            // Add to notifications for the recipient (mock)
            this.addNotification(userId, {
                type: 'friend_request',
                message: `${this.currentUser.displayName} sent you a friend request`,
                timestamp: new Date(),
                data: { fromUserId: this.currentUser.uid }
            });

        } catch (error) {
            console.error('Error sending friend request:', error);
            this.showNotification('Failed to send friend request', 'error');
        }
    }

    async acceptFriendRequest(fromUserId, fromUserName) {
        try {
            // Add to friends list
            this.friends.push({
                id: fromUserId,
                name: fromUserName,
                avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&h=50&fit=crop&crop=face&seed=${fromUserId}`,
                status: 'online',
                lastSeen: new Date()
            });

            this.showNotification(`You are now friends with ${fromUserName}!`, 'success');
            this.updateFriendsDisplay();
            
            // Remove the notification
            this.removeNotificationByType('friend_request', fromUserId);
            
        } catch (error) {
            console.error('Error accepting friend request:', error);
        }
    }

    loadFriends() {
        // Mock friends data
        this.friends = [
            {
                id: 'friend1',
                name: 'AnimeNinja',
                avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&h=50&fit=crop&crop=face',
                status: 'online',
                lastSeen: new Date(),
                currentlyWatching: 'Demon Slayer Episode 12'
            },
            {
                id: 'friend2',
                name: 'OtakuQueen',
                avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b740?w=50&h=50&fit=crop&crop=face',
                status: 'watching',
                lastSeen: new Date(Date.now() - 300000), // 5 minutes ago
                currentlyWatching: 'Attack on Titan Episode 5'
            },
            {
                id: 'friend3',
                name: 'MangaReader99',
                avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face',
                status: 'offline',
                lastSeen: new Date(Date.now() - 3600000), // 1 hour ago
                currentlyWatching: null
            }
        ];
    }

    // Watch Party System
    async createWatchParty(animeTitle, episodeNumber, scheduledTime) {
        if (!this.currentUser) {
            this.showLoginPrompt();
            return;
        }

        const watchParty = {
            id: `party_${Date.now()}`,
            host: this.currentUser.uid,
            hostName: this.currentUser.displayName,
            anime: animeTitle,
            episode: episodeNumber,
            scheduledTime: scheduledTime,
            participants: [this.currentUser.uid],
            chatMessages: [],
            status: 'scheduled',
            created: new Date()
        };

        this.watchParties.push(watchParty);
        this.showNotification('Watch party created! Invite your friends!', 'success');
        
        return watchParty.id;
    }

    async joinWatchParty(partyId) {
        const party = this.watchParties.find(p => p.id === partyId);
        if (party && !party.participants.includes(this.currentUser.uid)) {
            party.participants.push(this.currentUser.uid);
            this.showNotification(`Joined watch party for ${party.anime}!`, 'success');
            
            // Notify host
            this.addNotification(party.host, {
                type: 'watch_party_join',
                message: `${this.currentUser.displayName} joined your watch party for ${party.anime}`,
                timestamp: new Date(),
                data: { partyId: partyId }
            });
        }
    }

    async inviteToWatchParty(partyId, friendId, friendName) {
        this.addNotification(friendId, {
            type: 'watch_party_invite',
            message: `${this.currentUser.displayName} invited you to watch party`,
            timestamp: new Date(),
            data: { partyId: partyId }
        });

        this.showNotification(`Invited ${friendName} to watch party!`, 'success');
    }

    loadWatchParties() {
        // Mock watch parties
        this.watchParties = [
            {
                id: 'party_1',
                host: 'friend1',
                hostName: 'AnimeNinja',
                anime: 'Demon Slayer',
                episode: 12,
                scheduledTime: new Date(Date.now() + 3600000), // 1 hour from now
                participants: ['friend1', 'user123'],
                status: 'scheduled'
            }
        ];
    }

    checkForWatchParties() {
        // Check for upcoming watch parties
        const upcomingParties = this.watchParties.filter(party => {
            const timeDiff = party.scheduledTime - new Date();
            return timeDiff > 0 && timeDiff < 300000 && party.participants.includes(this.currentUser?.uid); // 5 minutes
        });

        upcomingParties.forEach(party => {
            this.showWatchPartyNotification(party);
        });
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
    sendChatMessage(partyId, message) {
        const party = this.watchParties.find(p => p.id === partyId);
        if (party) {
            const chatMessage = {
                id: `msg_${Date.now()}`,
                userId: this.currentUser.uid,
                userName: this.currentUser.displayName,
                message: message,
                timestamp: new Date(),
                type: 'chat'
            };
            
            party.chatMessages.push(chatMessage);
            this.broadcastToParty(partyId, 'new_message', chatMessage);
        }
    }

    sendWatchPartyAction(partyId, action, data = {}) {
        const party = this.watchParties.find(p => p.id === partyId);
        if (party) {
            const actionMessage = {
                id: `action_${Date.now()}`,
                userId: this.currentUser.uid,
                userName: this.currentUser.displayName,
                action: action,
                data: data,
                timestamp: new Date(),
                type: 'action'
            };
            
            party.chatMessages.push(actionMessage);
            this.broadcastToParty(partyId, 'party_action', actionMessage);
        }
    }

    broadcastToParty(partyId, eventType, data) {
        // In real app, this would use WebSockets or Firebase real-time
        console.log(`Broadcasting to party ${partyId}:`, eventType, data);
    }

    // Notification System
    loadNotifications() {
        // Mock notifications
        this.notifications = [
            {
                id: 'notif_1',
                type: 'friend_request',
                message: 'TokyoOtaku sent you a friend request',
                timestamp: new Date(Date.now() - 300000),
                read: false,
                data: { fromUserId: 'tokyo_otaku', fromUserName: 'TokyoOtaku' }
            },
            {
                id: 'notif_2',
                type: 'watch_party_invite',
                message: 'AnimeReviewer invited you to a watch party',
                timestamp: new Date(Date.now() - 600000),
                read: false,
                data: { partyId: 'party_123' }
            },
            {
                id: 'notif_3',
                type: 'episode_release',
                message: 'New episode of Demon Slayer is now available!',
                timestamp: new Date(Date.now() - 1800000),
                read: true,
                data: { animeTitle: 'Demon Slayer', episode: 13 }
            }
        ];
    }

    addNotification(userId, notification) {
        // In real app, this would save to Firebase for the specific user
        if (userId === this.currentUser?.uid) {
            this.notifications.unshift({
                id: `notif_${Date.now()}`,
                ...notification,
                read: false
            });
            this.updateNotificationDisplay();
        }
    }

    markNotificationAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            this.updateNotificationDisplay();
        }
    }

    removeNotificationByType(type, relatedUserId) {
        this.notifications = this.notifications.filter(n => 
            !(n.type === type && n.data.fromUserId === relatedUserId)
        );
        this.updateNotificationDisplay();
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