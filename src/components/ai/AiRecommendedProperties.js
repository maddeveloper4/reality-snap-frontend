import React from 'react';
import Badge from './Badge';

export const AiRecommendedProperties = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full h-full">
    <h3 className="text-lg font-bold text-[#092B20]">AI Recommended Properties</h3>
    <p className="text-sm text-gray-500 mb-3">Properties matched to the user's preferences and signals.</p>
    
    <Badge>Personalised</Badge>
    
    <div className="space-y-3 mt-4">
      <div className="flex items-center justify-between border border-[#E0E6EA] bg-[#F8FAF9] rounded-xl p-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-green-50 text-[#0E9B00] flex items-center justify-center font-bold text-xs">P</div>
          <div>
            <p className="font-bold text-sm text-[#092B20]">Skyline Residences</p>
            <p className="text-xs text-gray-500">₹1.25 Cr</p>
          </div>
        </div>
        <span className="text-[10px] font-bold text-[#0E9B00] bg-green-50 px-2.5 py-1 rounded-full">92% Match</span>
      </div>
      
      <div className="flex items-center justify-between border border-[#E0E6EA] bg-[#F8FAF9] rounded-xl p-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-green-50 text-[#0E9B00] flex items-center justify-center font-bold text-xs">P</div>
          <div>
            <p className="font-bold text-sm text-[#092B20]">Green Valley Heights</p>
            <p className="text-xs text-gray-500">₹1.48 Cr</p>
          </div>
        </div>
        <span className="text-[10px] font-bold text-[#0E9B00] bg-green-50 px-2.5 py-1 rounded-full">88% Match</span>
      </div>
      
      <div className="flex items-center justify-between border border-[#E0E6EA] bg-[#F8FAF9] rounded-xl p-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-green-50 text-[#0E9B00] flex items-center justify-center font-bold text-xs">P</div>
          <div>
            <p className="font-bold text-sm text-[#092B20]">Urban Crest</p>
            <p className="text-xs text-gray-500">₹1.62 Cr</p>
          </div>
        </div>
        <span className="text-[10px] font-bold text-[#0E9B00] bg-green-50 px-2.5 py-1 rounded-full">84% Match</span>
      </div>
    </div>
  </div>
);

export default AiRecommendedProperties;
