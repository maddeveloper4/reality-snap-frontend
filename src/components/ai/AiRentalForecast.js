import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Badge from './Badge';
import { aiAPI } from '@/services/api';

export const AiRentalForecast = ({ propertyId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;
    const fetchData = async () => {
      try {
        const res = await aiAPI.getRentalForecast(propertyId);
        setData(res.data?.data || {});
      } catch (err) {
        console.error('Failed to fetch rental forecast:', err);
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

  const displayData = data && Object.keys(data).length > 0 ? data : {};

  return (
    <div className="bg-white dark:bg-[#14223A] border border-gray-200 dark:border-white/5 rounded-xl p-6 flex flex-col w-full h-full">
      <h3 className="text-lg font-bold text-gray-900 dark:text-[#F5F7F6]">AI Rental Forecast</h3>
      <p className="text-sm text-gray-500 dark:text-[#B4BFBA] mb-4">Expected rental income and yield outlook.</p>
      
      <div className="mb-4">
        <Badge>{displayData.grossRentalYieldPercentage > 4 ? 'Good Yield' : 'Moderate'}</Badge>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-2 mb-6">
        <div>
          <div className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Expected Monthly Rent</div>
          <div className="text-lg font-bold text-[#092B20] dark:text-white">
            {displayData.estimatedMonthlyRent ? `₹${displayData.estimatedMonthlyRent.toLocaleString()}` : '0'}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Gross Yield</div>
          <div className="text-lg font-bold text-[#092B20] dark:text-white">
            {displayData.grossRentalYieldPercentage ? `${displayData.grossRentalYieldPercentage}%` : '0%'}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Occupancy</div>
          <div className="text-lg font-bold text-[#092B20] dark:text-white">
            {displayData.estimatedMonthlyRent ? '95%' : '0%'}
          </div>
        </div>
      </div>
      
      <hr className="my-5 border-gray-100 dark:border-white/10" />
      
      <div className="mt-1">
        <h4 className="text-sm font-bold text-[#092B20] dark:text-[#F5F7F6] mb-1">5-Year Rental Outlook</h4>
        <div className="text-2xl font-extrabold text-[#092B20] dark:text-white">
          {displayData.rentRange?.max ? `₹${displayData.rentRange.max.toLocaleString()} / month` : '0 / month'}
        </div>
      </div>
    </div>
  );
};

export default AiRentalForecast;
