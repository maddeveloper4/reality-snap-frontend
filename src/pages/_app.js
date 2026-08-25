import '@/styles/globals.css';
import { Inter } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { AuthProvider } from '@/context/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster, ToastBar, toast } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import SideRail from '@/components/layout/SideRail';
import MobileTabBar from '@/components/layout/MobileTabBar';
import Footer from '@/components/layout/Footer';
import CookieConsent from '@/components/layout/CookieConsent';
import FloatingChatWidget from '@/components/chat/FloatingChatWidget';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

// UI typeface — Inter (per 05 Jun meeting). Was Poppins (Domain F37 Bolton stand-in).
const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const noLayoutRoutes = ['/auth/login', '/auth/register', '/auth/forgot-password'];
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const isNoLayout = noLayoutRoutes.includes(router.pathname);
  const isCustomLayout = router.pathname.startsWith('/admin') || router.pathname.startsWith('/vendor/') || router.pathname === '/vendor';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <LanguageProvider>
        <AuthProvider>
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
            {isNoLayout ? (
              <Component {...pageProps} />
            ) : isCustomLayout ? (
              <Component {...pageProps} />
            ) : (
              <div className="min-h-screen flex flex-col bg-[var(--background)]">
                <Navbar />
                <div className="flex flex-1 min-h-0">
<<<<<<< Updated upstream
                  {mounted && !isCustomLayout && <SideRail />}
                  {/* pb clears the fixed mobile tab bar; lg+ uses the side rail instead */}
=======
                  {mounted && !isCustomLayout && !isDashboard && (
                    <>
                      <SideRail />
                      {/* Placeholder to prevent layout shift since SideRail is fixed */}
                      <div className="hidden lg:block w-20 shrink-0"></div>
                    </>
                  )}
                  {mounted && isDashboard && <DashboardSidebar />}
                  {/* pb clears the fixed mobile tab bar; md+ uses the side rail instead */}
>>>>>>> Stashed changes
                  <div className="flex-1 flex flex-col min-w-0">
                    <main className="flex-1 pb-16 lg:pb-0">
                      <Component {...pageProps} />
                    </main>
                    {!isCustomLayout && <Footer />}
                  </div>
                </div>
              </div>
            )}
            {!isCustomLayout && <MobileTabBar />}
            <CookieConsent />
            {mounted && <FloatingChatWidget />}
          </div>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
    </GoogleOAuthProvider>
  );
}
