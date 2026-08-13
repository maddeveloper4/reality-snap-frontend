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
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-ink-800 p-6 border-r border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-ink-900 dark:text-white mb-6">Vendor Panel</h2>
        <nav className="space-y-2">
          <Link href="/vendor/dashboard">
            <a className="block py-2 px-3 rounded hover:bg-gray-100 dark:hover:bg-ink-700 text-ink-800 dark:text-gray-200">Dashboard</a>
          </Link>
          <Link href="/vendor/listings">
            <a className="block py-2 px-3 rounded hover:bg-gray-100 dark:hover:bg-ink-700 text-ink-800 dark:text-gray-200">My Listings</a>
          </Link>
          <Link href="/vendor/listings/create">
            <a className="block py-2 px-3 rounded hover:bg-gray-100 dark:hover:bg-ink-700 text-ink-800 dark:text-gray-200">Create Listing</a>
          </Link>
          <Link href="/vendor/profile/verification">
            <a className="block py-2 px-3 rounded hover:bg-gray-100 dark:hover:bg-ink-700 text-ink-800 dark:text-gray-200">Verification</a>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full text-left py-2 px-3 rounded hover:bg-gray-100 dark:hover:bg-ink-700 text-ink-800 dark:text-gray-200"
          >
            Logout
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
