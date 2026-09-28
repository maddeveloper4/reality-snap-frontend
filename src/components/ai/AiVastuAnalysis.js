import React, { useState, useEffect } from 'react';
import { Loader2, Check } from 'lucide-react';
import { aiAPI } from '@/services/api';

export const AiVastuAnalysis = ({ propertyId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;
    const fetchData = async () => {
      try {
        const res = await aiAPI.getVastuAnalysis(propertyId);
        setData(res.data?.data || {});
      } catch (err) {
        console.error('Failed to fetch vastu analysis:', err);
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
      <h3 className="text-lg font-bold text-gray-900 dark:text-[#F5F7F6]">AI Vastu Analysis</h3>
      <p className="text-sm text-gray-500 dark:text-[#B4BFBA] mb-4">Property orientation and layout assessment.</p>
      
      <div className="mb-4">
        <span className="bg-[#ECFCE6] text-[#0E9B00] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
          {displayData.score || 0} / 100
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <h4 className="text-sm font-bold text-[#092B20] dark:text-white mb-2">Pros</h4>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
            {(displayData.pros || []).map((pro, i) => (
              <li key={i} className="flex items-start gap-1">
                <Check size={14} className="text-[#0E9B00] mt-0.5 shrink-0" />
                <span>{pro}</span>
              </li>
            ))}
            {(!displayData.pros || displayData.pros.length === 0) && (
              <li className="text-gray-400 italic">No pros identified</li>
            )}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-[#092B20] dark:text-white mb-2">Cons</h4>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
            {(displayData.cons || []).map((con, i) => (
              <li key={i} className="flex items-start gap-1">
                <span className="text-gray-400 mt-0.5 shrink-0 text-lg leading-[0.5]">•</span>
                <span>{con}</span>
              </li>
            ))}
            {(!displayData.cons || displayData.cons.length === 0) && (
              <li className="text-gray-400 italic">No cons identified</li>
            )}
          </ul>
        </div>
      </div>
      
      <hr className="my-5 border-gray-100 dark:border-white/10" />
      
      <div className="mt-1">
        <h4 className="text-sm font-bold text-[#092B20] dark:text-[#F5F7F6] mb-1">Remedies</h4>
        <p className="text-sm text-gray-600 dark:text-gray-400">{displayData.remedies || 'No specific remedies suggested.'}</p>
      </div>
    </div>
  );
};

export default AiVastuAnalysis;
