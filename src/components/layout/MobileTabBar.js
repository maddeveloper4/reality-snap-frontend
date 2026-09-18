'use client';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getRailItems } from './SideRail';

/**
 * Mobile counterpart of <SideRail/>. The Realto reference is desktop-only, so the
 * vertical rail is re-cut as a fixed bottom tab bar below `lg` — the same
 * destinations, thumb-reachable, with a safe-area inset for notched devices.
 */


export default function MobileTabBar() {
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const tabs = getRailItems(user);
  useEffect(() => setMounted(true), []);

  return (
    <nav
      aria-label="Quick navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex flex-row justify-around w-full">
        {tabs.map(({ href, label, icon: Icon, key: itemKey }) => {
          const active = mounted && (router.asPath === href || router.pathname === href);
          return (
            <li key={label} className="flex-1 min-w-0">
              <Link
                href={href}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
                  active ? 'text-brand-600 dark:text-brand-400' : 'text-ink-400 dark:text-[#B4BFBA]'
                }`}
              >
                <Icon size={19} />
                {t(itemKey) || label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
