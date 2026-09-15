import 'maplibre-gl/dist/maplibre-gl.css';
import '@/styles/globals.css';
import { Inter } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { AuthProvider } from '@/context/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { CompareProvider } from '@/context/CompareContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster, ToastBar, toast } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import SideRail from '@/components/layout/SideRail';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import MobileTabBar from '@/components/layout/MobileTabBar';
import Footer from '@/components/layout/Footer';
import CookieConsent from '@/components/layout/CookieConsent';
import ErrorBoundary from '@/components/layout/ErrorBoundary';
import FloatingChatWidget from '@/components/chat/FloatingChatWidget';
import CompareFloatingBar from '@/components/property/CompareFloatingBar';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState, useCallback } from 'react';
import { useFCM } from '@/hooks/useFCM';
import { useAuth } from '@/context/AuthContext';
import { notificationsAPI } from '@/services/api';

// UI typeface — Inter Was Poppins (Domain F37 Bolton stand-in).
const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const noLayoutRoutes = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password', '/auth/verify-email'];
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

// Initializes FCM once a user is logged in and registers the device token with the backend
function FCMInitializer() {
  const { user } = useAuth();
  const handleToken = useCallback(async (token) => {
    try {
      await notificationsAPI.registerFCMToken(token);
    } catch (err) {
      console.error('[FCM] Failed to register token with backend:', err);
    }
  }, []);
  useFCM(handleToken, !!user);
  return null;
}

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const isNoLayout = noLayoutRoutes.includes(router.pathname);
  const isMagazineViewer = router.pathname === '/magazine/[id]';
  const isCustomLayout = router.pathname.startsWith('/admin') || router.pathname.startsWith('/vendor/') || router.pathname === '/vendor' || isMagazineViewer;
  const isDashboard = router.pathname.startsWith('/dashboard') || router.pathname === '/saved-searches' || router.pathname === '/notifications';
  const isMapView = router.pathname === '/properties' && router.query.view === 'map';
  
  const [mounted, setMounted] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    setMounted(true);

    const handleStart = () => setIsNavigating(true);
    const handleComplete = () => {
      setIsNavigating(false);
      document.body.style.overflow = '';
      document.body.style.paddingRight = ''; 
    };

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
    };
  }, [router]);

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        <CompareProvider>
        <LanguageProvider>
        <AuthProvider>
          <FCMInitializer />
          <Head>
            <title>Reality Snap - Find Your Dream Property in Hyderabad</title>
            <meta name="description" content="Hyderabad's comprehensive real estate marketplace. Buy, sell, rent properties. Explore new projects, vendors, and AI-powered investment insights." />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <meta name="theme-color" content="#0e9a00" />
            <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
            <link rel="apple-touch-icon" href="/favicon.svg" />
          </Head>
          <div className={`${inter.variable} font-sans`}>
            <Toaster position="top-right" toastOptions={{
              className: 'dark:bg-slate-800 dark:text-white',
              duration: 3000,
            }}>
              {(t) => (
                <ToastBar toast={t}>
                  {({ icon, message }) => (
                    <>
                      {icon}
                      {message}
                      {t.type !== 'loading' && (
                        <button 
                          onClick={() => toast.dismiss(t.id)} 
                          className="ml-2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
                          aria-label="Close"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                      )}
                    </>
                  )}
                </ToastBar>
              )}
            </Toaster>
            <CompareFloatingBar />
            {isNoLayout ? (
              <ErrorBoundary><Component {...pageProps} /></ErrorBoundary>
            ) : isCustomLayout ? (
              <div className="flex flex-col min-h-screen">
                <div className="flex-1">
                  <ErrorBoundary><Component {...pageProps} /></ErrorBoundary>
                </div>
                {/* <Footer /> */}
              </div>
            ) : (
              <div className={`${isDashboard ? 'h-screen overflow-hidden' : 'min-h-screen'} flex flex-col bg-[var(--background)]`}>
                <Navbar />
                <div className="flex flex-1 min-h-0">
                  {mounted && !isCustomLayout && !isDashboard && (
                    <>
                      <SideRail />
                      {/* Placeholder to prevent layout shift since SideRail is fixed */}
                      <div className="hidden lg:block w-[78px] shrink-0"></div>
                    </>
                  )}
                  {mounted && isDashboard && <DashboardSidebar />}
                  {/* pb clears the fixed mobile tab bar; lg+ uses the side rail instead */}
                  <div className={`flex-1 flex flex-col min-w-0 ${isDashboard ? 'overflow-hidden' : ''}`}>
                    <main className={`flex-1 ${isDashboard ? 'overflow-y-auto' : ''} pb-16 md:pb-0 transition-opacity duration-300 ease-out ${isNavigating ? 'opacity-60' : 'opacity-100'}`}>
                      <ErrorBoundary><Component {...pageProps} /></ErrorBoundary>
                    </main>
                  </div>
                </div>
                {!isCustomLayout && !isDashboard && router.pathname !== '/properties' && router.pathname !== '/profile' && <Footer />}
              </div>
            )}
            {!isCustomLayout && <MobileTabBar />}
            <CookieConsent />
            {mounted && !isMagazineViewer && <FloatingChatWidget />}
          </div>
        </AuthProvider>
        </LanguageProvider>
        </CompareProvider>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}
