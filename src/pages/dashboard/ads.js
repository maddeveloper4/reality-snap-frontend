import { useState, useEffect } from 'react';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import { useAuth } from '@/context/AuthContext';
import { adAPI } from '@/services/api';
import { FiTrendingUp, FiPlus, FiBarChart2 } from 'react-icons/fi';

export default function DashboardAds() {
  const { user, loading: authLoading } = useAuth();
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (user) {
      adAPI.getMyAds()
        .then(res => setAds(res.data?.data || []))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading]);

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-[16rem_1fr] gap-6">
          <DashboardSidebar />
          <main className="min-w-0">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-ink-900 dark:text-white flex items-center gap-2">
                <FiTrendingUp className="text-brand-600" /> Ad Campaigns
              </h1>
              <button className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700">
                <FiPlus /> New Campaign
              </button>
            </div>
            
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              {loading ? (
                <p>Loading campaigns...</p>
              ) : ads.length === 0 ? (
                <div className="text-center py-10">
                  <FiTrendingUp className="mx-auto text-4xl text-slate-300 mb-3" />
                  <h3 className="text-lg font-medium text-slate-900 dark:text-white">No campaigns yet</h3>
                  <p className="text-slate-500 mt-1">Boost your properties and projects with targeted ads.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {ads.map(ad => (
                    <div key={ad._id} className="flex items-center justify-between p-4 border border-slate-100 dark:border-slate-700 rounded-lg">
                      <div>
                        <h4 className="font-semibold">{ad.name}</h4>
                        <p className="text-sm text-slate-500">Budget: ₹{ad.budget} • Status: {ad.status}</p>
                      </div>
                      <button className="p-2 text-brand-600 bg-brand-50 rounded hover:bg-brand-100">
                        <FiBarChart2 />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
