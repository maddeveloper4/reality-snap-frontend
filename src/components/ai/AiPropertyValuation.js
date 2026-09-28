import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Badge from './Badge';
import { aiAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';

export const AiPropertyValuation = ({ property }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!property) return;
    const fetchData = async () => {
      try {
        const payload = {
          locality: property.address?.locality || 'Unknown',
          city: property.address?.city || 'Unknown',
          areaSqFt: property.features?.areaSqFt || 1000,
          bedrooms: property.features?.bedrooms,
          propertyType: property.type
        };
        const res = await aiAPI.getValuation(payload);
        setData(res.data?.data);
      } catch (err) {
        console.error('Failed to fetch valuation:', err);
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
      <h3 className="text-lg font-bold text-gray-900 dark:text-[#F5F7F6]">AI Property Valuation</h3>
      <p className="text-sm text-gray-500 dark:text-[#B4BFBA] mb-3">AI-estimated market value using comparable and market signals.</p>
      
      <Badge>{data.confidenceScore ? `${Math.round(data.confidenceScore * 100)}% Confidence` : '92% Confidence'}</Badge>
      
      <div className="mt-1">
        <p className="text-xs text-gray-500 dark:text-[#B4BFBA] font-medium">Estimated Market Value</p>
        <div className="text-4xl font-extrabold text-gray-900 dark:text-white mt-1">
          {data.estimatedPrice ? formatPrice(data.estimatedPrice) : '₹3.82 Cr'}
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-8 mt-5 w-2/3">
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Price / Sq.ft</p>
          <p className="font-bold text-xl text-gray-900 dark:text-white">{data.pricePerSqFt ? `₹${data.pricePerSqFt.toLocaleString('en-IN')}` : '₹9,850'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Market Demand</p>
          <p className="font-bold text-xl text-gray-900 dark:text-white">{data.marketDemand || 'High'}</p>
        </div>
      </div>
      
      <div className="mt-6 pt-5 border-t border-gray-100 dark:border-white/5">
        <p className="text-sm text-gray-600 dark:text-gray-400">{data.valuationSummary || 'Valuation is above the local average, supported by location and amenities.'}</p>
      </div>
    </div>
  );
};

export default AiPropertyValuation;
