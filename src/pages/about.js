import Head from 'next/head';
import Link from 'next/link';
import { FiHome, FiSearch, FiTrendingUp, FiShield, FiUsers, FiGlobe, FiAward, FiHeart, FiCheckCircle } from 'react-icons/fi';
import { useLanguage } from '@/context/LanguageContext';

export default function AboutPage() {
  const { t } = useLanguage();

  const offerings = [
    { icon: FiSearch, title: t('about.offer.search.title'), desc: t('about.offer.search.desc') },
    { icon: FiTrendingUp, title: t('about.offer.ai.title'), desc: t('about.offer.ai.desc') },
    { icon: FiHome, title: t('about.offer.projects.title'), desc: t('about.offer.projects.desc') },
    { icon: FiAward, title: t('about.offer.auctions.title'), desc: t('about.offer.auctions.desc') },
    { icon: FiShield, title: t('about.offer.secure.title'), desc: t('about.offer.secure.desc') },
    { icon: FiGlobe, title: t('about.offer.local.title'), desc: t('about.offer.local.desc') },
  ];

  const values = [
    { icon: FiCheckCircle, title: t('about.values.transparency.title'), desc: t('about.values.transparency.desc') },
    { icon: FiUsers, title: t('about.values.people.title'), desc: t('about.values.people.desc') },
    { icon: FiHeart, title: t('about.values.trust.title'), desc: t('about.values.trust.desc') },
  ];

  return (
    <>
      <Head><title>{t('about.title')} · Realto</title></Head>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-8 md:p-12 text-white mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{t('about.title')}</h1>
          <p className="text-brand-50 max-w-2xl text-lg leading-relaxed">
            {t('about.heroDesc')}
          </p>
        </div>

        {/* Mission */}
        <div className="grid md:grid-cols-2 gap-8 items-center mb-16">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-4">{t('about.mission.title')}</h2>
            <p className="text-slate-600 dark:text-[#B4BFBA] leading-relaxed mb-4">
              {t('about.mission.p1')}
            </p>
            <p className="text-slate-600 dark:text-[#B4BFBA] leading-relaxed">
              {t('about.mission.p2')}
            </p>
          </div>
          <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8">
            <div className="grid grid-cols-2 gap-6">
              {[['11+', t('about.stats.categories')], ['EN · తెలుగు', t('about.stats.bilingual')], ['AI', t('about.stats.insights')], ['100%', t('about.stats.verified')]].map(([stat, label]) => (
                <div key={label}>
                  <div className="text-2xl font-bold text-brand-600">{stat}</div>
                  <div className="text-sm text-slate-500 dark:text-[#B4BFBA] mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* What we offer */}
        <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6 text-center">{t('about.offer.title')}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {offerings.map((o) => (
            <div key={o.title} className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6">
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mb-4">
                <o.icon size={22} />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] mb-2">{o.title}</h3>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA] leading-relaxed">{o.desc}</p>
            </div>
          ))}
        </div>

        {/* Values */}
        <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6 text-center">{t('about.values.title')}</h2>
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {values.map((v) => (
            <div key={v.title} className="text-center p-6">
              <div className="w-14 h-14 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mx-auto mb-4">
                <v.icon size={24} />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] mb-2">{v.title}</h3>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">{v.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-slate-50 dark:bg-[#14223A]/50 rounded-2xl p-8 md:p-12 text-center border border-slate-200 dark:border-white/5">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-3">{t('about.cta.title')}</h2>
          <p className="text-slate-500 dark:text-[#B4BFBA] mb-6 max-w-xl mx-auto">{t('about.cta.desc')}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/properties" className="px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition">{t('about.cta.browse')}</Link>
            <Link href="/contact" className="px-6 py-3 border border-slate-200 dark:border-white/5 text-slate-700 dark:text-[#F5F7F6] rounded-lg font-medium hover:bg-white dark:hover:bg-slate-800 transition">{t('about.cta.contact')}</Link>
          </div>
        </div>
      </div>
    </>
  );
}
