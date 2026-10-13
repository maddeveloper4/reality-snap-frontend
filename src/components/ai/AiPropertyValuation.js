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
          propertyType: property.propertyType || property.type || 'Apartment'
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
      <div className="bg-white dark:bg-[#14223A] border border-gray-100 dark:border-white/5 rounded-2xl p-6 flex flex-col w-full h-full min-h-[300px] items-center justify-center shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <Loader2 className="animate-spin text-[#0E9B00]" size={32} />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <div className="flex justify-between items-start mb-1">
        <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">AI Property Valuation</h3>
        <Badge>{data.confidenceScore ? `${Math.round(data.confidenceScore * 100)}% Confidence` : 'N/A'}</Badge>
      </div>
      <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] mb-6 font-medium">AI-estimated market value using comparable and market signals.</p>
      
      <div className="mb-6 bg-[#0E9B00]/5 border border-[#0E9B00]/10 rounded-2xl p-6 flex flex-col items-center justify-center">
        <p className="text-[12px] text-slate-500 font-bold uppercase tracking-widest mb-2">Estimated Market Value</p>
        <div className="text-[40px] font-extrabold text-[#0E9B00] dark:text-[#0E9B00] leading-none">
          {data.estimatedPrice ? formatPrice(data.estimatedPrice) : '0'}
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/5">
          <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] mb-1 font-bold uppercase tracking-wide">Price / Sq.ft</p>
          <p className="font-extrabold text-[18px] text-[#1D293D] dark:text-white">{data.pricePerSqFt ? `₹${data.pricePerSqFt.toLocaleString('en-IN')}` : '0'}</p>
        </div>
        <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/5">
          <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] mb-1 font-bold uppercase tracking-wide">Market Demand</p>
          <p className="font-extrabold text-[18px] text-[#1D293D] dark:text-white">{data.marketDemand || 'N/A'}</p>
        </div>
      </div>
      
      <div className="mt-auto pt-5 border-t border-slate-100 dark:border-white/10">
        <p className="text-[13px] text-[#1D293D] dark:text-gray-300 font-medium leading-relaxed">{data.valuationSummary || 'No valuation summary available.'}</p>
      </div>
    </div>
  );
};

export default AiPropertyValuation;
