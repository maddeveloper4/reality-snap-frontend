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
      <div className="bg-white dark:bg-[#14223A] border border-gray-200 dark:border-white/5 rounded-xl p-6 flex flex-col w-full h-full min-h-[250px] items-center justify-center">
        <Loader2 className="animate-spin text-brand-500" size={32} />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-white dark:bg-[#14223A] border border-gray-200 dark:border-white/5 rounded-xl p-6 flex flex-col w-full h-full">
      <h3 className="text-lg font-bold text-gray-900 dark:text-[#F5F7F6]">AI Market Trends</h3>
      <p className="text-sm text-gray-500 dark:text-[#B4BFBA] mb-8">Local price, demand and inventory movement.</p>
      
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Price / sq.ft</p>
          <p className="font-bold text-2xl text-gray-900 dark:text-white">{data.avgPricePerSqFt ? `₹${data.avgPricePerSqFt.toLocaleString('en-IN')}` : '₹7,200'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Demand Trend</p>
          <p className="font-bold text-2xl text-gray-900 dark:text-white">{data.demandTrend || 'Rising'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Avg. Days on Market</p>
          <p className="font-bold text-2xl text-gray-900 dark:text-white">{data.avgDaysOnMarket || 48}</p>
        </div>
      </div>
      
      <div className="mt-auto">
        <span className="text-xs font-bold bg-green-50 text-green-700 px-2 py-1 rounded inline-block mb-4">
          12M Change {data.twelveMonthChange > 0 ? '+' : ''}{data.twelveMonthChange || 8.6}%
        </span>
        <div className="flex items-center gap-4 border-t border-gray-100 dark:border-white/5 pt-4">
          <span className="text-sm font-bold text-gray-900 dark:text-[#F5F7F6]">Signal</span>
          <span className="text-sm font-bold text-green-600">{data.signal || 'Healthy demand'}</span>
        </div>
      </div>
    </div>
  );
};

export default AiMarketTrends;
