'use client';
import { Menu, X, Sun, Moon, Bell, User, ChevronDown, LogOut, Settings, Layout, Globe, Heart, Bookmark, Shield, MessageSquare, TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';

import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { isStaffRole } from '@/utils/rbac';
import { useTheme } from 'next-themes';
import { useSocket } from '@/hooks/useSocket';
import { notificationAPI } from '@/services/api';

import Logo from '@/components/layout/Logo';

// Dynamic Top-bar links based on role (per the 05 Jun design draft and roles.md).
function getNavLinks(user) {
  const role = user?.role || 'buyer';

  // Admins get management links
  if (isStaffRole(user)) {
    return [
      { href: '/properties?listingType=sale', key: 'nav.buy', label: 'Buy' },
      { href: '/properties?listingType=rent', key: 'nav.rent', label: 'Rent' },
      { href: '/builders', key: 'nav.builders', label: 'Builders' },
      { href: '/brokers', key: 'nav.brokers', label: 'Agents' },
      { href: '/vendors', key: 'nav.vendors', label: 'Vendors' },
      { href: '/auction', key: 'nav.auction', label: 'Auction' },
    ];
  }

  // All other roles (buyer, seller, vendor, builder) use the DashboardSidebar 
  // for their specific management tools. The top navbar should remain consistent 
  // and strictly serve as global marketplace navigation.
  return [
    { href: '/properties?listingType=sale', key: 'nav.buy', label: 'Buy' },
    { href: '/properties?listingType=rent', key: 'nav.rent', label: 'Rent' },
    { href: '/builders', key: 'nav.builders', label: 'Builders' },
    { href: '/brokers', key: 'nav.brokers', label: 'Agents' },
    { href: '/vendors', key: 'nav.vendors', label: 'Vendors' },
    { href: '#', key: 'nav.explore', label: 'Explore' },
  ];
}

function getNavCTA(user) {
  if (!user) return { href: '/post-requirement', key: 'nav.cta.postRequirement', label: 'Post Requirement' };
  if (isStaffRole(user)) return null;
  if (user.role === 'buyer') return { href: '/post-requirement', key: 'nav.cta.postRequirement', label: 'Post Requirement' };
  if (['owner', 'agent'].includes(user.role)) return { href: '/dashboard/create-listing', key: 'nav.cta.postProperty', label: 'Post Property' };
  if (user.role === 'builder') return { href: '/dashboard/project', key: 'nav.cta.postProject', label: 'Post Project' };
  if (user.role === 'vendor') return { href: '/dashboard/vendor-listing', key: 'nav.cta.postService', label: 'Post Service' };
  return { href: '/dashboard/create-listing', key: 'nav.cta.postProperty', label: 'Post Property' }; // fallback
}

const langLabels = { en: 'EN', te: 'తెలుగు' };

export default function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const socket = useSocket();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const isLinkActive = (href) => {
    if (!router || !href || href === '#') return false;
    const currentPath = router.pathname;
    const currentAsPath = router.asPath || '';

    if (href.includes('?')) {
      const [base, queryStr] = href.split('?');
      if (currentPath !== base && !currentAsPath.startsWith(base)) return false;
      const targetParams = new URLSearchParams(queryStr);
      let matches = true;
      targetParams.forEach((val, key) => {
        if (router.query[key] !== val) matches = false;
      });
      return matches;
    }

    if (href === '/') {
      return currentPath === '/';
    }

    return currentPath === href || currentPath.startsWith(`${href}/`);
  };

  const isExploreActive = () => {
    const explorePaths = [
      '/post-requirement',
      '/compare',
      '/ai/emi-calculator',
      '/dashboard/create-listing',
      '/projects',
      '/auction',
      '/magazine',
    ];
    return explorePaths.some((p) => isLinkActive(p));
  };

  useEffect(() => {
    if (!socket || !user) return;

    const handleNewNotification = (payload) => {
      setNotifications(prev => [payload, ...prev]);
      setUnreadCount(prev => prev + 1);
    };

    socket.on('notification:new', handleNewNotification);

    return () => {
      socket.off('notification:new', handleNewNotification);
    };
  }, [socket, user]);

  const fetchNotifications = async () => {
    try {
      const { data } = await notificationAPI.getAll({ limit: 5 });
      const fetchedNotifications = data?.data || [];
      setNotifications(fetchedNotifications);
      setUnreadCount(fetchedNotifications.filter(n => !n.isRead).length);
    } catch (e) {
      console.warn('Failed to fetch notifications');
    }
  };

  const markAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (e) { }
  };

  const handleMarkAllRead = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      await notificationAPI.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) { }
  };

  const handleClearAll = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      await notificationAPI.clearAll();
      setNotifications([]);
      setUnreadCount(0);
    } catch (err) { }
  };

  return (
    <nav className="sticky top-0 z-[999] bg-[var(--background)]/85 dark:bg-[#0B162B]/90 backdrop-blur-md border-b border-[var(--border)] dark:border-[#30415A]">
      <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-20">
        {/* 3-column grid keeps the logo centred (draft) while nav sits left and actions right */}
        <div className="flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] h-[72px] gap-3">
          {/* Left â€” desktop nav + mobile hamburger */}
          <div className="flex items-center gap-1 justify-self-start min-w-0">
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 rounded-lg text-ink-400 hover:bg-sand-100 dark:hover:bg-slate-800" aria-label="Toggle menu">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="hidden lg:flex items-center gap-1">
              {getNavLinks(user).map((link) => {
                if (link.key === 'nav.explore') {
                  const exploreActive = isExploreActive();
                  return (
                    <div key={link.key} className="group relative">
                      <button className={`px-3 py-2 text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-1 ${
                        exploreActive
                          ? 'text-[#0E9B00] dark:text-[#22c55e] bg-[#ECFCE6] dark:bg-[#0E9B00]/15'
                          : 'text-ink-500 dark:text-[#B4BFBA] hover:text-[#0E9B00] dark:hover:text-[#22c55e] hover:bg-sand-50 dark:hover:bg-slate-800'
                      }`}>
                        {link.label || t(link.key)}
                        <ChevronDown size={14} className="group-hover:rotate-180 transition-transform duration-200" />
                      </button>

                      <div className="absolute top-full left-0 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 w-56">
                        <div className="bg-[var(--rt-bg-card)] dark:bg-[#192A45] rounded-2xl shadow-xl border border-ink-100 dark:border-[#30415A] p-2.5 flex flex-col gap-0.5">
                          {[
                            { label: 'Post Requirement', href: '/post-requirement', highlight: true },
                            { label: 'Compare Properties', href: '/compare' },
                            { label: 'EMI Calculator', href: '/ai/emi-calculator' },
                            { label: 'Sell Property', href: '/dashboard/create-listing' },
                            { label: 'New Projects', href: '/properties?listingType=sale&possessionStatus=new_projects' },
                            { label: 'Auction', href: '/auction' },
                            { label: 'Digital Magazine', href: '/magazine' },
                            // { label: 'Logo Options', href: '/design/logos' }
                          ].map(item => {
                            const activeSub = isLinkActive(item.href);
                            return (
                              <Link key={item.label} href={item.href} className={`px-3 py-2 text-sm font-semibold rounded-lg transition-colors flex items-center justify-between ${
                                activeSub
                                  ? 'text-[#0E9B00] dark:text-[#22c55e] bg-[#ECFCE6] dark:bg-[#0E9B00]/15'
                                  : item.highlight 
                                    ? 'text-[#0E9B00] dark:text-[#0FB500] hover:bg-[#0E9B00]/10' 
                                    : 'text-ink-600 dark:text-[#B4BFBA] hover:text-[#0E9B00] dark:hover:text-[#22c55e] hover:bg-sand-50 dark:hover:bg-[#14223A]'
                              }`}>
                                <span>{item.label}</span>
                                {item.highlight && <span className="text-[10px] uppercase tracking-wider bg-[#0E9B00]/15 text-[#0E9B00] dark:text-[#0FB500] px-1.5 py-0.5 rounded font-bold">New</span>}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                }

                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
                      active
                        ? 'text-[#0E9B00] dark:text-[#22c55e] bg-[#ECFCE6] dark:bg-[#0E9B00]/15'
                        : 'text-ink-500 dark:text-[#B4BFBA] hover:text-[#0E9B00] dark:hover:text-[#22c55e] hover:bg-sand-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {link.label || t(link.key)}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Center — logo (Reality green / Snap dark, per draft) */}
          <Link href="/" aria-label="Reality Snap home" className="justify-self-center">
            <Logo height={40} />
          </Link>

          {/* Right â€” actions */}
          <div className="flex items-center gap-2 justify-self-end min-w-0">

            {/* Removed Language selector (dead code) to prevent JSX parsing issues */}

            {getNavCTA(user) && (
              <Link href={getNavCTA(user).href} className="hidden lg:inline-flex items-center px-4 py-2 text-sm font-medium text-ink-600 dark:text-[#F5F7F6] border border-ink-200 dark:border-white/15 rounded-full hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                {t(getNavCTA(user).key)}
              </Link>
            )}

            {/* Dark / Light mode toggle */}
            {mounted && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                aria-label="Toggle theme"
                className="p-2 rounded-lg text-ink-400 dark:text-[#F5F7F6] hover:bg-sand-100 dark:hover:bg-slate-800 transition-colors"
              >
                {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
              </button>
            )}

            {user && (
              <div className="relative hidden sm:block">
                <button
                  onClick={() => {
                    setNotificationsOpen(!notificationsOpen);
                    if (profileOpen) setProfileOpen(false);
                    if (langOpen) setLangOpen(false);
                  }}
                  className="p-2 rounded-lg text-ink-400 dark:text-[#F5F7F6] hover:bg-sand-100 dark:hover:bg-slate-800 relative"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-ink-900"></span>
                  )}
                </button>
                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#192A45] rounded-xl shadow-lg border border-ink-100 dark:border-[#30415A] py-2 animate-slide-up z-50">
                    <div className="px-4 py-3 border-b border-ink-100 dark:border-white/10 flex justify-between items-center">
                      <h3 className="text-sm font-bold text-ink-900 dark:text-[#F5F7F6]">Notifications</h3>
                      <div className="flex gap-3">
                        {unreadCount > 0 && (
                          <span className="text-xs text-brand-600 cursor-pointer hover:underline" onClick={handleMarkAllRead}>Mark all as read</span>
                        )}
                        {notifications.length > 0 && (
                          <span className="text-xs text-red-500 cursor-pointer hover:underline" onClick={handleClearAll}>Clear all</span>
                        )}
                      </div>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-sm text-ink-400">No new notifications</div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif._id}
                            onClick={() => { if (!notif.isRead) markAsRead(notif._id); }}
                            className={`p-4 border-b border-ink-50 dark:border-white/5 cursor-pointer hover:bg-sand-50 dark:hover:bg-slate-800 ${!notif.isRead ? 'bg-brand-50/30 dark:bg-brand-900/10' : ''}`}
                          >
                            <div className="flex gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${!notif.isRead ? 'bg-brand-100 text-brand-600' : 'bg-sand-100 text-ink-400'}`}>
                                {notif.type === 'message' ? <MessageSquare size={14} /> : notif.type === 'auction' ? <TrendingUp size={14} /> : <Bell size={14} />}
                              </div>
                              <div>
                                <p className={`text-sm ${!notif.isRead ? 'font-semibold text-ink-900 dark:text-[#F5F7F6]' : 'text-ink-700 dark:text-[#B4BFBA]'}`}>{notif.title}</p>
                                <p className="text-xs text-ink-500 dark:text-[#87938E] mt-0.5 line-clamp-2">{notif.message}</p>
                                <p className="text-[10px] text-ink-400 mt-1">{new Date(notif.createdAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="px-4 py-2 border-t border-ink-100 dark:border-white/10 text-center">
                      <Link href="/notifications" onClick={() => setNotificationsOpen(false)} className="text-xs font-semibold text-brand-600 hover:text-brand-700">
                        View All
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}



            {user ? (
              <div className="relative">
                <button onClick={() => {
                  setProfileOpen(!profileOpen);
                  if (notificationsOpen) setNotificationsOpen(false);
                  if (langOpen) setLangOpen(false);
                }} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-sand-100 dark:hover:bg-slate-800">
                  <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white text-sm font-medium overflow-hidden">
                      {user.avatar ? (
                        <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        (user.name || user.email || '?')[0].toUpperCase()
                      )}
                    </div>
                    <span className="text-sm font-medium text-ink-700 dark:text-[#F5F7F6] hidden sm:block">
                      {user.name || 'Profile'}
                    </span>
                    <ChevronDown size={14} className="text-ink-300 hidden sm:block" />
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#192A45] rounded-xl shadow-lg border border-ink-100 dark:border-white/10 py-2 animate-slide-up z-50">
                      <div className="px-4 py-2 border-b border-ink-100 dark:border-white/10">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-ink-900 dark:text-[#F5F7F6]">{user.name}</p>
                          {(user.customId || user.vendorId || user.builderId || user.agentId || user.ownerId) && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-100 text-brand-700 font-bold">
                              {user.customId || user.vendorId || user.builderId || user.agentId || user.ownerId}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-400">{user.email}</p>
                      </div>

                      <Link href="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-[#F5F7F6] hover:bg-sand-50 dark:hover:bg-slate-800" onClick={() => setProfileOpen(false)}>
                        <User size={16} /> {t('nav.profile')}
                      </Link>
                      <Link href="/saved" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-[#F5F7F6] hover:bg-sand-50 dark:hover:bg-slate-800" onClick={() => setProfileOpen(false)}>
                        <Heart size={16} /> {t('nav.saved')}
                      </Link>
                      <Link href="/saved-searches" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-[#F5F7F6] hover:bg-sand-50 dark:hover:bg-slate-800" onClick={() => setProfileOpen(false)}>
                        <Bookmark size={16} /> {t('nav.savedSearches')}
                      </Link>
                      <Link href="/dashboard/settings" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-[#F5F7F6] hover:bg-sand-50 dark:hover:bg-slate-800" onClick={() => setProfileOpen(false)}>
                        <Settings size={16} /> {t('nav.settings')}
                      </Link>
                      {isStaffRole(user) && (
                        <Link href="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-brand-600 hover:bg-sand-50 dark:hover:bg-slate-800" onClick={() => setProfileOpen(false)}>
                          <Shield size={16} /> {user.role === 'admin' ? t('nav.adminPanel') : t('nav.staffPanel')}
                        </Link>
                      )}
                      <button onClick={() => { logout(); setProfileOpen(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-orange-600 hover:bg-orange-50 dark:hover:bg-slate-800">
                        <LogOut size={16} /> {t('nav.logout')}
                      </button>
                    </div>
                  )}
                </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link href="/auth/login" className="px-3 py-2 text-sm font-medium text-ink-500 dark:text-[#B4BFBA] hover:text-brand-600 transition-colors">{t('nav.login')}</Link>
                <Link href="/auth/register" className="px-5 py-2 text-sm font-semibold bg-brand-500 text-white rounded-full hover:bg-brand-600 transition shadow-sm">{t('nav.register')}</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border)] bg-white dark:bg-[#14223A] px-4 py-3 space-y-1">
          {getNavLinks(user).map((link) => {
            if (link.key === 'nav.explore') {
              const exploreActive = isExploreActive();
              return (
                <div key={link.key} className="block">
                  <div className={`block px-3 py-2 text-sm font-semibold rounded-lg ${
                    exploreActive ? 'text-[#0E9B00] dark:text-[#22c55e] bg-[#ECFCE6] dark:bg-[#0E9B00]/15' : 'text-ink-500 dark:text-[#B4BFBA]'
                  }`}>
                    {link.label || t(link.key)}
                  </div>
                  <div className="pl-6 py-1 space-y-1">
                    {[
                      { label: 'Post Requirement', href: '/post-requirement' },
                      { label: 'Compare Properties', href: '/compare' },
                      { label: 'EMI Calculator', href: '/ai/emi-calculator' },
                      { label: 'Sell Property', href: '/dashboard/create-listing' },
                      { label: 'New Projects', href: '/properties?listingType=sale&possessionStatus=new_projects' },
                      { label: 'Auction', href: '/auction' },
                      { label: 'Digital Magazine', href: '/magazine' },
                      // { label: 'Logo Options', href: '/design/logos' }
                    ].map(item => {
                      const activeSub = isLinkActive(item.href);
                      return (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`block px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                            activeSub
                              ? 'text-[#0E9B00] dark:text-[#22c55e] bg-[#ECFCE6] dark:bg-[#0E9B00]/15'
                              : 'text-ink-500 dark:text-[#B4BFBA] hover:text-[#0E9B00] dark:hover:text-[#22c55e] hover:bg-sand-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            }

            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`block px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
                  active
                    ? 'text-[#0E9B00] dark:text-[#22c55e] bg-[#ECFCE6] dark:bg-[#0E9B00]/15'
                    : 'text-ink-500 dark:text-[#B4BFBA] hover:text-[#0E9B00] dark:hover:text-[#22c55e] hover:bg-sand-50 dark:hover:bg-slate-800'
                }`}
                onClick={() => setMobileOpen(false)}
              >
                {link.label || t(link.key)}
              </Link>
            );
          })}
          {getNavCTA(user) && (
            <Link href={getNavCTA(user).href} className="block px-3 py-2 text-sm font-medium text-brand-600 dark:text-brand-400 hover:bg-sand-50 dark:hover:bg-slate-800 rounded-lg" onClick={() => setMobileOpen(false)}>
              {getNavCTA(user).label}
            </Link>
          )}
          {!user && (
            <div className="pt-2 mt-2 border-t border-[var(--border)] flex gap-2">
              <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 text-sm font-medium text-ink-600 dark:text-[#F5F7F6] border border-ink-200 dark:border-white/15 rounded-lg">{t('nav.login')}</Link>
              <Link href="/auth/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 text-sm font-semibold bg-brand-500 text-white rounded-lg">{t('nav.register')}</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

