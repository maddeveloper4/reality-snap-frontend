'use client';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { FiSearch, FiCompass, FiShield } from 'react-icons/fi';
import AuctionIcon from '@/components/icons/AuctionIcon';
import FavoritesIcon from '@/components/icons/FavoritesIcon';
import MapsIcon from '@/components/icons/MapsIcon';
import MagazineIcon from '@/components/icons/MagazineIcon';

/**
 * Dynamic left-side vertical icon navigation
 * Sits beside the scrolling content on lg+ screens; on mobile the top Navbar's
 * hamburger menu covers the same destinations, so the rail is hidden there.
 */
export function getRailItems(user) {
  const role = user?.role || 'buyer';

  const defaultItems = [
    { href: '/properties', key: 'common.search', label: 'Search', icon: FiSearch },
    { href: '/projects', key: 'nav.projects', label: 'Explore Projects', icon: FiCompass },
    { href: '/auction', key: 'nav.auction', label: 'Auction', icon: AuctionIcon },
    { href: '/saved', key: 'nav.favorites', label: 'Favorites', icon: FavoritesIcon },
    { href: '/properties?view=map', key: 'nav.maps', label: 'Maps', icon: MapsIcon },
    { href: '/magazine', key: 'nav.magazine', label: 'Magazine', icon: MagazineIcon },
  ];

  if (['admin', 'moderator', 'content_manager'].includes(role)) {
    return [
      { href: '/properties', key: 'common.search', label: 'Search', icon: FiSearch },
      { href: '/projects', key: 'nav.projects', label: 'Explore Projects', icon: FiCompass },
      { href: '/auction', key: 'nav.auction', label: 'Auction', icon: AuctionIcon },
      { href: '/properties?view=map', key: 'nav.maps', label: 'Maps', icon: MapsIcon },
      { href: '/magazine', key: 'nav.magazine', label: 'Magazine', icon: MagazineIcon },
      { href: '/admin', key: 'nav.adminPanel', label: 'Admin', icon: FiShield },
    ];
  }

  if (['owner', 'agent'].includes(role)) {
    return [
      { href: '/dashboard', key: 'nav.dashboard', label: 'Dashboard', icon: FiSearch },
      { href: '/dashboard/listings', key: 'nav.myProperties', label: 'Properties', icon: FiCompass },
      { href: '/dashboard/leads', key: 'nav.leads', label: 'Leads', icon: FavoritesIcon },
      { href: '/properties?view=map', key: 'nav.maps', label: 'Maps', icon: MapsIcon },
      { href: '/magazine', key: 'nav.magazine', label: 'Magazine', icon: MagazineIcon },
      { href: '/auction', key: 'nav.auction', label: 'Auction', icon: AuctionIcon },
    ];
  }

  if (role === 'builder') {
    return [
      { href: '/dashboard', key: 'nav.dashboard', label: 'Dashboard', icon: FiSearch },
      { href: '/dashboard/projects', key: 'nav.myProjects', label: 'Projects', icon: FiCompass },
      { href: '/dashboard/leads', key: 'nav.leads', label: 'Leads', icon: FavoritesIcon },
      { href: '/properties?view=map', key: 'nav.maps', label: 'Maps', icon: MapsIcon },
      { href: '/magazine', key: 'nav.magazine', label: 'Magazine', icon: MagazineIcon },
      { href: '/auction', key: 'nav.auction', label: 'Auction', icon: AuctionIcon },
    ];
  }

  if (role === 'vendor') {
    return [
      { href: '/dashboard', key: 'nav.dashboard', label: 'Dashboard', icon: FiSearch },
      { href: '/dashboard/vendor-listings', key: 'nav.myServices', label: 'Services', icon: FiCompass },
      { href: '/dashboard/leads', key: 'nav.leads', label: 'Inquiries', icon: FavoritesIcon },
      { href: '/magazine', key: 'nav.magazine', label: 'Magazine', icon: MagazineIcon },
      { href: '/auction', key: 'nav.auction', label: 'Auction', icon: AuctionIcon },
    ];
  }

  return defaultItems;
}

export default function SideRail() {
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();
  
  const items = getRailItems(user);

  return (
    <aside
      className="hidden lg:flex w-[78px] flex-col items-center bg-[var(--background)]/90 backdrop-blur-md pt-6 pb-6 z-40 shrink-0 fixed left-0 top-[100px] h-[calc(100vh-100px)] overflow-hidden border-r border-[var(--border)]"
    >
      <div className="flex flex-col items-center gap-2 w-full h-full pt-2">
        {items.map(({ href, label, icon: Icon, key: itemKey }) => {
          const active = router.asPath === href || router.pathname === href || (href === '/admin' && router.pathname.startsWith('/admin'));
          return (
            <Link
              key={label}
              href={href}
              title={label}
              aria-current={active ? 'page' : undefined}
              className={`group flex flex-col items-center justify-center gap-1.5 w-full py-2 text-[11px] font-medium leading-tight text-center transition-colors capitalize ${
                active
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400'
              }`}
            >
              <span
                className={`grid place-items-center w-11 h-11 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                  active
                    ? 'bg-brand-50 dark:bg-brand-500/15'
                    : 'group-hover:bg-sand-100 dark:group-hover:bg-white dark:bg-slate-900/5'
                } group-hover:-translate-y-1`}
              >
                <Icon size={20} />
              </span>
              {t(itemKey) || label}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
