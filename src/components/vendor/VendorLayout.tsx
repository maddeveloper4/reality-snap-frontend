import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

/**
 * Vendor layout with a sidebar navigation.
 * Wraps page content and provides a consistent header/footer.
 */
export default function VendorLayout({ children }) {
  const router = useRouter();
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
      <aside className="w-64 bg-white/80 dark:bg-ink-800/80 backdrop-blur-md p-6 border-r border-indigo-100/50 dark:border-white/5 shadow-xl shadow-indigo-100/20 dark:shadow-none">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 mb-6">Vendor Portal</h2>
        <nav className="space-y-2">
          <Link href="/vendor/dashboard">
            <a className="block py-2.5 px-4 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 text-ink-700 dark:text-slate-300 transition-all font-medium">Dashboard</a>
          </Link>
          <Link href="/vendor/listings">
            <a className="block py-2.5 px-4 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 text-ink-700 dark:text-slate-300 transition-all font-medium">My Listings</a>
          </Link>
          <Link href="/vendor/listings/create">
            <a className="block py-2.5 px-4 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 text-ink-700 dark:text-slate-300 transition-all font-medium">Create Listing</a>
          </Link>
          <Link href="/vendor/verification">
            <a className="block py-2.5 px-4 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 text-ink-700 dark:text-slate-300 transition-all font-medium">Verification</a>
          </Link>
          <div className="pt-4 mt-4 border-t border-indigo-100/50 dark:border-white/10">
            <button
              onClick={handleLogout}
              className="w-full text-left py-2.5 px-4 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 text-ink-700 dark:text-slate-300 transition-all font-medium"
            >
              Logout
            </button>
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
