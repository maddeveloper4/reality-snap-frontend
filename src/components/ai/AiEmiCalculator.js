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

export const AiEmiCalculator = () => {
  const [principal, setPrincipal] = useState(30000000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenure, setTenure] = useState(20);

  const [emi, setEmi] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);

  useEffect(() => {
    const p = principal;
    const r = interestRate / 12 / 100 || 0;
    const n = tenure * 12 || 0;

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
  }, [principal, interestRate, tenure]);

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
        <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6] leading-tight">AI EMI Calculator</h3>
        <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] font-medium mt-1">Estimate monthly loan payments for this property.</p>
      </div>
      
      <div className="mb-6">
        <CustomSlider 
          label="Principal Amount" 
          value={principal} min={100000} max={100000000} step={100000} 
          onChange={setPrincipal} formatDisplay={formatNumber} prefix="₹" 
        />
        
        <CustomSlider 
          label="Interest Rate (p.a.)" 
          value={interestRate} min={5} max={15} step={0.05} 
          onChange={setInterestRate} formatDisplay={(val) => `${val}%`} suffix="%" 
        />
        
        <CustomSlider 
          label="Tenure" 
          value={tenure} min={1} max={30} step={1} 
          onChange={setTenure} formatDisplay={(val) => `${val} Years`} suffix="yrs" 
        />
      </div>
      
      <div className="bg-[#0E9B00]/5 dark:bg-[#0E9B00]/10 rounded-xl p-5 mb-5 border border-[#0E9B00]/10 flex flex-col items-center justify-center text-center">
        <p className="text-[11px] font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wide mb-1.5">Estimated EMI</p>
        <div className="text-[28px] font-extrabold text-[#0E9B00] leading-none">
          ₹{emi.toLocaleString('en-IN', { maximumFractionDigits: 0 })} <span className="text-[14px] text-slate-500 dark:text-[#B4BFBA] font-bold">/ month</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-white/5 pt-5">
        <div>
          <p className="text-[11px] font-bold text-slate-500 dark:text-[#B4BFBA] mb-1 uppercase tracking-wide">Total Interest</p>
          <p className="font-extrabold text-[16px] text-[#1D293D] dark:text-[#F5F7F6]">{formatCurrency(totalInterest)}</p>
        </div>
        <div>
          <p className="text-[11px] font-bold text-slate-500 dark:text-[#B4BFBA] mb-1 uppercase tracking-wide">Total Payment</p>
          <p className="font-extrabold text-[16px] text-[#1D293D] dark:text-[#F5F7F6]">{formatCurrency(totalPayment)}</p>
        </div>
      </div>
    </div>
  );
};

export default AiEmiCalculator;
