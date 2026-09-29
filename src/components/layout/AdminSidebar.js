'use client';
import { Users, Shield, DollarSign, TrendingUp, BarChart2, FileText, Package, Settings, LogOut, Home, Grid, Briefcase, Layers, Mail, Activity, HelpCircle, Award, List, MessageSquare, HardDrive, Megaphone } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

/**
 * Single source of truth for admin navigation.
 *
 * Previously each of the admin pages carried its own copy of this list and its
 * own <aside>, so adding a screen meant editing every file and mobile got no
 * navigation at all (the sidebar was `hidden lg:block`). This component owns
 * both the desktop rail and a scrollable mobile bar.
 */
import { hasPermission } from '@/utils/rbac';

export function getAdminLinks(user) {
  const links = [
    { href: '/admin', label: 'Dashboard', icon: BarChart2 }
  ];

  if (hasPermission(user, 'users:read')) {
    links.push({ href: '/admin/users', label: 'Users', icon: Users });
  }
  if (hasPermission(user, 'roles:read')) {
    links.push({ href: '/admin/roles', label: 'Roles & Permissions', icon: Shield });
  }
  if (hasPermission(user, 'properties:read')) {
    links.push({ href: '/admin/properties', label: 'Properties', icon: Home });
  }
  if (hasPermission(user, 'projects:read')) {
    links.push({ href: '/admin/projects', label: 'Projects', icon: Package });
  }
  if (hasPermission(user, 'users:read')) { // Assuming builder/vendor management falls under users, or add specific ones
    links.push({ href: '/admin/builders', label: 'Builders', icon: Briefcase });
    links.push({ href: '/admin/vendors', label: 'Vendors', icon: Layers });
  }
  if (hasPermission(user, 'properties:read') || hasPermission(user, 'users:read')) {
    links.push({ href: '/admin/leads', label: 'Leads', icon: MessageSquare });
  }
  if (hasPermission(user, 'moderation:reviewQueue')) {
    links.push({ href: '/admin/moderation', label: 'Moderation Queue', icon: Shield });
  }
  if (hasPermission(user, 'kyc:view')) {
    links.push({ href: '/admin/kyc', label: 'KYC Verification', icon: Award });
  }
  if (hasPermission(user, 'finance:viewRevenue')) {
    links.push({ href: '/admin/auctions', label: 'Auctions', icon: DollarSign });
    links.push({ href: '/auction/create', label: 'Create Auction', icon: DollarSign });
    links.push({ href: '/admin/revenue', label: 'Revenue', icon: TrendingUp });
    links.push({ href: '/admin/subscriptions', label: 'Subscriptions', icon: List });
  }
  if (hasPermission(user, 'system:analytics') || user.role === 'admin') {
    links.push({ href: '/admin/analytics', label: 'Analytics', icon: Activity });
  }
  if (hasPermission(user, 'content:manageArticles')) {
    links.push({ href: '/admin/magazine', label: 'Magazine CMS', icon: FileText });
  }
  if (hasPermission(user, 'content:manageBanners')) {
    links.push({ href: '/admin/newsletter', label: 'Newsletter', icon: Mail });
    links.push({ href: '/admin/ads', label: 'Advertisement Management', icon: Megaphone });
    links.push({ href: '/admin/ads?type=banner', label: 'Banner Advertisements', isSubItem: true });
    links.push({ href: '/admin/ads?type=property', label: 'Sponsored Properties', isSubItem: true });
    links.push({ href: '/admin/ads?type=project', label: 'Promotional Campaigns', isSubItem: true });
    links.push({ href: '/admin/ads?type=builder', label: 'Featured Listings', isSubItem: true });
  }
  if (hasPermission(user, 'support:viewTickets')) {
    links.push({ href: '/admin/support', label: 'Support Tickets', icon: HelpCircle });
  }
  if (hasPermission(user, 'auditLogs:view')) {
    links.push({ href: '/admin/audit-logs', label: 'Audit Logs', icon: Activity });
  }
  if (user.role === 'admin') {
    links.push({ href: '/admin/backups', label: 'Backups', icon: HardDrive });
    links.push({ href: '/admin/settings', label: 'Platform Settings', icon: Settings });
  }

  return links;
}

export default function AdminSidebar() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const { t } = useLanguage();
  const isActive = (href) => router.pathname === href;

  if (!user) return null;

  const adminLinks = getAdminLinks(user);

  return (
    <>
      {/* Desktop rail */}
      <aside className="w-64 shrink-0 h-[calc(100vh-64px)] sticky top-16 overflow-y-auto bg-white dark:bg-[#14223A] border-r border-ink-100 dark:border-white/10 p-4 hidden lg:block">
        <h2 className="text-xs font-semibold text-ink-300 uppercase tracking-wider mb-3 px-3">{t('Admin Panel')}</h2>
        <nav className="space-y-1">
          {adminLinks.map(({ href, label, icon: Icon, isSubItem, tag }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              className={`group flex items-center py-2.5 rounded-lg text-sm transition ${
                isSubItem ? 'pl-9 pr-3 gap-2' : 'px-3 gap-3 font-medium'
              } ${
                isActive(href.split('?')[0]) && (!isSubItem || router.asPath === href)
                  ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400'
                  : 'text-ink-600 dark:text-[#B4BFBA] hover:bg-ink-50 dark:hover:bg-white dark:bg-[#101D33]'
              }`}
            >
              <div className="flex items-center flex-1">
                {!isSubItem && (
                  <span className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1 mr-3">
                    <Icon size={16} />
                  </span> 
                )}
                {isSubItem && (
                  <span className="text-xl leading-none mr-2 opacity-60">•</span>
                )}
                <span className={isSubItem ? 'italic' : ''}>{t(label)}</span>
              </div>
              {tag && (
                <span className="ml-auto bg-yellow-400 text-yellow-900 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                  {tag}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <button
          onClick={logout}
          className="group flex items-center gap-3 px-3 py-2.5 mt-4 text-sm font-medium text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-500/10 rounded-lg w-full"
        >
          <span className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1">
            <LogOut size={18} />
          </span> 
          {t('nav.logout')}
        </button>
      </aside>

      {/* Mobile bar — admin had no navigation at all below lg */}
      <nav
        aria-label="Admin sections"
        className="lg:hidden sticky top-16 z-30 flex gap-2 overflow-x-auto scrollbar-hide border-b border-ink-100 dark:border-white/10 bg-[var(--background)]/95 backdrop-blur px-3 py-2"
      >
        {adminLinks.map(({ href, label, icon: Icon, isSubItem, tag }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? 'page' : undefined}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition ${
              isSubItem ? 'italic font-normal' : 'font-semibold'
            } ${
              isActive(href.split('?')[0]) && (!isSubItem || router.asPath === href)
                ? 'bg-brand-500 text-white'
                : 'bg-ink-50 dark:bg-white dark:bg-[#101D33] text-ink-600 dark:text-[#B4BFBA]'
            }`}
          >
            {!isSubItem && <Icon size={13} />}
            {isSubItem && <span className="opacity-60">•</span>}
            {t(label)}
            {tag && (
              <span className="ml-1 bg-yellow-400 text-yellow-900 text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase">
                {tag}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </>
  );
}
