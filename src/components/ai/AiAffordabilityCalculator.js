import React from 'react';

export const AiAffordabilityCalculator = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Affordability Calculator</h3>
    <p className="text-sm text-gray-500 mb-6">See what property price fits your monthly budget.</p>
    
    <div className="grid grid-cols-3 gap-3 mb-4">
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Monthly Income</label>
        <input type="text" defaultValue="₹2.50L" className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
      </div>
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Existing EMI</label>
        <input type="text" defaultValue="₹45K" className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
      </div>
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Down Payment</label>
        <input type="text" defaultValue="₹50L" className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
      </div>
    </div>
    
    <div className="grid grid-cols-2 gap-3 mb-6 w-2/3">
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Interest</label>
        <input type="text" defaultValue="8.5%" className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
      </div>
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Tenure</label>
        <input type="text" defaultValue="20 Years" className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
      </div>
    </div>
    
    <div className="grid grid-cols-2 gap-8 mb-6 border-b border-gray-100 pb-5">
      <div>
        <p className="text-xs text-gray-500 mb-1">Maximum Eligible Loan</p>
        <p className="font-bold text-xl text-gray-900">₹2.70 Cr</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">Maximum Property Budget</p>
        <p className="font-bold text-xl text-gray-900">₹3.20 Cr</p>
      </div>
    </div>
    
    <div className="flex items-center gap-4">
      <span className="text-[10px] font-bold uppercase bg-green-50 text-[#0E9B00] px-2.5 py-1 rounded-full">Affordable: Yes</span>
      <span className="text-sm font-bold text-gray-900">Recommended EMI ₹1.35L</span>
    </div>
  </div>
);

export default AiAffordabilityCalculator;
