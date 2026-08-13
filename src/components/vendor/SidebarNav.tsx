import Link from 'next/link';
import React from 'react';

interface SidebarNavProps {
  onLogout: () => void;
}

const SidebarNav: React.FC<SidebarNavProps> = ({ onLogout }) => {
  return (
    <nav className="space-y-2">
      <Link
        href="/vendor/dashboard"
        className="block py-2.5 px-4 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 text-ink-700 dark:text-slate-300 transition-all font-medium"
      >
        Dashboard
      </Link>
      <Link
        href="/vendor/listings"
        className="block py-2.5 px-4 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 text-ink-700 dark:text-slate-300 transition-all font-medium"
      >
        My Listings
      </Link>
      <Link
        href="/vendor/listings/create"
        className="block py-2.5 px-4 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 text-ink-700 dark:text-slate-300 transition-all font-medium"
      >
        Create Listing
      </Link>
      <Link
        href="/vendor/verification"
        className="block py-2.5 px-4 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 text-ink-700 dark:text-slate-300 transition-all font-medium"
      >
        Verification
      </Link>
      <div className="pt-4 mt-4 border-t border-indigo-100/50 dark:border-white/10">
        <button
          onClick={onLogout}
          className="w-full text-left py-2.5 px-4 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 text-ink-700 dark:text-slate-300 transition-all font-medium"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default SidebarNav;
