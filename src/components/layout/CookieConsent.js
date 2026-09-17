'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiShield, FiX } from 'react-icons/fi';
import { useLanguage } from '@/context/LanguageContext';

const STORAGE_KEY = 'cookie-consent';

/**
 * GDPR-compliant cookie consent banner shown on first visit, with granular
 * accept/reject controls (proposal requirement). The stored object is also
 * used as the source of truth for whether analytics/marketing scripts may run.
 */
export default function CookieConsent() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [prefs, setPrefs] = useState({ necessary: true, analytics: true, marketing: false });

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const persist = (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...value, ts: Date.now() }));
    } catch {}
    setVisible(false);
  };

  const acceptAll = () => persist({ necessary: true, analytics: true, marketing: true });
  const rejectAll = () => persist({ necessary: true, analytics: false, marketing: false });
  const savePrefs = () => persist(prefs);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[9999] p-3 sm:p-4">
      <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="hidden sm:flex w-10 h-10 shrink-0 rounded-xl bg-brand-50 dark:bg-brand-900/30 items-center justify-center">
              <FiShield className="text-brand-600" size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-slate-900 dark:text-white">{t('cookie.title')}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t('cookie.body')}{' '}
                <Link href="/" className="text-brand-600 hover:underline">{t('cookie.privacyPolicy')}</Link>
              </p>

              {showPrefs && (
                <div className="mt-4 space-y-2">
                  <label className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/40 cursor-not-allowed">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('cookie.necessary')}</span>
                    <span className="text-xs text-slate-400">{t('cookie.necessaryNote')}</span>
                  </label>
                  <label className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/40 cursor-pointer">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('cookie.analytics')}</span>
                    <input type="checkbox" checked={prefs.analytics} onChange={(e) => setPrefs({ ...prefs, analytics: e.target.checked })} className="w-4 h-4 accent-brand-600" />
                  </label>
                  <label className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/40 cursor-pointer">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('cookie.marketing')}</span>
                    <input type="checkbox" checked={prefs.marketing} onChange={(e) => setPrefs({ ...prefs, marketing: e.target.checked })} className="w-4 h-4 accent-brand-600" />
                  </label>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 mt-4">
                <button onClick={acceptAll} className="px-5 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition">{t('cookie.acceptAll')}</button>
                <button onClick={rejectAll} className="px-5 py-2.5 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition">{t('cookie.rejectAll')}</button>
                {showPrefs ? (
                  <button onClick={savePrefs} className="px-5 py-2.5 text-brand-600 rounded-lg text-sm font-medium hover:bg-brand-50 dark:hover:bg-brand-900/20 transition">{t('cookie.savePrefs')}</button>
                ) : (
                  <button onClick={() => setShowPrefs(true)} className="px-5 py-2.5 text-brand-600 rounded-lg text-sm font-medium hover:bg-brand-50 dark:hover:bg-brand-900/20 transition">{t('cookie.savePrefs')}</button>
                )}
              </div>
            </div>
            <button onClick={rejectAll} aria-label="Dismiss" className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700">
              <FiX size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
