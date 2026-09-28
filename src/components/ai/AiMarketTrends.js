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
          <p className="font-bold text-2xl text-gray-900 dark:text-white">{data.averagePricePerSqFt ? `₹${data.averagePricePerSqFt.toLocaleString('en-IN')}` : '₹7,200'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">QoQ Growth</p>
          <p className="font-bold text-2xl text-gray-900 dark:text-white">
            {data.quarterlyGrowthPercentage > 0 ? '+' : ''}{data.quarterlyGrowthPercentage || 2.1}%
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Rental Yield</p>
          <p className="font-bold text-2xl text-gray-900 dark:text-white">{data.rentalYieldPercentage || 4.2}%</p>
        </div>
      </div>
      
      <div className="mt-auto">
        <span className="text-xs font-bold bg-green-50 text-[#0E9B00] px-2.5 py-1 rounded-full inline-block mb-4">
          12M Change {data.yoyGrowthPercentage > 0 ? '+' : ''}{data.yoyGrowthPercentage || 8.6}%
        </span>
        <div className="flex flex-col gap-2 border-t border-gray-100 dark:border-white/5 pt-4">
          <span className="text-xs font-bold text-gray-900 dark:text-[#F5F7F6]">Top Demand: <span className="text-brand-600 font-medium">{data.topDemandPropertyType || '3 BHK Apartments'}</span></span>
        </div>
      </div>
    </div>
  );
};

export default AiMarketTrends;
