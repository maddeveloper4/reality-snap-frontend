import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SidebarNav from '@/components/vendor/SidebarNav';

import { useAuth } from '@/context/AuthContext';
/**
 * Vendor layout with a sidebar navigation.
 * Wraps page content and provides a consistent header/footer.
 */
export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading, checkAuth } = useAuth();

  useEffect(() => {
    if (loading) {
      // Trigger auth check once on mount
      checkAuth();
      return;
    }
    if (!user) {
      router.replace('/vendor/auth/login');
    }
  }, [router, user, loading, checkAuth]);
  const handleLogout = () => {
    // Clear auth tokens (simple client‑side logout)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    }
    router.push('/vendor/auth/login');
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-50 to-slate-50 dark:from-ink-900 dark:to-ink-950">
      {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 bg-white dark:bg-ink-800 backdrop-blur-md p-6 border-r border-indigo-100/50 dark:border-white/5 shadow-xl shadow-indigo-100/20 dark:shadow-none relative z-20 block">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 mb-6">Vendor Portal</h2>
        <SidebarNav onLogout={handleLogout} />
      </aside>

      {/* Main content */}
        <main className="flex-1 pt-0 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
