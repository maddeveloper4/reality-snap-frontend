import { useEffect, useRef } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { messaging } from '@/firebase';
import toast from 'react-hot-toast';

const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;

/**
 * useFCM — registers the service worker, requests notification permission,
 * retrieves the FCM device token, and listens for foreground push messages.
 *
 * @param onToken  Called with the FCM token once obtained. Use this to send
 *                 the token to your backend so it can target this device.
 * @param enabled  Pass `true` only when a user is logged in.
 */
export function useFCM(onToken?: (token: string) => void, enabled = false) {
  const tokenSentRef = useRef(false);

  useEffect(() => {
    if (!enabled || !messaging || typeof window === 'undefined') return;
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return;

    let isMounted = true;
    let unsubscribe: (() => void) | undefined;

    const init = async () => {
      try {
        // Register the Firebase service worker
        const registration = await navigator.serviceWorker.register(
          '/firebase-messaging-sw.js',
          { scope: '/' }
        );

        // Request notification permission
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          console.warn('[FCM] Notification permission denied.');
          return;
        }

        // Get the FCM device token
        if (!tokenSentRef.current) {
          if (!VAPID_KEY) {
            console.warn('[FCM] VAPID_KEY is missing. Push notifications disabled.');
            return;
          }
          let token = null;
          try {
            token = await getToken(messaging!, {
              vapidKey: VAPID_KEY,
              serviceWorkerRegistration: registration,
            });
          } catch (tokenErr: any) {
            console.warn('[FCM] Token generation failed. Firebase project might lack permissions:', tokenErr.message);
            return;
          }

          if (token) {
            tokenSentRef.current = true;
            onToken?.(token);
          } else {
            console.warn('[FCM] No token received. Check VAPID key and SW registration.');
          }
        }

        // Listen for foreground push messages and show a toast
        unsubscribe = onMessage(messaging!, (payload) => {
          const { title, body } = payload.notification ?? {};
          if (title) {
            toast(body ? `${title}: ${body}` : title, {
              icon: '🔔',
              duration: 5000,
            });
          }
        });
      } catch (err) {
        console.error('[FCM] Initialization error:', err);
      }
    };
    init().then(() => {
      if (!isMounted && unsubscribe) {
        unsubscribe();
      }
    });

    return () => {
      isMounted = false;
      unsubscribe?.();
    };
  }, [enabled, onToken]);
}
