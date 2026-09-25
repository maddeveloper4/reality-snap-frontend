import React from 'react';
import Badge from './Badge';

export const AiPropertyValuation = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Property Valuation</h3>
    <p className="text-sm text-gray-500 mb-3">AI-estimated market value using comparable and market signals.</p>
    
    <Badge>92% Confidence</Badge>
    
    <div className="mt-1">
      <p className="text-xs text-gray-500 font-medium">Estimated Market Value</p>
      <div className="text-4xl font-extrabold text-gray-900 mt-1">₹3.82 Cr</div>
    </div>
    
    <div className="grid grid-cols-2 gap-8 mt-5 w-2/3">
      <div>
        <p className="text-xs text-gray-500 mb-1">Price / Sq.ft</p>
        <p className="font-bold text-xl text-gray-900">₹9,850</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">vs. Area Avg</p>
        <p className="font-bold text-xl text-gray-900">+4.6%</p>
      </div>
    </div>
    
    <div className="mt-6 pt-5 border-t border-gray-100">
      <p className="text-sm text-gray-600">Valuation is above the local average, supported by location and amenities.</p>
    </div>
  </div>
);

export default AiPropertyValuation;
