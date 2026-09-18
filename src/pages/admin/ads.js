import React, { useEffect, useState } from 'react';
import { adminAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { FiActivity, FiTrendingUp, FiMousePointer, FiDollarSign } from 'react-icons/fi';

export default function AdminAds() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAdminOverview()
      .then(res => setOverview(res.data?.data || res.data))
      .catch(err => console.error('Failed to load ad overview', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#112240] p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-ink-900 dark:text-[#F5F7F6] mb-2">Advertisement Monetization</h1>
        <p className="text-sm text-ink-400 mb-8">Platform-wide overview of active ad campaigns and revenue.</p>

        {loading ? (
          <div className="text-center py-20 text-slate-500 dark:text-[#B8CDF4]">Loading ad statistics...</div>
        ) : overview ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white dark:bg-[#112240] p-6 rounded-xl border border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-3 text-brand-600 mb-2">
                  <FiActivity size={20} />
                  <span className="font-medium text-slate-600 dark:text-[#B8CDF4]">Total Ads</span>
                </div>
                <div className="text-3xl font-bold text-slate-900 dark:text-[#F5F7F6]">
                  {overview.totalAds || 0}
                </div>
                <div className="text-sm text-green-600 mt-2">{overview.activeAds || 0} currently active</div>
              </div>

              <div className="bg-white dark:bg-[#112240] p-6 rounded-xl border border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-3 text-blue-600 mb-2">
                  <FiTrendingUp size={20} />
                  <span className="font-medium text-slate-600 dark:text-[#B8CDF4]">Total Impressions</span>
                </div>
                <div className="text-3xl font-bold text-slate-900 dark:text-[#F5F7F6]">
                  {overview.totalImpressionsAgg?.[0]?.totalImpressions?.toLocaleString() || 0}
                </div>
              </div>

              <div className="bg-white dark:bg-[#112240] p-6 rounded-xl border border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-3 text-purple-600 mb-2">
                  <FiMousePointer size={20} />
                  <span className="font-medium text-slate-600 dark:text-[#B8CDF4]">Total Clicks</span>
                </div>
                <div className="text-3xl font-bold text-slate-900 dark:text-[#F5F7F6]">
                  {overview.totalImpressionsAgg?.[0]?.totalClicks?.toLocaleString() || 0}
                </div>
              </div>

              <div className="bg-white dark:bg-[#112240] p-6 rounded-xl border border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-3 text-emerald-600 mb-2">
                  <FiDollarSign size={20} />
                  <span className="font-medium text-slate-600 dark:text-[#B8CDF4]">Ad Revenue</span>
                </div>
                <div className="text-3xl font-bold text-slate-900 dark:text-[#F5F7F6]">
                  {formatPrice(overview.totalImpressionsAgg?.[0]?.totalSpent || 0)}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-6">Placement Breakdown</h2>
              {overview.placementBreakdown?.length > 0 ? (
                <div className="space-y-4">
                  {overview.placementBreakdown.map((placement, idx) => (
                    <div key={idx} className="flex justify-between items-center border-b border-slate-100 dark:border-white/5 pb-4">
                      <div className="capitalize font-medium text-slate-700 dark:text-[#F5F7F6]">
                        {placement._id?.replace(/_/g, ' ') || 'Unknown'}
                      </div>
                      <div className="flex items-center gap-8 text-sm">
                        <div className="text-slate-500 dark:text-[#B8CDF4]">
                          <span className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{placement.activeCount}</span> Active
                        </div>
                        <div className="text-slate-500 dark:text-[#B8CDF4] w-24 text-right">
                          <span className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{placement.count}</span> Total
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 dark:text-[#B8CDF4] text-sm">No placement data available.</p>
              )}
            </div>

            <div className="mt-8 p-6 bg-brand-50 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-800 rounded-xl text-center">
              <p className="text-brand-700 dark:text-brand-400 font-medium">Note</p>
              <p className="text-brand-600 dark:text-brand-300 text-sm mt-1">
                Detailed ad moderation table will be added once the backend listing API is available.
              </p>
            </div>
          </>
        ) : (
          <div className="text-center py-20 text-slate-500 dark:text-[#B8CDF4]">Failed to load overview data.</div>
        )}
      </div>
    </div>
  );
}
