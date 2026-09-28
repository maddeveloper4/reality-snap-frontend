import React from 'react';

export const AiEmiCalculator = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI EMI Calculator</h3>
    <p className="text-sm text-gray-500 mb-6">Estimate monthly loan payments for this property.</p>
    
    <div className="grid grid-cols-3 gap-3 mb-6">
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Principal</label>
        <input type="text" defaultValue="₹3.00 Cr" className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
      </div>
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Interest Rate</label>
        <input type="text" defaultValue="8.5%" className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
      </div>
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Tenure</label>
        <input type="text" defaultValue="20 Years" className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
      </div>
    </div>
    
    <div>
      <p className="text-xs text-gray-500 font-medium">Estimated EMI</p>
      <div className="text-4xl font-extrabold text-gray-900 mt-1">₹2,60,000 / month</div>
    </div>
    
    <div className="grid grid-cols-2 gap-8 mt-5">
      <div>
        <p className="text-xs text-gray-500 mb-1">Total Interest</p>
        <p className="font-bold text-gray-900">₹3.24 Cr</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">Total Payment</p>
        <p className="font-bold text-gray-900">₹6.24 Cr</p>
      </div>
    </div>
  </div>
);

export default AiEmiCalculator;
