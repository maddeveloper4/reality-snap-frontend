import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { agentAPI } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { formatPrice } from '@/utils/cn';
import { FiArrowLeft, FiPhone, FiMail, FiMapPin, FiCheckCircle, FiCalendar, FiHome } from 'react-icons/fi';

export default function BrokerDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { t } = useLanguage();
  const [agent, setAgent] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const { data } = await agentAPI.getOne(id);
        setAgent(data.data.agent);
        setListings(data.data.listings || []);
      } catch (err) {
        console.error(err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-10"><div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse mb-6" /><div className="grid md:grid-cols-3 gap-6">{[...Array(3)].map((_, i) => <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />)}</div></div>;
  }

  if (notFound || !agent) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <p className="text-slate-500 mb-4">{t('brokers.empty')}</p>
        <Link href="/brokers" className="text-brand-600 hover:underline">&larr; {t('brokers.title')}</Link>
      </div>
    );
  }

  const joined = agent.createdAt ? new Date(agent.createdAt).getFullYear() : null;

  return (
    <>
      <Head>
        <title>{agent.name} · Reality Snap</title>
        <meta name="description" content={`${agent.name} — verified real estate ${agent.role} on Reality Snap. View active listings and contact details.`} />
      </Head>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link href="/brokers" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600 mb-6"><FiArrowLeft size={16} /> {t('brokers.title')}</Link>

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-brand-600 flex items-center justify-center overflow-hidden shrink-0">
              {agent.avatar ? <img src={agent.avatar} alt={agent.name} className="w-full h-full object-cover" /> : <span className="text-4xl font-bold text-white">{agent.name?.[0]?.toUpperCase()}</span>}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{agent.name}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-slate-500">
                <span className="flex items-center gap-1.5 text-brand-600 capitalize"><FiCheckCircle size={14} /> {agent.role === 'owner' ? 'Owner' : 'Agent'}</span>
                {joined && <span className="flex items-center gap-1.5"><FiCalendar size={14} /> Member since {joined}</span>}
                <span className="flex items-center gap-1.5"><FiHome size={14} /> {listings.length} {t('brokers.listings')}</span>
              </div>
              <div className="flex flex-wrap gap-3 mt-4">
                {agent.phone && <a href={`tel:${agent.phone}`} className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition"><FiPhone size={15} /> {agent.phone}</a>}
                {agent.email && <a href={`mailto:${agent.email}`} className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition"><FiMail size={15} /> {agent.email}</a>}
              </div>
            </div>
          </div>
        </div>

        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">{t('brokers.listings')}</h2>
        {listings.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <FiHome className="mx-auto text-slate-300 mb-3" size={40} />
            <p className="text-slate-500">No active listings yet.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((property) => (
              <Link key={property._id} href={`/properties/${property.slug || property._id}`} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:shadow-lg transition">
                <div className="relative h-44 bg-slate-100 dark:bg-slate-700">
                  {property.images?.[0]?.url ? (
                    <img src={property.images[0].url} alt={property.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300"><FiHome size={40} /></div>
                  )}
                  {property.isVerified && <span className="absolute top-3 left-3 px-2 py-1 bg-brand-600 text-white text-xs font-medium rounded-md flex items-center gap-1"><FiCheckCircle size={11} /> Verified</span>}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-1">{property.title}</h3>
                  <p className="text-lg font-bold text-brand-600 mt-1">{formatPrice(property.price)}{property.listingType === 'rent' ? '/mo' : ''}</p>
                  <p className="flex items-center gap-1.5 text-sm text-slate-500 mt-2"><FiMapPin size={13} /> {property.address?.locality}{property.address?.city ? `, ${property.address.city}` : ''}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
