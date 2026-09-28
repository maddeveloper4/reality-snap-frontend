import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Badge from './Badge';
import { aiAPI } from '@/services/api';

export const AiLegalRiskAnalysis = ({ propertyId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;
    const fetchData = async () => {
      try {
        const res = await aiAPI.getLegalAnalysis(propertyId);
        setData(res.data?.data);
      } catch (err) {
        console.error('Failed to fetch legal analysis:', err);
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
      <h3 className="text-lg font-bold text-gray-900 dark:text-[#F5F7F6]">AI Legal & Risk Analysis</h3>
      <p className="text-sm text-gray-500 dark:text-[#B4BFBA] mb-3">AI-generated property risk summary and key legal checks.</p>
      
      <Badge>{data.riskLevel || 'Low Risk'}</Badge>
      
      <div className="grid grid-cols-2 gap-y-3 gap-x-8 text-sm mt-3 w-3/4">
        <div className="flex justify-between"><span className="text-gray-500 dark:text-[#B4BFBA]">Title & Ownership</span><span className="font-bold text-gray-900 dark:text-white">{data.checks?.title || 'Clear'}</span></div>
        <div className="flex justify-between"><span className="text-gray-500 dark:text-[#B4BFBA]">Encumbrance</span><span className="font-bold text-gray-900 dark:text-white">{data.checks?.encumbrance || 'No Issue'}</span></div>
        <div className="flex justify-between"><span className="text-gray-500 dark:text-[#B4BFBA]">Documents</span><span className="font-bold text-gray-900 dark:text-white">{data.checks?.documents || 'Verified'}</span></div>
      </div>
      
      <div className="mt-6">
        <h4 className="text-sm font-bold text-gray-900 dark:text-[#F5F7F6] mb-1">Concerns</h4>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{data.concerns || 'No major legal concerns identified from available records.'}</p>
        
        <h4 className="text-sm font-bold text-gray-900 dark:text-[#F5F7F6] mb-1">Clearances Needed</h4>
        <ul className="text-sm text-gray-600 dark:text-gray-400 list-disc pl-4 space-y-1">
          {data.clearancesNeeded ? (
            data.clearancesNeeded.map((c, i) => <li key={i}>{c}</li>)
          ) : (
            <>
              <li>Title check</li>
              <li>EC check</li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
};

export default AiLegalRiskAnalysis;
