import React from 'react';
import Badge from './Badge';

export const AiInvestmentScore = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Investment Score</h3>
    <p className="text-sm text-gray-500 mb-3">Overall investment potential based on property + market signals.</p>
    
    <div className="flex gap-12 mt-2">
      <div className="flex flex-col">
        <Badge>AI Insight</Badge>
        <div className="flex items-baseline gap-1 mt-1">
          <span className="text-5xl font-extrabold text-gray-900">82</span>
          <span className="text-lg font-medium text-gray-500">/ 100</span>
        </div>
      </div>
      
      <div className="flex-1">
        <h4 className="text-sm font-bold text-gray-900 mb-2">Score Breakdown</h4>
        <div className="grid grid-cols-2 gap-y-2 gap-x-8 text-sm">
          <div className="flex justify-between"><span className="text-gray-500">Location</span><span className="font-bold">88</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Growth</span><span className="font-bold">86</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Rental</span><span className="font-bold">84</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Demand</span><span className="font-bold">91</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Risk</span><span className="font-bold">72</span></div>
        </div>
      </div>
    </div>
    
    <div className="mt-6 pt-5 border-t border-gray-100">
      <h4 className="text-sm font-bold text-gray-900 mb-1">Recommendation</h4>
      <p className="text-sm text-gray-600">Strong investment potential based on location, growth, rental demand and market signals.</p>
    </div>
  </div>
);

export default AiInvestmentScore;
