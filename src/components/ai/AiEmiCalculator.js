import React, { useState, useEffect } from 'react';

export const AiEmiCalculator = () => {
  const [principalStr, setPrincipalStr] = useState('₹3.00 Cr');
  const [interestStr, setInterestStr] = useState('8.5%');
  const [tenureStr, setTenureStr] = useState('20 Years');

  const [emi, setEmi] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);

  useEffect(() => {
    const parsePrincipal = (str) => {
      const val = parseFloat(str.replace(/[^0-9.]/g, ''));
      if (isNaN(val)) return 0;
      if (str.toLowerCase().includes('cr')) return val * 10000000;
      if (str.toLowerCase().includes('l')) return val * 100000;
      if (str.toLowerCase().includes('k')) return val * 1000;
      return val;
    };

    const p = parsePrincipal(principalStr);
    const r = parseFloat(interestStr.replace(/[^0-9.]/g, '')) / 12 / 100 || 0;
    const n = parseFloat(tenureStr.replace(/[^0-9.]/g, '')) * 12 || 0;

    if (p > 0 && r > 0 && n > 0) {
      const emiCalc = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const totalPaymentCalc = emiCalc * n;
      const totalInterestCalc = totalPaymentCalc - p;

      setEmi(emiCalc);
      setTotalPayment(totalPaymentCalc);
      setTotalInterest(totalInterestCalc);
    } else {
      setEmi(0);
      setTotalPayment(0);
      setTotalInterest(0);
    }
  }, [principalStr, interestStr, tenureStr]);

  const formatCurrency = (val) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    return `₹${val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
      <h3 className="text-lg font-bold text-gray-900">AI EMI Calculator</h3>
      <p className="text-sm text-gray-500 mb-6">Estimate monthly loan payments for this property.</p>
      
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div>
          <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Principal</label>
          <input type="text" value={principalStr} onChange={e => setPrincipalStr(e.target.value)} className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
        </div>
        <div>
          <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Interest Rate</label>
          <input type="text" value={interestStr} onChange={e => setInterestStr(e.target.value)} className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
        </div>
        <div>
          <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Tenure</label>
          <input type="text" value={tenureStr} onChange={e => setTenureStr(e.target.value)} className="bg-transparent border border-gray-200 rounded px-3 py-2 text-sm text-gray-600 w-full focus:outline-none focus:border-gray-400" />
        </div>
      </div>
      
      <div>
        <p className="text-xs text-gray-500 font-medium">Estimated EMI</p>
        <div className="text-4xl font-extrabold text-gray-900 mt-1">₹{emi.toLocaleString('en-IN', { maximumFractionDigits: 0 })} / month</div>
      </div>
      
      <div className="grid grid-cols-2 gap-8 mt-5">
        <div>
          <p className="text-xs text-gray-500 mb-1">Total Interest</p>
          <p className="font-bold text-gray-900">{formatCurrency(totalInterest)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Total Payment</p>
          <p className="font-bold text-gray-900">{formatCurrency(totalPayment)}</p>
        </div>
      </div>
    </div>
  );
};

export default AiEmiCalculator;
