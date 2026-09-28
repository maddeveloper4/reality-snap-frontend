import React from 'react';
import Badge from './Badge';

export const AiRecommendedProperties = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full h-full">
    <h3 className="text-lg font-bold text-gray-900">AI Recommended Properties</h3>
    <p className="text-sm text-gray-500 mb-3">Properties matched to the user's preferences and signals.</p>
    
    <Badge>Personalised</Badge>
    
    <div className="space-y-4 mt-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-bold text-sm text-gray-900">Skyline Residences</p>
          <p className="text-xs text-gray-500">₹1.25 Cr</p>
        </div>
        <span className="text-[10px] font-bold text-[#0E9B00] bg-green-50 px-2.5 py-1 rounded-full">92% Match</span>
      </div>
      
      <div className="flex items-center justify-between border-t border-gray-100 pt-4">
        <div>
          <p className="font-bold text-sm text-gray-900">Green Valley Heights</p>
          <p className="text-xs text-gray-500">₹1.68 Cr</p>
        </div>
        <span className="text-[10px] font-bold text-[#0E9B00] bg-green-50 px-2.5 py-1 rounded-full">88% Match</span>
      </div>
      
      <div className="flex items-center justify-between border-t border-gray-100 pt-4">
        <div>
          <p className="font-bold text-sm text-gray-900">Urban Crest</p>
          <p className="text-xs text-gray-500">₹1.82 Cr</p>
        </div>
        <span className="text-[10px] font-bold text-[#0E9B00] bg-green-50 px-2.5 py-1 rounded-full">86% Match</span>
      </div>
    </div>
  </div>
);

export default AiRecommendedProperties;
