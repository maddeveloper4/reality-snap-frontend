'use client';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { FiSearch, FiHeart, FiMapPin, FiBookOpen } from 'react-icons/fi';
import { FaGavel } from 'react-icons/fa';

/**
 * Mobile counterpart of <SideRail/>. The Realto reference is desktop-only, so the
 * vertical rail is re-cut as a fixed bottom tab bar below `lg` — the same
 * destinations, thumb-reachable, with a safe-area inset for notched devices.
 */
const tabs = [
  { href: '/properties', label: 'Search', icon: FiSearch },
  { href: '/auction', label: 'Auction', icon: FaGavel },
  { href: '/saved', label: 'Saved', icon: FiHeart },
  { href: '/properties?view=map', label: 'Maps', icon: FiMapPin },
  { href: '/magazine', label: 'Magazine', icon: FiBookOpen },
];

export default function MobileTabBar() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <nav
      aria-label="Quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-5">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = mounted && (router.asPath === href || router.pathname === href);
          return (
            <li key={label}>
              <Link
                href={href}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
                  active ? 'text-brand-600 dark:text-brand-400' : 'text-ink-400 dark:text-slate-400'
                }`}
              >
                <Icon size={19} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
