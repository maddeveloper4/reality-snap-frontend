import React, { useState, useEffect } from 'react';

const CustomSlider = ({ label, value, min, max, step, onChange, formatDisplay, prefix, suffix }) => (
  <div className="mb-5">
    <div className="flex justify-between items-center mb-2">
      <label className="text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">{label}</label>
      <div className="flex items-center border border-slate-200 dark:border-white/10 rounded-md overflow-hidden bg-white dark:bg-[#101D33] px-2.5 py-1.5 w-[140px] focus-within:border-[#0E9B00] focus-within:ring-1 focus-within:ring-[#0E9B00] transition-all">
        {prefix && <span className="text-slate-500 dark:text-[#B4BFBA] font-bold mr-1 text-[13px]">{prefix}</span>}
        <input 
          type="number" 
          className="w-full bg-transparent text-[13px] font-extrabold text-right outline-none text-[#1D293D] dark:text-[#F5F7F6]" 
          value={value} 
          onChange={e => onChange(Number(e.target.value))} 
        />
        {suffix && <span className="text-slate-500 dark:text-[#B4BFBA] font-bold ml-1 text-[13px]">{suffix}</span>}
      </div>
    </div>
    
    <div className="relative h-5 flex items-center mb-1">
      <div className="absolute w-full h-[4px] bg-slate-100 dark:bg-slate-700 rounded-full inset-x-0"></div>
      <div 
        className="absolute h-[4px] bg-[#0E9B00] rounded-full inset-y-auto"
        style={{ width: `${Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))}%` }}
      ></div>
      <input 
        type="range" 
        min={min} max={max} step={step} 
        value={value} 
        onChange={e => onChange(Number(e.target.value))}
        className="absolute w-full h-full opacity-0 cursor-pointer z-10" 
      />
      <div 
        className="absolute w-[18px] h-[18px] bg-white dark:bg-[#14223A] border-[4px] border-[#0E9B00] rounded-full shadow-sm pointer-events-none transform -translate-x-1/2 z-0"
        style={{ left: `${Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))}%` }}
      ></div>
    </div>
    <div className="flex justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500">
      <span>{formatDisplay(min)}</span>
      <span>{formatDisplay(max)}</span>
    </div>
  </div>
);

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

  const formatNumberDisplay = (val) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(0)} Lakh`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
    return `₹${val}`;
  };

  return (
    <div className="bg-white dark:bg-[#14223A] rounded-2xl p-5 md:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100 dark:border-white/5 w-full">
      <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6] leading-tight mb-1 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#0E9B00]">
          <line x1="12" y1="1" x2="12" y2="23"></line>
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
        EMI & Affordability Calculator
      </h3>
      <p className="text-[13px] text-slate-500 font-medium mb-6">Estimate monthly loan payments for this property.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
        {/* Controls */}
        <div className="space-y-1">
          <CustomSlider
            label="Principal Loan Amount"
            value={loanAmount} min={100000} max={50000000} step={100000}
            onChange={setLoanAmount} formatDisplay={formatNumberDisplay} prefix="₹"
          />
          
          <CustomSlider
            label="Interest Rate (p.a.)"
            value={interestRate} min={5} max={15} step={0.1}
            onChange={setInterestRate} formatDisplay={(val) => `${val}%`} suffix="%"
          />
          
          <CustomSlider
            label="Tenure"
            value={tenureYears} min={5} max={30} step={1}
            onChange={setTenureYears} formatDisplay={(val) => `${val} Yrs`} suffix="yrs"
          />
          
          <CustomSlider
            label="Monthly Net Income"
            value={monthlyIncome} min={20000} max={1000000} step={10000}
            onChange={setMonthlyIncome} formatDisplay={formatNumberDisplay} prefix="₹"
          />
        </div>

        {/* Results */}
        <div className="flex flex-col justify-center">
          
          <div className="mb-6">
            <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] font-bold uppercase tracking-wide mb-1.5">Estimated EMI</p>
            <h4 className="text-[32px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6] tracking-tight leading-none">
              {formatCurrency(emi)} <span className="text-[16px] font-bold text-slate-400">/ month</span>
            </h4>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <span className="text-[11px] text-slate-500 dark:text-[#B4BFBA] font-bold block mb-1 uppercase tracking-wide">Total Interest</span>
              <span className="text-[16px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6] block">{formatCurrency((emi * tenureYears * 12) - loanAmount)}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 dark:text-[#B4BFBA] font-bold block mb-1 uppercase tracking-wide">Total Payment</span>
              <span className="text-[16px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6] block">{formatCurrency(emi * tenureYears * 12)}</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-xl p-4 shadow-[0_4px_15px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5">
            <div className="flex items-start gap-3">
              {isAffordable ? (
                <div className="w-10 h-10 rounded-full bg-[#ECFCE6] dark:bg-green-900/30 flex items-center justify-center shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0E9B00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                </div>
              )}
              <div>
                <h5 className={`font-extrabold text-[13px] ${isAffordable ? 'text-[#0E9B00]' : 'text-amber-600 dark:text-amber-500'}`}>
                  {isAffordable ? 'Highly Affordable (FOIR passed)' : 'Stretches your budget'}
                </h5>
                <p className="text-[12px] text-slate-500 dark:text-[#B4BFBA] mt-1 leading-relaxed font-medium">
                  Based on the 50% FOIR rule, your maximum healthy EMI is <strong className="text-slate-700 dark:text-[#F5F7F6]">{formatCurrency(foirLimit)}</strong>.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
