import React, { useState, useEffect } from 'react';

export const AiAffordabilityCalculator = () => {
  const [incomeStr, setIncomeStr] = useState('₹2.50L');
  const [existingEmiStr, setExistingEmiStr] = useState('₹45K');
  const [downPaymentStr, setDownPaymentStr] = useState('₹50L');
  const [interestStr, setInterestStr] = useState('8.5%');
  const [tenureStr, setTenureStr] = useState('20 Years');

  const [maxLoan, setMaxLoan] = useState(0);
  const [maxBudget, setMaxBudget] = useState(0);
  const [recommendedEmi, setRecommendedEmi] = useState(0);
  const [isAffordable, setIsAffordable] = useState(true);

  useEffect(() => {
    const parseValue = (str) => {
      const val = parseFloat(str.replace(/[^0-9.]/g, ''));
      if (isNaN(val)) return 0;
      if (str.toLowerCase().includes('cr')) return val * 10000000;
      if (str.toLowerCase().includes('l')) return val * 100000;
      if (str.toLowerCase().includes('k')) return val * 1000;
      return val;
    };

    const income = parseValue(incomeStr);
    const existing = parseValue(existingEmiStr);
    const downPayment = parseValue(downPaymentStr);
    const r = parseFloat(interestStr.replace(/[^0-9.]/g, '')) / 12 / 100 || 0;
    const n = parseFloat(tenureStr.replace(/[^0-9.]/g, '')) * 12 || 0;

    // Use 60% of income as max allowed for total EMI
    const maxAllowedEmi = (income * 0.6) - existing;
    const finalRecommendedEmi = Math.max(0, maxAllowedEmi);

    if (finalRecommendedEmi > 0 && r > 0 && n > 0) {
      // P = EMI * ((1+r)^n - 1) / (r * (1+r)^n)
      const p = finalRecommendedEmi * (Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n));
      setMaxLoan(p);
      setMaxBudget(p + downPayment);
    } else {
      setMaxLoan(0);
      setMaxBudget(downPayment);
    }
    
    setRecommendedEmi(finalRecommendedEmi);
    setIsAffordable(finalRecommendedEmi > 0);
  }, [incomeStr, existingEmiStr, downPaymentStr, interestStr, tenureStr]);

  const formatCurrency = (val) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
    return `₹${val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
      <h3 className="text-lg font-bold text-gray-900">AI Affordability Calculator</h3>
      <p className="text-sm text-gray-500 mb-6">See what property price fits your monthly budget.</p>
      
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div>
          <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Monthly Income</label>
          <input type="text" value={incomeStr} onChange={e => setIncomeStr(e.target.value)} className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
        </div>
        <div>
          <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Existing EMI</label>
          <input type="text" value={existingEmiStr} onChange={e => setExistingEmiStr(e.target.value)} className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
        </div>
        <div>
          <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Down Payment</label>
          <input type="text" value={downPaymentStr} onChange={e => setDownPaymentStr(e.target.value)} className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3 mb-6 w-2/3">
        <div>
          <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Interest</label>
          <input type="text" value={interestStr} onChange={e => setInterestStr(e.target.value)} className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
        </div>
        <div>
          <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Tenure</label>
          <input type="text" value={tenureStr} onChange={e => setTenureStr(e.target.value)} className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-8 mb-6 border-b border-gray-100 pb-5">
        <div>
          <p className="text-xs text-gray-500 mb-1">Maximum Eligible Loan</p>
          <p className="font-bold text-xl text-gray-900">{formatCurrency(maxLoan)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Maximum Property Budget</p>
          <p className="font-bold text-xl text-gray-900">{formatCurrency(maxBudget)}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        {isAffordable ? (
          <span className="text-[10px] font-bold uppercase bg-green-50 text-[#0E9B00] px-2.5 py-1 rounded-full">Affordable: Yes</span>
        ) : (
          <span className="text-[10px] font-bold uppercase bg-red-50 text-red-700 px-2.5 py-1 rounded-full">Affordable: No</span>
        )}
        <span className="text-sm font-bold text-gray-900">Recommended EMI {formatCurrency(recommendedEmi)}</span>
      </div>
    </div>
  );
};

export default AiAffordabilityCalculator;
