import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { agentAPI } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { CITY } from '@/utils/locations';
import { FiSearch, FiMapPin, FiPhone, FiMail, FiCheckCircle, FiUser, FiLock } from 'react-icons/fi';

export default function BrokersPage() {
  const { t } = useLanguage();
  const [brokers, setBrokers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchBrokers(); }, []);

  const fetchBrokers = async () => {
    setLoading(true);
    try {
      const params = { city: CITY };
      if (search) params.search = search;
      const { data } = await agentAPI.getAll(params);
      setBrokers(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const onSubmit = (e) => { e.preventDefault(); fetchBrokers(); };

  return (
    <>
      <Head>
        <title>Find a Broker · Reality Snap</title>
        <meta name="description" content="Connect with verified real estate brokers and agents in Hyderabad. Browse active listings and get expert guidance for buying, selling, or renting property." />
      </Head>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">{t('brokers.title')}</h1>
          <p className="text-slate-500 max-w-2xl mx-auto">{t('brokers.subtitle')}</p>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3 mb-8 max-w-2xl mx-auto">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('brokers.searchPlaceholder')} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
          </div>
          <div className="flex items-center gap-2 px-4 py-3 sm:w-48 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 text-sm text-slate-500" title="This marketplace operates in Hyderabad only">
            <FiLock size={14} className="shrink-0" /> Hyderabad
          </div>
          <button type="submit" className="px-6 py-3 bg-brand-600 text-white rounded-xl text-sm font-medium hover:bg-brand-700">{t('common.search')}</button>
        </form>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{[...Array(6)].map((_, i) => <div key={i} className="h-56 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}</div>
        ) : brokers.length === 0 ? (
          <div className="text-center py-20"><FiUser className="mx-auto text-slate-300 mb-3" size={48} /><p className="text-slate-500">{t('brokers.empty')}</p></div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {brokers.map((broker) => (
              <div key={broker._id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 hover:shadow-lg transition flex flex-col">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-brand-600 flex items-center justify-center overflow-hidden shrink-0">
                    {broker.avatar ? <img src={broker.avatar} alt={broker.name} className="w-full h-full object-cover" /> : <span className="text-2xl font-bold text-white">{broker.name?.[0]?.toUpperCase()}</span>}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 dark:text-white truncate">{broker.name}</h3>
                    <div className="flex items-center gap-1.5 text-sm text-brand-600 capitalize">
                      <FiCheckCircle size={13} /> {broker.role === 'owner' ? 'Owner' : 'Agent'}
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm text-slate-500 mb-4">
                  {broker.phone && <div className="flex items-center gap-2"><FiPhone size={14} /> {broker.phone}</div>}
                  {broker.email && <div className="flex items-center gap-2 truncate"><FiMail size={14} /> {broker.email}</div>}
                </div>
                <div className="mt-auto flex gap-2">
                  <Link href={`/brokers/${broker._id}`} className="flex-1 text-center px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition">{t('brokers.viewProfile')}</Link>
                  {broker.phone && <a href={`tel:${broker.phone}`} className="px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition flex items-center gap-1.5"><FiPhone size={14} /> {t('brokers.contact')}</a>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
