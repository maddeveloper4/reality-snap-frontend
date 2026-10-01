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
      <div className="bg-white dark:bg-[#14223A] border border-gray-100 dark:border-white/5 rounded-2xl p-6 flex flex-col w-full h-full min-h-[300px] items-center justify-center shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <Loader2 className="animate-spin text-[#0E9B00]" size={32} />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <div className="flex justify-between items-start mb-1">
        <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">AI Legal & Risk Analysis</h3>
        <Badge>{data.titleRisk || 'N/A'} Risk</Badge>
      </div>
      <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] mb-6 font-medium">AI-generated property risk summary and key legal checks.</p>
      
      <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-5 border border-slate-100 dark:border-white/5 mb-6">
        <div className="grid grid-cols-[1fr_1fr] gap-y-4 text-[14px] w-full">
          <div className="text-slate-500 dark:text-[#B4BFBA] font-medium">Title Risk</div>
          <div className="font-extrabold text-[#1D293D] dark:text-white capitalize">{data.titleRisk || 'N/A'}</div>
          
          <div className="text-slate-500 dark:text-[#B4BFBA] font-medium">Encumbrance</div>
          <div className="font-extrabold text-[#1D293D] dark:text-white">{data.encumbranceFlags?.length ? 'Flags Present' : 'Clear'}</div>
          
          <div className="text-slate-500 dark:text-[#B4BFBA] font-medium">Documents</div>
          <div className="font-extrabold text-[#1D293D] dark:text-white">{data.reraCompliant ? 'RERA Verified' : 'Requires Verification'}</div>
        </div>
      </div>
      
      <div className="mt-auto pt-5 border-t border-slate-100 dark:border-white/10 space-y-5">
        <div>
          <h4 className="text-[12px] font-bold text-slate-500 dark:text-[#F5F7F6] mb-2 uppercase tracking-wide">Details</h4>
          <p className="text-[14px] text-[#1D293D] dark:text-gray-300 font-medium leading-relaxed">{data.details || 'No concerns available.'}</p>
        </div>
        
        <div>
          <h4 className="text-[12px] font-bold text-slate-500 dark:text-[#F5F7F6] mb-2 uppercase tracking-wide">Environmental Flags</h4>
          <div className="text-[14px] font-medium text-[#1D293D] dark:text-gray-300 flex flex-col gap-2">
            {data.environmentalFlags && data.environmentalFlags.length > 0 ? (
              data.environmentalFlags.map((c, i) => (
                <div key={i} className="flex items-start">
                  <span className="mr-2 text-[#D97706] mt-[2px] font-bold">•</span> <span className="leading-relaxed">{c}</span>
                </div>
              ))
            ) : (
              <div className="text-slate-500 italic">None specified</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiLegalRiskAnalysis;
