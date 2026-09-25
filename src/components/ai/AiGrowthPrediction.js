import React from 'react';
import Badge from './Badge';

export const AiGrowthPrediction = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Growth Prediction</h3>
    <p className="text-sm text-gray-500 mb-3">Estimated property appreciation over the next 1-5 years.</p>
    
    <Badge>High Confidence</Badge>
    
    <div className="mt-1">
      <p className="text-xs text-gray-500 font-medium">Projected Value</p>
      <div className="text-4xl font-extrabold text-gray-900 mt-1">₹4.72 Cr</div>
    </div>
    
    <div className="grid grid-cols-4 gap-4 mt-6">
      <div>
        <p className="text-xs text-gray-500 mb-1">Now</p>
        <p className="font-bold text-gray-900">₹3.75 Cr</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">1Y</p>
        <p className="font-bold text-gray-900">₹3.99 Cr</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">3Y</p>
        <p className="font-bold text-gray-900">₹4.47 Cr</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">5Y</p>
        <p className="font-bold text-gray-900">₹4.72 Cr</p>
      </div>
    </div>
    
    <div className="mt-5">
      <span className="text-xs font-bold bg-green-50 text-green-700 px-2 py-1 rounded">5Y Change +26.4%</span>
    </div>
  </div>
);

export default AiGrowthPrediction;
