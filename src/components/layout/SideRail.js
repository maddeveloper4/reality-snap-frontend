'use client';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { FiSearch, FiCompass, FiHeart, FiMapPin, FiBookOpen, FiShield } from 'react-icons/fi';
import { FaGavel } from 'react-icons/fa';

/**
 * Left-side vertical icon navigation (finalized in the 05 Jun meeting).
 * Sits beside the scrolling content on lg+ screens; on mobile the top Navbar's
 * hamburger menu covers the same destinations, so the rail is hidden there.
 */
const railItems = [
  { href: '/properties', label: 'Search', icon: FiSearch },
  { href: '/projects', label: 'Explore Projects', icon: FiCompass },
  { href: '/auction', label: 'Auction', icon: FaGavel },
  { href: '/saved', label: 'Favorites', icon: FiHeart },
  { href: '/properties?view=map', label: 'Maps', icon: FiMapPin },
  { href: '/magazine', label: 'Magazine', icon: FiBookOpen },
];

export default function SideRail() {
  const router = useRouter();
  const { user } = useAuth();
  
  // Conditionally add admin panel link
  const items = [...railItems];
  if (user && ['admin', 'moderator', 'content_manager'].includes(user.role)) {
    items.push({ href: '/admin', label: 'Admin', icon: FiShield });
  }

  return (
    <aside
      aria-label="Quick navigation"
      className="hidden lg:flex flex-col items-center gap-1 sticky top-16 self-start h-[calc(100vh-4rem)] w-20 shrink-0 border-r border-[var(--border)] bg-[var(--background)] py-6 z-40"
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
              className={`grid place-items-center w-11 h-11 rounded-xl transition-colors ${
                active
                  ? 'bg-brand-50 dark:bg-brand-500/15'
                  : 'group-hover:bg-sand-100 dark:group-hover:bg-white/5'
              }`}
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
