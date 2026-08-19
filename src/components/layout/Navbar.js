'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from 'next-themes';
import { FiMenu, FiX, FiSun, FiMoon, FiBell, FiUser, FiChevronDown, FiLogOut, FiSettings, FiLayout, FiGlobe, FiHeart, FiBookmark, FiShield } from 'react-icons/fi';
import Logo from '@/components/layout/Logo';

// Dynamic Top-bar links based on role (per the 05 Jun design draft and roles.md).
function getNavLinks(user) {
  const role = user?.role || 'buyer';
  
  if (['admin', 'moderator', 'content_manager'].includes(role)) {
    return [
      { href: '/builders', key: 'nav.builders' },
      { href: '/brokers', key: 'nav.brokers' },
      { href: '/vendors', key: 'nav.vendors' },
    ];
  }
  
  if (['owner', 'agent'].includes(role)) {
    return [
      { href: '/dashboard/listings', key: 'nav.myProperties', label: 'My Properties' },
      { href: '/dashboard/leads', key: 'nav.leads', label: 'Leads' },
    ];
  }
  
  if (role === 'builder') {
    return [
      { href: '/dashboard/projects', key: 'nav.myProjects', label: 'My Projects' },
      { href: '/dashboard/leads', key: 'nav.leads', label: 'Leads' },
    ];
  }

  if (role === 'vendor') {
    return [
      { href: '/dashboard', key: 'nav.dashboard', label: 'Dashboard' },
      { href: '/dashboard/vendor-listings', key: 'nav.myServices', label: 'My Listings' },
      { href: '/dashboard/vendor-listing', key: 'nav.createListing', label: 'Create Listing' },
      { href: '/dashboard/vendor-verification', key: 'nav.verification', label: 'Verification' },
      { href: '/dashboard/leads', key: 'nav.leads', label: 'Inquiries' },
    ];
  }
  
  // Default (buyer / guest)
  return [
    { href: '/properties?listingType=sale', key: 'nav.buy' },
    { href: '/properties?listingType=rent', key: 'nav.rent' },
    { href: '/builders', key: 'nav.builders' },
    { href: '/brokers', key: 'nav.brokers' },
    { href: '/vendors', key: 'nav.vendors' },
  ];
}

function getNavCTA(user) {
  if (!user || user.role === 'buyer' || ['admin', 'moderator', 'content_manager'].includes(user.role)) return null;
  if (['owner', 'agent'].includes(user.role)) return { href: '/dashboard/create-listing', label: 'Post Property' };
  if (user.role === 'builder') return { href: '/dashboard/project', label: 'Post Project' };
  if (user.role === 'vendor') return { href: '/dashboard/vendor-listing', label: 'Post Service' };
  return { href: '/dashboard/create-listing', label: 'Post Property' }; // fallback
}

const langLabels = { en: 'EN', te: 'తె' };

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // next-themes resolves the theme on the client only; defer theme-dependent
  // rendering until after mount to avoid a hydration mismatch.
  useEffect(() => setMounted(true), []);

  return (
    <nav className="sticky top-0 z-50 bg-[var(--background)]/85 dark:bg-ink-900/85 backdrop-blur-md border-b border-[var(--border)]">
      <div className="w-full px-4 lg:px-6">
        {/* 3-column grid keeps the logo centred (draft) while nav sits left and actions right */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center h-16 gap-3">
          {/* Left — desktop nav + mobile hamburger */}
          <div className="flex items-center gap-1 justify-self-start min-w-0">
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 rounded-lg text-ink-400 hover:bg-sand-100 dark:hover:bg-white/5" aria-label="Toggle menu">
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
            <div className="hidden lg:flex items-center gap-1">
              {getNavLinks(user).map((link) => (
                <Link key={link.href} href={link.href} className="px-3 py-2 text-sm font-medium text-ink-500 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 rounded-lg hover:bg-sand-50 dark:hover:bg-white/5 transition-colors">
                  {link.label || t(link.key)}
                </Link>
              ))}
              
              {/* Explore Mega Menu */}
              <div className="relative group">
                <Link href="/properties" className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-ink-500 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 rounded-lg hover:bg-sand-50 dark:hover:bg-white/5 transition-colors">
                  Explore <FiChevronDown size={14} className="group-hover:rotate-180 transition-transform" />
                </Link>
                <div className="absolute left-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="w-[400px] bg-white dark:bg-ink-900 rounded-xl shadow-xl border border-ink-100 dark:border-white/10 p-5 grid grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-bold text-ink-400 uppercase tracking-wider mb-3">Discover</h4>
                      <ul className="space-y-2 text-sm font-medium text-ink-700 dark:text-slate-300">
                        <li><Link href="/projects?tab=new" className="hover:text-brand-600 transition-colors block py-1">New Projects</Link></li>
                        <li><Link href="/properties?tier=featured" className="hover:text-brand-600 transition-colors block py-1">Featured Properties</Link></li>
                        <li><Link href="/magazine" className="hover:text-brand-600 transition-colors block py-1">Real Estate News</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-ink-400 uppercase tracking-wider mb-3">Trending</h4>
                      <ul className="space-y-2 text-sm font-medium text-ink-700 dark:text-slate-300">
                        <li><Link href="/builders" className="hover:text-brand-600 transition-colors block py-1">Top Builders</Link></li>
                        <li><Link href="/properties?view=map" className="hover:text-brand-600 transition-colors block py-1">Hot Locations</Link></li>
                        <li><Link href="/auction" className="hover:text-brand-600 transition-colors block py-1">Live Auctions</Link></li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Center — logo (Reality green / Snap dark, per draft) */}
          <Link href="/" aria-label="Reality Snap home" className="justify-self-center">
            <Logo size={36} textClassName="text-brand-500" accentClassName="text-ink-900 dark:text-white" />
          </Link>

          {/* Right — actions */}
          <div className="flex items-center gap-2 justify-self-end min-w-0">
            {/* Language selector (English / Telugu) */}
            <div className="relative hidden lg:block">
              <button onClick={() => setLangOpen(!langOpen)} aria-label="Select language" className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-ink-400 hover:bg-sand-100 dark:hover:bg-white/5">
                <FiGlobe size={18} />
                <span className="text-xs font-semibold">{langLabels[lang]}</span>
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-ink-900 rounded-xl shadow-lg border border-ink-100 dark:border-white/10 py-1.5 z-50">
                  {[{ code: 'en', label: 'English' }, { code: 'te', label: 'తెలుగు (Telugu)' }].map((l) => (
                    <button key={l.code} onClick={() => { setLang(l.code); setLangOpen(false); }} className={`flex items-center justify-between w-full px-4 py-2 text-sm hover:bg-sand-50 dark:hover:bg-white/5 ${lang === l.code ? 'text-brand-600 font-semibold' : 'text-ink-600 dark:text-slate-200'}`}>
                      {l.label} {lang === l.code && <span className="text-brand-600">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme" className="p-2 rounded-lg text-ink-400 hover:bg-sand-100 dark:hover:bg-white/5">
              {mounted && theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>

            {/* Post Property & Admin Panel */}
            {user && ['admin', 'moderator', 'content_manager'].includes(user.role) && (
              <Link href="/admin" className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300 rounded-full hover:bg-brand-100 dark:hover:bg-brand-500/30 transition-colors">
                <FiShield size={16} /> Admin Panel
              </Link>
            )}

            {getNavCTA(user) && (
              <Link href={getNavCTA(user).href} className="hidden lg:inline-flex items-center px-4 py-2 text-sm font-medium text-ink-600 dark:text-slate-200 border border-ink-200 dark:border-white/15 rounded-full hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                {getNavCTA(user).label}
              </Link>
            )}

            {user ? (
              <>
                <Link href="/notifications" className="hidden sm:block p-2 rounded-lg text-ink-400 hover:bg-sand-100 dark:hover:bg-white/5 relative">
                  <FiBell size={18} />
                </Link>
                <div className="relative">
                  <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-sand-100 dark:hover:bg-white/5">
                    <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white text-sm font-medium">
                      {(user.name || user.email || '?')[0].toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-ink-700 dark:text-slate-200 hidden sm:block">
                      {user.name || 'Profile'}
                    </span>
                    <FiChevronDown size={14} className="text-ink-300 hidden sm:block" />
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-ink-900 rounded-xl shadow-lg border border-ink-100 dark:border-white/10 py-2 animate-slide-up z-50">
                      <div className="px-4 py-2 border-b border-ink-100 dark:border-white/10">
                        <p className="text-sm font-medium text-ink-900 dark:text-white">{user.name}</p>
                        <p className="text-xs text-ink-400">{user.email}</p>
                      </div>
                      <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-slate-200 hover:bg-sand-50 dark:hover:bg-white/5" onClick={() => setProfileOpen(false)}>
                        <FiLayout size={16} /> {t('nav.dashboard')}
                      </Link>
                      <Link href="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-slate-200 hover:bg-sand-50 dark:hover:bg-white/5" onClick={() => setProfileOpen(false)}>
                        <FiUser size={16} /> {t('nav.profile')}
                      </Link>
                      <Link href="/saved" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-slate-200 hover:bg-sand-50 dark:hover:bg-white/5" onClick={() => setProfileOpen(false)}>
                        <FiHeart size={16} /> {t('nav.saved')}
                      </Link>
                      <Link href="/saved-searches" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-slate-200 hover:bg-sand-50 dark:hover:bg-white/5" onClick={() => setProfileOpen(false)}>
                        <FiBookmark size={16} /> {t('nav.savedSearches')}
                      </Link>
                      <Link href="/dashboard/settings" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-slate-200 hover:bg-sand-50 dark:hover:bg-white/5" onClick={() => setProfileOpen(false)}>
                        <FiSettings size={16} /> {t('nav.settings')}
                      </Link>
                      {['admin', 'moderator', 'content_manager'].includes(user.role) && (
                        <Link href="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-brand-600 hover:bg-sand-50 dark:hover:bg-white/5" onClick={() => setProfileOpen(false)}>
                          <FiShield size={16} /> {user.role === 'admin' ? t('nav.adminPanel') || 'Admin Panel' : 'Staff Panel'}
                        </Link>
                      )}
                      <button onClick={() => { logout(); setProfileOpen(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-orange-600 hover:bg-orange-50 dark:hover:bg-white/5">
                        <FiLogOut size={16} /> {t('nav.logout')}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link href="/auth/login" className="px-3 py-2 text-sm font-medium text-ink-500 dark:text-slate-300 hover:text-brand-600 transition-colors">{t('nav.login')}</Link>
                <Link href="/auth/register" className="px-5 py-2 text-sm font-semibold bg-brand-500 text-white rounded-full hover:bg-brand-600 transition shadow-sm">{t('nav.register')}</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border)] bg-white dark:bg-ink-900 px-4 py-3 space-y-1">
          {getNavLinks(user).map((link) => (
            <Link key={link.href} href={link.href} className="block px-3 py-2 text-sm font-medium text-ink-500 dark:text-slate-300 hover:bg-sand-50 dark:hover:bg-white/5 rounded-lg" onClick={() => setMobileOpen(false)}>
              {link.label || t(link.key)}
            </Link>
          ))}
          {getNavCTA(user) && (
            <Link href={getNavCTA(user).href} className="block px-3 py-2 text-sm font-medium text-brand-600 dark:text-brand-400 hover:bg-sand-50 dark:hover:bg-white/5 rounded-lg" onClick={() => setMobileOpen(false)}>
              {getNavCTA(user).label}
            </Link>
          )}
          {!user && (
            <div className="pt-2 mt-2 border-t border-[var(--border)] flex gap-2">
              <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 text-sm font-medium text-ink-600 dark:text-slate-200 border border-ink-200 dark:border-white/15 rounded-lg">{t('nav.login')}</Link>
              <Link href="/auth/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 text-sm font-semibold bg-brand-500 text-white rounded-lg">{t('nav.register')}</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
