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
      <div className="bg-white dark:bg-[#14223A] border border-gray-100 dark:border-white/5 rounded-2xl p-6 flex flex-col w-full h-full min-h-[300px] items-center justify-center shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <Loader2 className="animate-spin text-[#0E9B00]" size={32} />
      </div>
    );
  }

  const displayData = data && Object.keys(data).length > 0 ? data : {};

  return (
    <div className="bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <div className="flex justify-between items-start mb-1">
        <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">AI Vastu Analysis</h3>
        <span className="bg-[#ECFCE6] text-[#0E9B00] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
          {displayData.vastuScore || 0} / 100
        </span>
      </div>
      <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] mb-6 font-medium">Property orientation and layout assessment.</p>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/5">
          <h4 className="text-[11px] text-slate-500 dark:text-[#B4BFBA] mb-2 font-bold uppercase tracking-wide">Compliance Status</h4>
          <ul className="text-[14px] font-medium text-[#1D293D] dark:text-gray-300 space-y-1">
            {displayData.complianceStatus ? (
              <li className="flex items-start gap-1">
                <Check size={16} className="text-[#0E9B00] mt-0.5 shrink-0" />
                <span>{displayData.complianceStatus}</span>
              </li>
            ) : (
              <li className="text-gray-400 italic">No pros identified</li>
            )}
          </ul>
        </div>
        <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/5">
          <h4 className="text-[11px] text-slate-500 dark:text-[#B4BFBA] mb-2 font-bold uppercase tracking-wide">Doshas Identified</h4>
          <ul className="text-[14px] font-medium text-[#1D293D] dark:text-gray-300 space-y-1">
            {(displayData.doshasIdentified || []).map((con, i) => (
              <li key={i} className="flex items-start gap-1">
                <span className="text-gray-400 mt-[2px] shrink-0 text-lg leading-[0.5]">•</span>
                <span>{con}</span>
              </li>
            ))}
            {(!displayData.doshasIdentified || displayData.doshasIdentified.length === 0) && (
              <li className="text-gray-400 italic">No cons identified</li>
            )}
          </ul>
        </div>
      </div>
      
      <div className="mt-auto pt-5 border-t border-slate-100 dark:border-white/10">
        <h4 className="text-[12px] font-bold text-slate-500 dark:text-[#F5F7F6] mb-2 uppercase tracking-wide">Remedies</h4>
        <div className="text-[14px] font-medium text-[#1D293D] dark:text-gray-300 flex flex-col gap-2">
          {displayData.remedies && displayData.remedies.length > 0 ? (
            displayData.remedies.map((remedy, i) => (
              <div key={i} className="flex items-start">
                <span className="mr-2 text-[#0E9B00] mt-[2px] font-bold">•</span> <span className="leading-relaxed">{remedy}</span>
              </div>
            ))
          ) : (
            <div className="italic text-slate-500">No specific remedies suggested.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiVastuAnalysis;
