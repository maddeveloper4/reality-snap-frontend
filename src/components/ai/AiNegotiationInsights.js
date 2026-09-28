import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import api from '@/services/api';

export const AiNegotiationInsights = ({ propertyId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;
    const fetchData = async () => {
      try {
        const res = await api.get(`/ai/negotiation-insights/${propertyId}`);
        setData(res.data?.data || {});
      } catch (err) {
        console.error('Failed to fetch negotiation insights:', err);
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
      <h3 className="text-lg font-bold text-gray-900 dark:text-[#F5F7F6]">AI Negotiation Insights</h3>
      <p className="text-sm text-gray-500 dark:text-[#B4BFBA] mb-4">AI guidance for making a stronger property offer.</p>
      
      <div className="mb-4">
        <span className="bg-[#FFF4E5] text-[#D97706] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
          {displayData.sellerMotivationIndex ? `${displayData.sellerMotivationIndex} Leverage` : 'N/A'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2 mb-6">
        <div>
          <div className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Target Offer</div>
          <div className="text-lg font-bold text-[#092B20] dark:text-white">
            {displayData.targetClosingPrice ? `₹${displayData.targetClosingPrice.toLocaleString()}` : '0'}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-[#B4BFBA] mb-1">Walk-away Price</div>
          <div className="text-lg font-bold text-[#092B20] dark:text-white">
            {displayData.maximumWalkawayPrice ? `₹${displayData.maximumWalkawayPrice.toLocaleString()}` : '0'}
          </div>
        </div>
      </div>
      
      <hr className="my-5 border-gray-100 dark:border-white/10" />
      
      <div className="mt-1 space-y-3">
        <div>
          <h4 className="text-sm font-bold text-[#092B20] dark:text-[#F5F7F6] mb-1">Strategy</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {displayData.negotiationTactics?.[0] || 'No specific strategy available.'}
          </p>
        </div>
        <div>
          <span className="text-sm font-bold text-[#0E9B00]">
            Potential Saving: {displayData.potentialSavings ? `₹${displayData.potentialSavings.toLocaleString()}` : '0'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AiNegotiationInsights;
