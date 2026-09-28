import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Badge from './Badge';
import { aiAPI } from '@/services/api';

export const AiInvestmentScore = ({ propertyId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;
    const fetchData = async () => {
      try {
        const res = await aiAPI.getInvestmentScore(propertyId);
        setData(res.data?.data);
      } catch (err) {
        console.error('Failed to fetch investment score:', err);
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
      <h3 className="text-lg font-bold text-gray-900 dark:text-[#F5F7F6]">AI Investment Score</h3>
      <p className="text-sm text-gray-500 dark:text-[#B4BFBA] mb-4">Overall investment potential based on property + market signals.</p>
      
      <div className="flex gap-12 mt-1">
        <div className="flex flex-col">
          <div>
            <Badge>AI INSIGHT</Badge>
          </div>
          <div className="flex items-baseline gap-1 mt-3">
            <span className="text-[40px] leading-none font-extrabold text-[#092B20] dark:text-white">{data.score || 82}</span>
            <span className="text-lg font-medium text-gray-500 dark:text-[#B4BFBA]">/ 100</span>
          </div>
        </div>
        
        <div className="flex-1">
          <h4 className="text-sm font-bold text-[#092B20] dark:text-[#F5F7F6] mb-2">Score Breakdown</h4>
          <div className="grid grid-cols-[1fr_1fr] gap-y-1.5 text-sm w-3/4">
            <div className="text-gray-500 dark:text-[#B4BFBA]">Location</div>
            <div className="font-bold text-[#092B20] dark:text-white">{data.breakdown?.location || 88}</div>
            
            <div className="text-gray-500 dark:text-[#B4BFBA]">Growth</div>
            <div className="font-bold text-[#092B20] dark:text-white">{data.breakdown?.growth || 86}</div>
            
            <div className="text-gray-500 dark:text-[#B4BFBA]">Rental</div>
            <div className="font-bold text-[#092B20] dark:text-white">{data.breakdown?.rental || 84}</div>
            
            <div className="text-gray-500 dark:text-[#B4BFBA]">Demand</div>
            <div className="font-bold text-[#092B20] dark:text-white">{data.breakdown?.demand || 91}</div>
            
            <div className="text-gray-500 dark:text-[#B4BFBA]">Risk</div>
            <div className="font-bold text-[#092B20] dark:text-white">{data.breakdown?.risk || 72}</div>
          </div>
        </div>
      </div>
      
      <hr className="my-5 border-gray-100 dark:border-white/10" />
      
      <div className="mt-1">
        <h4 className="text-sm font-bold text-[#092B20] dark:text-[#F5F7F6] mb-1">Recommendation</h4>
        <p className="text-sm text-gray-600 dark:text-gray-400">{data.recommendation || 'Strong investment potential based on location, growth, rental demand and market signals.'}</p>
      </div>
    </div>
  );
};

export default AiInvestmentScore;
