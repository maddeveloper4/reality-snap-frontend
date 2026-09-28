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
      <p className="text-sm text-gray-500 dark:text-[#B4BFBA] mb-4">AI-generated property risk summary and key legal checks.</p>
      
      <div>
        <Badge>{data.titleRisk || 'N/A'} Risk</Badge>
      </div>
      
      <div className="grid grid-cols-[1fr_1fr] gap-y-2 mt-5 text-sm w-3/4">
        <div className="text-gray-500 dark:text-[#B4BFBA]">Title Risk</div>
        <div className="font-bold text-gray-900 dark:text-white capitalize">{data.titleRisk || 'N/A'}</div>
        
        <div className="text-gray-500 dark:text-[#B4BFBA]">Encumbrance</div>
        <div className="font-bold text-gray-900 dark:text-white">{data.encumbranceFlags?.length ? 'Flags Present' : 'Clear'}</div>
        
        <div className="text-gray-500 dark:text-[#B4BFBA]">Documents</div>
        <div className="font-bold text-gray-900 dark:text-white">{data.reraCompliant ? 'RERA Verified' : 'Requires Verification'}</div>
      </div>
      
      <hr className="my-5 border-gray-100 dark:border-white/10" />
      
      <div className="mt-1">
        <h4 className="text-sm font-bold text-gray-900 dark:text-[#F5F7F6] mb-1">Details</h4>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{data.details || 'No concerns available.'}</p>
        
        <h4 className="text-sm font-bold text-gray-900 dark:text-[#F5F7F6] mb-1">Environmental Flags</h4>
        <div className="text-sm text-gray-600 dark:text-gray-400 flex flex-wrap flex-col items-start gap-y-1">
          {data.environmentalFlags && data.environmentalFlags.length > 0 ? (
            data.environmentalFlags.map((c, i) => (
              <div key={i} className="flex items-center">
                <span className="mr-2 text-gray-400">•</span> {c}
              </div>
            ))
          ) : (
            <div className="text-gray-400 italic">None specified</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiLegalRiskAnalysis;
