import '@/styles/globals.css';
import { Inter } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { AuthProvider } from '@/context/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import SideRail from '@/components/layout/SideRail';
import MobileTabBar from '@/components/layout/MobileTabBar';
import Footer from '@/components/layout/Footer';
import CookieConsent from '@/components/layout/CookieConsent';
import Head from 'next/head';
import { useRouter } from 'next/router';

// UI typeface — Inter (per 05 Jun meeting). Was Poppins (Domain F37 Bolton stand-in).
const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const noLayoutRoutes = ['/auth/login', '/auth/register', '/auth/forgot-password'];

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const isNoLayout = noLayoutRoutes.includes(router.pathname);
  const isAdmin = router.pathname.startsWith('/admin');

  return (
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
            }} />
            {isNoLayout ? (
              <Component {...pageProps} />
            ) : (
              <div className="min-h-screen flex flex-col bg-[var(--background)]">
                {!isAdmin && <Navbar />}
                {/* Left icon rail (lg+) sits beside the scrolling content; admin keeps its own chrome */}
                <div className="flex flex-1 min-h-0">
                  {!isAdmin && <SideRail />}
                  <div className="flex-1 flex flex-col min-w-0">
                    {/* pb clears the fixed mobile tab bar; lg+ uses the side rail instead */}
                    <main className="flex-1 pb-16 lg:pb-0">
                      <Component {...pageProps} />
                    </main>
                    {!isAdmin && <Footer />}
                  </div>
                </div>
                {!isAdmin && <MobileTabBar />}
              </div>
            )}
            <CookieConsent />
          </div>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
