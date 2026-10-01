import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { aiAPI } from '@/services/api';

export const AiMarketTrends = ({ property }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!property) return;
    const fetchData = async () => {
      try {
        const params = {
          locality: property.address?.locality || 'Unknown',
          city: property.address?.city || 'Unknown'
        };
        const res = await aiAPI.getMarketTrends(params);
        setData(res.data?.data);
      } catch (err) {
        console.error('Failed to fetch market trends:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [property]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-[#14223A] border border-gray-100 dark:border-white/5 rounded-2xl p-6 flex flex-col w-full h-full min-h-[300px] items-center justify-center shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <Loader2 className="animate-spin text-[#0E9B00]" size={32} />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">AI Market Trends</h3>
      <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] mt-1 mb-6 font-medium">Local price, demand and inventory movement.</p>
      
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/5">
          <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] mb-1 font-bold uppercase tracking-wide">Price / sq.ft</p>
          <p className="font-extrabold text-[20px] text-[#0E9B00] dark:text-[#0E9B00]">{data.averagePricePerSqFt ? `₹${data.averagePricePerSqFt.toLocaleString('en-IN')}` : '0'}</p>
        </div>
        <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/5">
          <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] mb-1 font-bold uppercase tracking-wide">QoQ Growth</p>
          <p className="font-extrabold text-[20px] text-[#1D293D] dark:text-white">
            {data.quarterlyGrowthPercentage > 0 ? '+' : ''}{data.quarterlyGrowthPercentage || 0}%
          </p>
        </div>
        <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/5">
          <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] mb-1 font-bold uppercase tracking-wide">Rental Yield</p>
          <p className="font-extrabold text-[20px] text-[#1D293D] dark:text-white">{data.rentalYieldPercentage || 0}%</p>
        </div>
      </div>
      
      <div className="mt-auto pt-5 border-t border-slate-100 dark:border-white/10 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-bold text-slate-500 dark:text-slate-400">12M Price Change</span>
          <span className="text-[13px] font-extrabold bg-[#0E9B00]/10 text-[#0E9B00] px-3 py-1 rounded-full">
            {data.yoyGrowthPercentage > 0 ? '+' : ''}{data.yoyGrowthPercentage || 0}%
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-bold text-slate-500 dark:text-slate-400">Top Demand Category</span>
          <span className="text-[13px] font-extrabold text-[#1D293D] dark:text-white">{data.topDemandPropertyType || 'N/A'}</span>
        </div>
      </div>
    </div>
  );
};

export default AiMarketTrends;
