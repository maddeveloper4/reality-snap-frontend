import Link from 'next/link';
import React from 'react';

interface SidebarNavProps {
  onLogout: () => void;
}

const SidebarNav: React.FC<SidebarNavProps> = ({ onLogout }) => {
  return (
    <nav className="space-y-2">
      <Link
        href="/dashboard"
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
      <div className="pt-3">
        <p className="px-4 mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-400 dark:text-slate-500 dark:text-slate-400">
          Additional
        </p>
        <Link
          href="/vendor/verification"
          className="block py-2.5 px-4 rounded-lg border border-emerald-200/70 bg-emerald-50/60 hover:bg-emerald-100/70 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:text-emerald-300 text-emerald-700 dark:text-emerald-300 transition-all font-medium"
        >
          Verification
        </Link>
      </div>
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
