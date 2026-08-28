'use client';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { FiSearch, FiCompass, FiHeart, FiMapPin, FiBookOpen, FiShield } from 'react-icons/fi';
import { FaGavel } from 'react-icons/fa';

/**
 * Dynamic left-side vertical icon navigation
 * Sits beside the scrolling content on lg+ screens; on mobile the top Navbar's
 * hamburger menu covers the same destinations, so the rail is hidden there.
 */
export function getRailItems(user) {
  const role = user?.role || 'buyer';

  const defaultItems = [
    { href: '/properties', label: 'Search', icon: FiSearch },
    { href: '/projects', label: 'Explore Projects', icon: FiCompass },
    { href: '/auction', label: 'Auction', icon: FaGavel },
    { href: '/saved', label: 'Favorites', icon: FiHeart },
    { href: '/properties?view=map', label: 'Maps', icon: FiMapPin },
    { href: '/magazine', label: 'Magazine', icon: FiBookOpen },
  ];

  if (['admin', 'moderator', 'content_manager'].includes(role)) {
    return [
      { href: '/properties', label: 'Search', icon: FiSearch },
      { href: '/projects', label: 'Explore Projects', icon: FiCompass },
      { href: '/auction', label: 'Auction', icon: FaGavel },
      { href: '/properties?view=map', label: 'Maps', icon: FiMapPin },
      { href: '/magazine', label: 'Magazine', icon: FiBookOpen },
      { href: '/admin', label: 'Admin', icon: FiShield },
      { href: '/auction', label: 'Auction', icon: FaGavel },
    ];
  }

  if (['owner', 'agent'].includes(role)) {
    return [
      { href: '/dashboard', label: 'Dashboard', icon: FiSearch },
      { href: '/dashboard/listings', label: 'Properties', icon: FiCompass },
      { href: '/dashboard/leads', label: 'Leads', icon: FiHeart },
      { href: '/properties?view=map', label: 'Maps', icon: FiMapPin },
      { href: '/magazine', label: 'Magazine', icon: FiBookOpen },
      { href: '/auction', label: 'Auction', icon: FaGavel },
    ];
  }

  if (role === 'builder') {
    return [
      { href: '/dashboard', label: 'Dashboard', icon: FiSearch },
      { href: '/dashboard/projects', label: 'Projects', icon: FiCompass },
      { href: '/dashboard/leads', label: 'Leads', icon: FiHeart },
      { href: '/properties?view=map', label: 'Maps', icon: FiMapPin },
      { href: '/magazine', label: 'Magazine', icon: FiBookOpen },
      { href: '/auction', label: 'Auction', icon: FaGavel },
    ];
  }

  if (role === 'vendor') {
    return [
      { href: '/dashboard', label: 'Dashboard', icon: FiSearch },
      { href: '/dashboard/vendor-listings', label: 'Services', icon: FiCompass },
      { href: '/dashboard/leads', label: 'Inquiries', icon: FiHeart },
      { href: '/magazine', label: 'Magazine', icon: FiBookOpen },
      { href: '/auction', label: 'Auction', icon: FaGavel },
    ];
  }

  return defaultItems;
}

export default function SideRail() {
  const router = useRouter();
  const { user } = useAuth();
  
  const items = getRailItems(user);

  return (
    <aside
      aria-label="Quick navigation"
      className="hidden lg:flex w-20 flex-col items-center gap-2 border-r border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-md pt-0 pb-24 z-50 shrink-0 fixed left-0 top-[64px] h-[calc(100vh-64px)] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
    >
      {items.map(({ href, label, icon: Icon }) => {
        const active = router.asPath === href || router.pathname === href || (href === '/admin' && router.pathname.startsWith('/admin'));
        return (
          <Link
            key={label}
            href={href}
            title={label}
            aria-current={active ? 'page' : undefined}
            className={`group flex flex-col items-center gap-1.5 w-full px-1 py-2.5 text-[10px] font-medium leading-tight text-center transition-colors ${
              active
                ? 'text-brand-600 dark:text-brand-400'
                : 'text-ink-400 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400'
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
            {label}
          </Link>
        );
      })}
    </aside>
  );
}
