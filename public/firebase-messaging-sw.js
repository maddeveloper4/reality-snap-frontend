// Scripts for firebase and firebase messaging
importScripts('https://www.gstatic.com/firebasejs/10.8.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.1/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing the generated config
const firebaseConfig = {
  apiKey: "AIzaSyDUDWG4l5Mn7udIhWFiQ5IomwfRsKODd6w",
  authDomain: "reality-snap-95b8a.firebaseapp.com",
  projectId: "reality-snap-95b8a",
  storageBucket: "reality-snap-95b8a.firebasestorage.app",
  messagingSenderId: "630031368208",
  appId: "1:630031368208:web:5ba73cc23b016007ab0a95",
  measurementId: "G-2Y6X35MRYZ"
};

firebase.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase.messaging();

// Optional: customize background notifications here
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification?.title || 'New Message';
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: '/favicon.ico'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
