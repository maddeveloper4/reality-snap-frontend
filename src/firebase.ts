import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getMessaging, type Messaging } from "firebase/messaging";


// Firebase config — NEXT_PUBLIC_ vars with hardcoded fallbacks.
// These are safe to expose client-side (they are not secret keys).
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyDUDWG4l5Mn7udIhWFiQ5IomwfRsKODd6w",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "reality-snap-95b8a.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "reality-snap-95b8a",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "reality-snap-95b8a.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "630031368208",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "1:630031368208:web:5ba73cc23b016007ab0a95",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ?? "G-2Y6X35MRYZ",
};

// Initialize Firebase (prevent duplicate initialization in Next.js dev mode)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// Analytics is browser-only; guard against SSR
let analytics;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

// Messaging is browser-only
let messaging: Messaging | null = null;
if (typeof window !== "undefined") {
  messaging = getMessaging(app);
}

export { app, auth, db, analytics, messaging };
