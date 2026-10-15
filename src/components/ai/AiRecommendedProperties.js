import React from 'react';
import Badge from './Badge';

export const AiRecommendedProperties = () => (
  <div className="bg-white dark:bg-[#14223A] border border-gray-200 dark:border-white/5 rounded-2xl p-6 flex flex-col w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
    <h3 className="text-lg font-bold text-[#092B20] dark:text-[#F5F7F6]">AI Recommended Properties</h3>
    <p className="text-sm text-gray-500 dark:text-[#8E9B96] mb-3">Properties matched to the user's preferences and signals.</p>
    
    <Badge>Personalised</Badge>
    
    <div className="space-y-3 mt-4">
      <div className="flex items-center justify-between border border-[#E0E6EA] dark:border-white/5 bg-[#F8FAF9] dark:bg-[#101D33] rounded-xl p-3">
        <div className="flex items-center gap-3">
          <div>
            <p className="font-bold text-sm text-[#092B20] dark:text-[#F5F7F6]">Skyline Residences</p>
            <p className="text-xs text-gray-500 dark:text-[#8E9B96]">₹1.25 Cr</p>
          </div>
        </div>
        <span className="text-[10px] font-bold text-[#0E9B00] dark:text-emerald-400 bg-green-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full">92% Match</span>
      </div>
      
      <div className="flex items-center justify-between border border-[#E0E6EA] dark:border-white/5 bg-[#F8FAF9] dark:bg-[#101D33] rounded-xl p-3">
        <div className="flex items-center gap-3">
          <div>
            <p className="font-bold text-sm text-[#092B20] dark:text-[#F5F7F6]">Green Valley Heights</p>
            <p className="text-xs text-gray-500 dark:text-[#8E9B96]">₹1.48 Cr</p>
          </div>
        </div>
        <span className="text-[10px] font-bold text-[#0E9B00] dark:text-emerald-400 bg-green-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full">88% Match</span>
      </div>
      
      <div className="flex items-center justify-between border border-[#E0E6EA] dark:border-white/5 bg-[#F8FAF9] dark:bg-[#101D33] rounded-xl p-3">
        <div className="flex items-center gap-3">
          <div>
            <p className="font-bold text-sm text-[#092B20] dark:text-[#F5F7F6]">Urban Crest</p>
            <p className="text-xs text-gray-500 dark:text-[#8E9B96]">₹1.62 Cr</p>
          </div>
        </div>
        <span className="text-[10px] font-bold text-[#0E9B00] dark:text-emerald-400 bg-green-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full">84% Match</span>
      </div>
    </div>
  </div>
);

export default AiRecommendedProperties;
