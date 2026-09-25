import React from 'react';

export const AiMarketTrends = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Market Trends</h3>
    <p className="text-sm text-gray-500 mb-8">Local price, demand and inventory movement.</p>
    
    <div className="grid grid-cols-3 gap-4 mb-8">
      <div>
        <p className="text-xs text-gray-500 mb-1">Price / sq.ft</p>
        <p className="font-bold text-2xl text-gray-900">₹7,200</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">Demand Trend</p>
        <p className="font-bold text-2xl text-gray-900">Rising</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">Avg. Days on Market</p>
        <p className="font-bold text-2xl text-gray-900">48</p>
      </div>
    </div>
    
    <div className="mt-auto">
      <span className="text-xs font-bold bg-green-50 text-green-700 px-2 py-1 rounded inline-block mb-4">12M Change +8.6%</span>
      <div className="flex items-center gap-4 border-t border-gray-100 pt-4">
        <span className="text-sm font-bold text-gray-900">Signal</span>
        <span className="text-sm font-bold text-green-600">Healthy demand</span>
      </div>
    </div>
  </div>
);

export default AiMarketTrends;
