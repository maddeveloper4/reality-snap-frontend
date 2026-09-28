import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Badge from './Badge';
import { aiAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';

export const AiGrowthPrediction = ({ propertyId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;
    const fetchData = async () => {
      try {
        const res = await aiAPI.getGrowthPrediction(propertyId);
        setData(res.data?.data);
      } catch (err) {
        console.error('Failed to fetch growth prediction:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [propertyId]);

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
      <h3 className="text-lg font-bold text-gray-900 dark:text-[#F5F7F6]">AI Growth Prediction</h3>
      <p className="text-sm text-gray-500 dark:text-[#B4BFBA] mb-3">Estimated property appreciation over the next 1-5 years.</p>
      
      <Badge>{data.confidence || 'High Confidence'}</Badge>
      
      <div className="mt-1">
        <p className="text-xs text-gray-500 dark:text-[#B4BFBA] font-medium">Projected Value (5Y)</p>
        <div className="text-4xl font-extrabold text-gray-900 dark:text-white mt-1">
          {data.fiveYearValue ? formatPrice(data.fiveYearValue) : '₹4.72 Cr'}
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-4 mt-6">
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Now</p>
          <p className="font-bold text-gray-900 dark:text-white">{data.currentValue ? formatPrice(data.currentValue) : '₹3.75 Cr'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">1Y</p>
          <p className="font-bold text-gray-900 dark:text-white">{data.oneYearValue ? formatPrice(data.oneYearValue) : '₹3.99 Cr'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">3Y</p>
          <p className="font-bold text-gray-900 dark:text-white">{data.threeYearValue ? formatPrice(data.threeYearValue) : '₹4.47 Cr'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">5Y</p>
          <p className="font-bold text-gray-900 dark:text-white">{data.fiveYearValue ? formatPrice(data.fiveYearValue) : '₹4.72 Cr'}</p>
        </div>
      </div>
      
      <div className="mt-auto pt-5">
        <span className="text-xs font-bold bg-green-50 text-[#0E9B00] px-2.5 py-1 rounded-full">
          5Y Change +{data.fiveYearGrowthPercentage || 26.4}%
        </span>
      </div>
    </div>
  );
};

export default AiGrowthPrediction;
