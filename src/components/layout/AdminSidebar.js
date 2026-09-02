'use client';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  FiUsers, FiShield, FiDollarSign, FiTrendingUp, FiBarChart2, FiFileText,
  FiPackage, FiSettings, FiLogOut, FiHome, FiGrid, FiBriefcase, FiLayers,
  FiMail, FiActivity, FiHelpCircle, FiAward, FiList, FiMessageSquare, FiHardDrive
} from 'react-icons/fi';

/**
 * Single source of truth for admin navigation.
 *
 * Previously each of the admin pages carried its own copy of this list and its
 * own <aside>, so adding a screen meant editing every file and mobile got no
 * navigation at all (the sidebar was `hidden lg:block`). This component owns
 * both the desktop rail and a scrollable mobile bar.
 */
export function getAdminLinks(role) {
  if (role === 'moderator') {
    return [
      { href: '/admin', label: 'Dashboard', icon: FiBarChart2 },
      { href: '/admin/moderation', label: 'Moderation Queue', icon: FiShield },
    ];
  }

  if (role === 'content_manager') {
    return [
      { href: '/admin', label: 'Dashboard', icon: FiBarChart2 },
      { href: '/admin/magazine', label: 'Magazine CMS', icon: FiFileText },
    ];
  }

  return [
    { href: '/admin', label: 'Dashboard', icon: FiBarChart2 },
    { href: '/admin/users', label: 'Users', icon: FiUsers },
    { href: '/admin/roles', label: 'Roles & Permissions', icon: FiShield },
    { href: '/admin/properties', label: 'Properties', icon: FiHome },
    { href: '/admin/projects', label: 'Projects', icon: FiPackage },
    { href: '/admin/builders', label: 'Builders', icon: FiBriefcase },
    { href: '/admin/vendors', label: 'Vendors', icon: FiLayers },
    { href: '/admin/moderation', label: 'Moderation Queue', icon: FiShield },
    { href: '/admin/kyc', label: 'KYC Verification', icon: FiAward },
    { href: '/admin/auctions', label: 'Auctions', icon: FiDollarSign },
    { href: '/auction/create', label: 'Create Auction', icon: FiDollarSign },
    { href: '/admin/revenue', label: 'Revenue', icon: FiTrendingUp },
    { href: '/admin/subscriptions', label: 'Subscriptions', icon: FiList },
    { href: '/admin/analytics', label: 'Analytics', icon: FiActivity },

    { href: '/admin/magazine', label: 'Magazine CMS', icon: FiFileText },
    { href: '/admin/newsletter', label: 'Newsletter', icon: FiMail },
    { href: '/admin/support', label: 'Support Tickets', icon: FiHelpCircle },
    { href: '/admin/audit-logs', label: 'Audit Logs', icon: FiActivity },
    { href: '/admin/backups', label: 'Backups', icon: FiHardDrive },
    { href: '/admin/settings', label: 'Platform Settings', icon: FiSettings },
  ];
}

export default function AdminSidebar() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const { t } = useLanguage();
  const isActive = (href) => router.pathname === href;

  if (!user) return null;

  const adminLinks = getAdminLinks(user.role);

  return (
    <>
      {/* Desktop rail */}
      <aside className="w-64 shrink-0 h-[calc(100vh-64px)] sticky top-16 overflow-y-auto bg-white dark:bg-ink-900 border-r border-ink-100 dark:border-white/10 p-4 hidden lg:block">
        <h2 className="text-xs font-semibold text-ink-300 uppercase tracking-wider mb-3 px-3">{t('Admin Panel')}</h2>
        <nav className="space-y-1">
          {adminLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                isActive(href)
                  ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400'
                  : 'text-ink-600 dark:text-slate-300 hover:bg-ink-50 dark:hover:bg-white dark:bg-slate-900/5'
              }`}
            >
              <span className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1">
                <Icon size={16} />
              </span> 
              {t(label)}
            </Link>
          ))}
        </nav>
        <button
          onClick={logout}
          className="group flex items-center gap-3 px-3 py-2.5 mt-4 text-sm font-medium text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-500/10 rounded-lg w-full"
        >
          <span className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1">
            <FiLogOut size={18} />
          </span> 
          {t('nav.logout')}
        </button>
      </aside>

      {/* Mobile bar — admin had no navigation at all below lg */}
      <nav
        aria-label="Admin sections"
        className="lg:hidden sticky top-16 z-30 flex gap-2 overflow-x-auto scrollbar-hide border-b border-ink-100 dark:border-white/10 bg-[var(--background)]/95 backdrop-blur px-3 py-2"
      >
        {adminLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? 'page' : undefined}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              isActive(href)
                ? 'bg-brand-500 text-white'
                : 'bg-ink-50 dark:bg-white dark:bg-slate-900/5 text-ink-600 dark:text-slate-300'
            }`}
          >
            <Icon size={13} /> {t(label)}
          </Link>
        ))}
      </nav>
    </>
  );
}
