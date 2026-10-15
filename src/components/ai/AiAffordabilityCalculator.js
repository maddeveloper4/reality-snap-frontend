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
      {/* Track Background */}
      <div className="absolute w-full h-[4px] bg-slate-100 dark:bg-slate-700 rounded-full inset-x-0"></div>
      {/* Active Track */}
      <div 
        className="absolute h-[4px] bg-[#0E9B00] rounded-full inset-y-auto"
        style={{ width: `${Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))}%` }}
      ></div>
      {/* Invisible actual range input */}
      <input 
        type="range" 
        min={min} max={max} step={step} 
        value={value} 
        onChange={e => onChange(Number(e.target.value))}
        className="absolute w-full h-full opacity-0 cursor-pointer z-10" 
      />
      {/* Custom Thumb */}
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

export const AiAffordabilityCalculator = () => {
  const [income, setIncome] = useState(150000);
  const [existingEmi, setExistingEmi] = useState(10000);
  const [downPayment, setDownPayment] = useState(2200000);
  const [interestRate, setInterestRate] = useState(7.15);
  const [tenure, setTenure] = useState(20);

  const [maxLoan, setMaxLoan] = useState(0);
  const [maxBudget, setMaxBudget] = useState(0);
  const [recommendedEmi, setRecommendedEmi] = useState(0);
  const [isAffordable, setIsAffordable] = useState(true);

  useEffect(() => {
    const r = interestRate / 12 / 100 || 0;
    const n = tenure * 12 || 0;

    // Use 60% of income as max allowed for total EMI
    const maxAllowedEmi = (income * 0.6) - existingEmi;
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
  }, [income, existingEmi, downPayment, interestRate, tenure]);

  const formatCurrency = (val) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
    return `₹${val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  };

  const formatNumber = (val) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(0)} Lakh`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
    return `₹${val}`;
  };

  return (
    <div className="bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <div className="mb-6">
        <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6] leading-tight">Home Loan Affordability Calculator</h3>
        <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] font-medium mt-1">Planning your finances early makes buying a property easier.</p>
      </div>
      
      <div className="mb-6">
        <CustomSlider 
          label="Down Payment" 
          value={downPayment} min={10000} max={10000000} step={10000} 
          onChange={setDownPayment} formatDisplay={formatNumber} prefix="₹" 
        />
        
        <CustomSlider 
          label="Gross Income (Monthly)" 
          value={income} min={10000} max={5000000} step={5000} 
          onChange={setIncome} formatDisplay={formatNumber} prefix="₹" 
        />
        
        <CustomSlider 
          label="Loan tenure (in years)" 
          value={tenure} min={1} max={30} step={1} 
          onChange={setTenure} formatDisplay={(val) => `${val} Years`} suffix="yrs" 
        />
        
        <CustomSlider 
          label="Interest Rate % (p.a.)" 
          value={interestRate} min={5} max={15} step={0.05} 
          onChange={setInterestRate} formatDisplay={(val) => `${val}%`} suffix="p.a" 
        />
        
        <CustomSlider 
          label="Existing Monthly EMIs" 
          value={existingEmi} min={0} max={500000} step={1000} 
          onChange={setExistingEmi} formatDisplay={formatNumber} prefix="₹" 
        />
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#0E9B00]/5 dark:bg-[#0E9B00]/10 rounded-xl p-5 mb-5 border border-[#0E9B00]/10">
        <div>
          <p className="text-[11px] font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wide mb-1">Maximum Eligible Loan</p>
          <p className="font-extrabold text-[24px] text-[#0E9B00]">{formatCurrency(maxLoan)}</p>
        </div>
        <div>
          <p className="text-[11px] font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wide mb-1">Maximum Property Budget</p>
          <p className="font-extrabold text-[24px] text-[#1D293D] dark:text-[#F5F7F6]">{formatCurrency(maxBudget)}</p>
        </div>
      </div>
      
      <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-5">
        <div className="flex flex-col">
          <span className="text-[12px] font-bold text-slate-500 dark:text-[#B4BFBA]">Recommended EMI</span>
          <span className="text-[16px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">{formatCurrency(recommendedEmi)}</span>
        </div>
        {isAffordable ? (
          <span className="text-[11px] font-extrabold tracking-widest uppercase bg-[#0E9B00] text-white px-3 py-1.5 rounded-full">Affordable: Yes</span>
        ) : (
          <span className="text-[11px] font-extrabold tracking-widest uppercase bg-red-600 text-white px-3 py-1.5 rounded-full">Affordable: No</span>
        )}
      </div>
    </div>
  );
};

export default AiAffordabilityCalculator;

