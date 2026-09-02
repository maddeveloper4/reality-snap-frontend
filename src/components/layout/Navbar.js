'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from 'next-themes';
import { useSocket } from '@/hooks/useSocket';
import { notificationAPI } from '@/services/api';
import { FiMenu, FiX, FiSun, FiMoon, FiBell, FiUser, FiChevronDown, FiLogOut, FiSettings, FiLayout, FiGlobe, FiHeart, FiBookmark, FiShield, FiMessageSquare, FiTrendingUp } from 'react-icons/fi';
import Logo from '@/components/layout/Logo';

// Dynamic Top-bar links based on role (per the 05 Jun design draft and roles.md).
function getNavLinks(user) {
  const role = user?.role || 'buyer';
  
  // Admins get management links
  if (['admin', 'moderator', 'content_manager'].includes(role)) {
    return [
      { href: '/builders', key: 'nav.builders' },
      { href: '/brokers', key: 'nav.brokers', label: 'Agents' },
      { href: '/vendors', key: 'nav.vendors' },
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
  if (!user) return { href: '/auth/login', key: 'nav.cta.postProperty' };
  if (user.role === 'buyer' || ['admin', 'moderator', 'content_manager'].includes(user.role)) return null;
  if (['owner', 'agent'].includes(user.role)) return { href: '/dashboard/create-listing', key: 'nav.cta.postProperty' };
  if (user.role === 'builder') return { href: '/dashboard/project', key: 'nav.cta.postProject' };
  if (user.role === 'vendor') return { href: '/dashboard/vendor-listing', key: 'nav.cta.postService' };
  return { href: '/dashboard/create-listing', key: 'nav.cta.postProperty' }; // fallback
}

const langLabels = { en: 'EN', te: 'తె' };

export default function Navbar() {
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
      setUnreadCount(fetchedNotifications.filter(n => !n.read).length);
    } catch (e) {
      console.warn('Failed to fetch notifications');
    }
  };

  const markAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (e) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (e) {}
  };

  const handleClearAll = async () => {
    try {
      await notificationAPI.clearAll();
      setNotifications([]);
      setUnreadCount(0);
    } catch (e) {}
  };

  return (
    <nav className="sticky top-0 z-50 bg-[var(--background)]/85 dark:bg-ink-900/85 backdrop-blur-md border-b border-[var(--border)]">
      <div className="w-full px-4 lg:px-6">
        {/* 3-column grid keeps the logo centred (draft) while nav sits left and actions right */}
        <div className="flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] h-16 gap-3">
          {/* Left — desktop nav + mobile hamburger */}
          <div className="flex items-center gap-1 justify-self-start min-w-0">
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 rounded-lg text-ink-400 hover:bg-sand-100 dark:hover:bg-white dark:bg-slate-900/5" aria-label="Toggle menu">
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
            <div className="hidden lg:flex items-center gap-1">
              {getNavLinks(user).map((link) => {
                if (link.key === 'nav.explore') {
                  return (
                    <div key={link.key} className="group relative">
                      <button className="px-3 py-2 text-sm font-medium text-ink-500 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 rounded-lg hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5 transition-colors inline-flex items-center gap-1">
                        {link.label || t(link.key)}
                        <FiChevronDown size={14} className="group-hover:rotate-180 transition-transform duration-200" />
                      </button>
                      
                      <div className="absolute top-full left-0 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 w-48">
                        <div className="bg-white dark:bg-ink-900 rounded-2xl shadow-xl border border-ink-100 dark:border-white/10 p-3 flex flex-col gap-1">
                          {[
                            { label: 'Sell Property', href: '/dashboard/create-listing' },
                            { label: 'Projects', href: '/projects' },
                            { label: 'Auction', href: '/auction' },
                            { label: 'Magazine', href: '/magazine' }
                          ].map(item => (
                            <Link key={item.label} href={item.href} className="px-3 py-2 text-sm font-medium text-ink-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-sand-50 dark:hover:bg-brand-900/20 rounded-lg transition-colors">
                              {item.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                }

                if (link.key === 'nav.vendors') {
                  return (
                    <div key={link.href} className="group relative">
                      <Link href={link.href} className="px-3 py-2 text-sm font-medium text-ink-500 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 rounded-lg hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5 transition-colors inline-flex items-center gap-1">
                        {link.label || t(link.key)}
                        <FiChevronDown size={14} className="group-hover:rotate-180 transition-transform duration-200" />
                      </Link>
                      
                      <div className="absolute top-full left-0 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 w-[450px]">
                        <div className="bg-white dark:bg-ink-900 rounded-2xl shadow-xl border border-ink-100 dark:border-white/10 p-6">
                          <h3 className="text-xs font-bold text-ink-900 dark:text-white mb-4 px-2 uppercase tracking-wider">Services</h3>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                            {[
                              { label: 'Property Management', href: '/vendors?category=property-management' },
                              { label: 'Interiors', href: '/vendors?category=interiors' },
                              { label: 'Home Vastu', href: '/vendors?category=home-vastu' },
                              { label: 'Furniture', href: '/vendors?category=furniture' },
                              { label: 'Electrical', href: '/vendors?category=electrical' },
                              { label: 'Decor', href: '/vendors?category=decor' },
                              { label: 'Flooring & Tiles', href: '/vendors?category=flooring-tiles' }
                            ].map(category => (
                              <Link key={category.label} href={category.href} className="px-3 py-2 text-sm font-medium text-ink-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-lg transition-colors">
                                {category.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <Link key={link.href} href={link.href} className="px-3 py-2 text-sm font-medium text-ink-500 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 rounded-lg hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5 transition-colors">
                    {link.label || t(link.key)}
                  </Link>
                );
              })}
              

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
              <button onClick={() => setLangOpen(!langOpen)} aria-label="Select language" className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-ink-400 hover:bg-sand-100 dark:hover:bg-white dark:bg-slate-900/5">
                <FiGlobe size={18} />
                <span className="text-xs font-semibold">{langLabels[lang]}</span>
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-ink-900 rounded-xl shadow-lg border border-ink-100 dark:border-white/10 py-1.5 z-50">
                  {[{ code: 'en', label: 'English' }, { code: 'te', label: 'తెలుగు (Telugu)' }].map((l) => (
                    <button key={l.code} onClick={() => { setLang(l.code); setLangOpen(false); }} className={`flex items-center justify-between w-full px-4 py-2 text-sm hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5 ${lang === l.code ? 'text-brand-600 font-semibold' : 'text-ink-600 dark:text-slate-200'}`}>
                      {l.label} {lang === l.code && <span className="text-brand-600">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme" className="p-2 rounded-lg text-ink-400 hover:bg-sand-100 dark:hover:bg-white dark:bg-slate-900/5">
              {mounted && theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>

            {getNavCTA(user) && (
              <Link href={getNavCTA(user).href} className="hidden lg:inline-flex items-center px-4 py-2 text-sm font-medium text-ink-600 dark:text-slate-200 border border-ink-200 dark:border-white/15 rounded-full hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                {t(getNavCTA(user).key)}
              </Link>
            )}

            {user ? (
              <>
                <div className="relative hidden sm:block">
                  <button 
                    onClick={() => {
                      setNotificationsOpen(!notificationsOpen);
                      if (profileOpen) setProfileOpen(false);
                    }} 
                    className="p-2 rounded-lg text-ink-400 hover:bg-sand-100 dark:hover:bg-white dark:bg-slate-900/5 relative"
                  >
                    <FiBell size={18} />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-ink-900"></span>
                    )}
                  </button>
                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-ink-900 rounded-xl shadow-lg border border-ink-100 dark:border-white/10 py-2 animate-slide-up z-50">
                      <div className="px-4 py-3 border-b border-ink-100 dark:border-white/10 flex justify-between items-center">
                        <h3 className="text-sm font-bold text-ink-900 dark:text-white">Notifications</h3>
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
                              onClick={() => { if(!notif.isRead) markAsRead(notif._id); }}
                              className={`p-4 border-b border-ink-50 dark:border-white/5 cursor-pointer hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5 ${!notif.isRead ? 'bg-brand-50/30 dark:bg-brand-900/10' : ''}`}
                            >
                              <div className="flex gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${!notif.isRead ? 'bg-brand-100 text-brand-600' : 'bg-sand-100 text-ink-400'}`}>
                                  {notif.type === 'message' ? <FiMessageSquare size={14} /> : notif.type === 'auction' ? <FiTrendingUp size={14} /> : <FiBell size={14} />}
                                </div>
                                <div>
                                  <p className={`text-sm ${!notif.isRead ? 'font-semibold text-ink-900 dark:text-white' : 'text-ink-700 dark:text-slate-300'}`}>{notif.title}</p>
                                  <p className="text-xs text-ink-500 dark:text-slate-400 mt-0.5 line-clamp-2">{notif.message}</p>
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
                <div className="relative">
                  <button onClick={() => {
                    setProfileOpen(!profileOpen);
                    if (notificationsOpen) setNotificationsOpen(false);
                  }} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-sand-100 dark:hover:bg-white dark:bg-slate-900/5">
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

                      <Link href="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-slate-200 hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5" onClick={() => setProfileOpen(false)}>
                        <FiUser size={16} /> {t('nav.profile')}
                      </Link>
                      <Link href="/saved" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-slate-200 hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5" onClick={() => setProfileOpen(false)}>
                        <FiHeart size={16} /> {t('nav.saved')}
                      </Link>
                      <Link href="/saved-searches" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-slate-200 hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5" onClick={() => setProfileOpen(false)}>
                        <FiBookmark size={16} /> {t('nav.savedSearches')}
                      </Link>
                      <Link href="/dashboard/settings" className="flex items-center gap-2 px-4 py-2 text-sm text-ink-600 dark:text-slate-200 hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5" onClick={() => setProfileOpen(false)}>
                        <FiSettings size={16} /> {t('nav.settings')}
                      </Link>
                      {['admin', 'moderator', 'content_manager'].includes(user.role) && (
                        <Link href="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-brand-600 hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5" onClick={() => setProfileOpen(false)}>
                          <FiShield size={16} /> {user.role === 'admin' ? t('nav.adminPanel') : t('nav.staffPanel')}
                        </Link>
                      )}
                      <button onClick={() => { logout(); setProfileOpen(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-orange-600 hover:bg-orange-50 dark:hover:bg-white dark:bg-slate-900/5">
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
          {getNavLinks(user).map((link) => {
            if (link.key === 'nav.explore') {
              return (
                <div key={link.key} className="block">
                  <div className="block px-3 py-2 text-sm font-medium text-ink-500 dark:text-slate-300">
                    {link.label || t(link.key)}
                  </div>
                  <div className="pl-6 py-1 space-y-1">
                    {[
                      { label: 'Sell Property', href: '/dashboard/create-listing' },
                      { label: 'Projects', href: '/projects' },
                      { label: 'Auction', href: '/auction' },
                      { label: 'Magazine', href: '/magazine' }
                    ].map(item => (
                      <Link key={item.label} href={item.href} onClick={() => setMobileOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-ink-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5 rounded-lg transition-colors">
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }

            if (link.key === 'nav.vendors') {
              return (
                <div key={link.href} className="block">
                  <Link href={link.href} className="block px-3 py-2 text-sm font-medium text-ink-500 dark:text-slate-300 hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5 rounded-lg" onClick={() => setMobileOpen(false)}>
                    {link.label || t(link.key)}
                  </Link>
                  <div className="pl-6 py-1 space-y-1">
                    {[
                      { label: 'Property Management', href: '/vendors?category=property-management' },
                      { label: 'Interiors', href: '/vendors?category=interiors' },
                      { label: 'Home Vastu', href: '/vendors?category=home-vastu' },
                      { label: 'Furniture', href: '/vendors?category=furniture' },
                      { label: 'Electrical', href: '/vendors?category=electrical' },
                      { label: 'Decor', href: '/vendors?category=decor' },
                      { label: 'Flooring & Tiles', href: '/vendors?category=flooring-tiles' }
                    ].map(category => (
                      <Link key={category.label} href={category.href} onClick={() => setMobileOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-ink-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5 rounded-lg transition-colors">
                        {category.label}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }
            
            return (
              <Link key={link.href} href={link.href} className="block px-3 py-2 text-sm font-medium text-ink-500 dark:text-slate-300 hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5 rounded-lg" onClick={() => setMobileOpen(false)}>
                {link.label || t(link.key)}
              </Link>
            );
          })}
          {getNavCTA(user) && (
            <Link href={getNavCTA(user).href} className="block px-3 py-2 text-sm font-medium text-brand-600 dark:text-brand-400 hover:bg-sand-50 dark:hover:bg-white dark:bg-slate-900/5 rounded-lg" onClick={() => setMobileOpen(false)}>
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
