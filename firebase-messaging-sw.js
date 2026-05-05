// firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyBspjmgXHREXHciKYyunLwPdBnuQhepj1U",
    authDomain: "altibex-19bc2.firebaseapp.com",
    databaseURL: "https://altibex-19bc2-default-rtdb.firebaseio.com/",
    projectId: "altibex-19bc2",
    messagingSenderId: "677671233398",
    appId: "1:677671233398:web:8b38860b819864d2123c57"
});

const messaging = firebase.messaging();

// Track shown notifications to prevent duplicates
const shownNotifications = new Map();

messaging.onBackgroundMessage((payload) => {
    console.log('📱 Background notification:', payload);
    
    const messageId = payload.messageId || payload.collapseKey;
    const currentTime = Date.now();
    
    // Clean up old entries (older than 10 seconds)
    for (const [id, timestamp] of shownNotifications.entries()) {
        if (currentTime - timestamp > 10000) {
            shownNotifications.delete(id);
        }
    }
    
    // Prevent duplicate within 10 seconds
    if (messageId && shownNotifications.has(messageId)) {
        console.log('Duplicate background notification ignored');
        return;
    }
    
    if (messageId) {
        shownNotifications.set(messageId, currentTime);
    }
    
    const title = payload.notification?.title || 'MT5 Bot Update';
    const options = {
        body: payload.notification?.body || 'A trading level has been updated',
        icon: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect width="100" height="100" fill="%2300b894"/%3E%3Ctext x="50" y="67" font-size="50" text-anchor="middle" fill="white"%3E🔔%3C/text%3E%3C/svg%3E',
        badge: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect width="100" height="100" fill="%2300b894"/%3E%3C/svg%3E',
        vibrate: [200, 100, 200],
        requireInteraction: true,
        tag: messageId || 'mt5-update',
        renotify: false,
        data: { clickAction: '/' }
    };
    
    self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(clients.openWindow('/'));
});