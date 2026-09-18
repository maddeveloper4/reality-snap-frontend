import React, { useState, useEffect } from 'react';

export default function EmiCalculator({ defaultPropertyPrice = 10000000 }) {
  const [loanAmount, setLoanAmount] = useState(defaultPropertyPrice * 0.8); // 80% default
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);
  const [monthlyIncome, setMonthlyIncome] = useState(150000);
  const [emi, setEmi] = useState(0);

  useEffect(() => {
    // P x R x (1+R)^N / [(1+R)^N-1]
    const p = loanAmount;
    const r = interestRate / 12 / 100;
    const n = tenureYears * 12;
    
    if (p > 0 && r > 0 && n > 0) {
      const emiValue = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      setEmi(emiValue);
    } else {
      setEmi(0);
    }
  }, [loanAmount, interestRate, tenureYears]);

  const foirLimit = monthlyIncome * 0.5;
  const isAffordable = emi <= foirLimit;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="bg-white dark:bg-[#14223A] rounded-[32px] p-6 shadow-xl border border-slate-100 dark:border-white/5">
      <h3 className="text-xl font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-6 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#0E9B00]">
          <line x1="12" y1="1" x2="12" y2="23"></line>
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
        EMI & Affordability Calculator
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Controls */}
        <div className="space-y-6">
          {/* Loan Amount */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">Loan Amount</label>
              <span className="text-sm font-bold text-[#0E9B00]">{formatCurrency(loanAmount)}</span>
            </div>
            <input
              type="range"
              min="100000"
              max="50000000"
              step="100000"
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0E9B00]"
            />
          </div>

          {/* Interest Rate */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">Interest Rate (% p.a)</label>
              <span className="text-sm font-bold text-[#0E9B00]">{interestRate}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="15"
              step="0.1"
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0E9B00]"
            />
          </div>

          {/* Tenure */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">Tenure (Years)</label>
              <span className="text-sm font-bold text-[#0E9B00]">{tenureYears} Yrs</span>
            </div>
            <input
              type="range"
              min="5"
              max="30"
              step="1"
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0E9B00]"
            />
          </div>

          {/* Monthly Income */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">Monthly Net Income</label>
              <span className="text-sm font-bold text-[#0E9B00]">{formatCurrency(monthlyIncome)}</span>
            </div>
            <input
              type="range"
              min="20000"
              max="1000000"
              step="10000"
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0E9B00]"
            />
          </div>
        </div>

        {/* Results */}
        <div className="bg-[#F4F6F9] dark:bg-[#14223A]/50 p-6 rounded-2xl flex flex-col justify-center border border-slate-200 dark:border-white/5">
          
          <div className="text-center mb-8">
            <p className="text-sm text-slate-500 dark:text-[#B4BFBA] font-medium mb-1">Your Monthly EMI</p>
            <h4 className="text-4xl font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">{formatCurrency(emi)}</h4>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600 dark:text-[#B4BFBA]">Total Interest</span>
              <span className="font-semibold">{formatCurrency((emi * tenureYears * 12) - loanAmount)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600 dark:text-[#B4BFBA]">Total Amount Payable</span>
              <span className="font-semibold">{formatCurrency(emi * tenureYears * 12)}</span>
            </div>
            
            <div className="border-t border-slate-200 dark:border-white/5 my-4"></div>

            <div className="bg-white dark:bg-[#14223A] rounded-xl p-4 shadow-sm border border-slate-100 dark:border-white/5">
              <div className="flex items-start gap-3">
                {isAffordable ? (
                  <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E9B00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                  </div>
                )}
                <div>
                  <h5 className={`font-semibold text-sm ${isAffordable ? 'text-[#0E9B00]' : 'text-amber-600 dark:text-amber-500'}`}>
                    {isAffordable ? 'Highly Affordable (FOIR passed)' : 'Stretches your budget'}
                  </h5>
                  <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mt-1 leading-relaxed">
                    Based on the 50% FOIR (Fixed Obligation to Income Ratio) rule, your maximum healthy EMI is <strong className="text-slate-700 dark:text-[#B4BFBA]">{formatCurrency(foirLimit)}</strong>.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
