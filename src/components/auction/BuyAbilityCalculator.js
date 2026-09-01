import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FiTrendingUp, FiDollarSign, FiSearch, FiHome } from 'react-icons/fi';

export default function BuyAbilityCalculator() {
  const router = useRouter();
  
  // Inputs
  const [monthlyIncome, setMonthlyIncome] = useState(150000);
  const [monthlyEmi, setMonthlyEmi] = useState(25000);
  const [savings, setSavings] = useState(1500000);
  const [creditScore, setCreditScore] = useState(750);
  
  // Outputs
  const [maxAffordablePrice, setMaxAffordablePrice] = useState(0);
  const [maxLoanAmount, setMaxLoanAmount] = useState(0);
  const [interestRate, setInterestRate] = useState(8.5);

  useEffect(() => {
    // 1. Calculate Estimated Interest Rate based on Credit Score
    let rate = 9.5; // default high rate
    if (creditScore >= 800) rate = 8.25;
    else if (creditScore >= 750) rate = 8.5;
    else if (creditScore >= 700) rate = 8.9;
    else if (creditScore >= 650) rate = 9.25;
    
    setInterestRate(rate);

    // 2. Net Disposable Income
    const netIncome = Math.max(0, monthlyIncome - monthlyEmi);
    
    // 3. FOIR (Fixed Obligation to Income Ratio)
    const allowedNewEmi = netIncome * 0.50;

    // 4. Calculate Max Loan Amount (Present Value formula)
    const tenureYears = 20;
    const n = tenureYears * 12; // total months
    const r = rate / 12 / 100; // monthly interest rate
    
    let loanAmount = 0;
    if (allowedNewEmi > 0 && r > 0 && n > 0) {
      loanAmount = allowedNewEmi * (Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n));
    }
    
    setMaxLoanAmount(Math.round(loanAmount));
    
    // 5. Total Property Price
    setMaxAffordablePrice(Math.round(loanAmount + savings));
    
  }, [monthlyIncome, monthlyEmi, savings, creditScore]);

  const handleSearch = () => {
    router.push(`/search?maxPrice=${maxAffordablePrice}`);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 md:p-10 shadow-xl border border-slate-100 dark:border-slate-800">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h2 className="text-3xl font-extrabold text-[#1D293D] dark:text-white mb-4">Discover Your Buy Ability</h2>
        <p className="text-[#626A78] dark:text-slate-400">Calculate exactly how much house you can afford based on your income, debts, and savings.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        <div className="w-full lg:w-7/12 space-y-8">
          {/* Income Slider */}
          <div>
            <div className="flex justify-between items-end mb-2">
              <div>
                <label className="text-sm font-bold text-[#1D293D] dark:text-slate-200">Monthly Net Income</label>
                <p className="text-xs text-[#626A78] dark:text-slate-500">Take-home pay after taxes</p>
              </div>
              <span className="text-lg font-bold text-[#0E9B00]">{formatCurrency(monthlyIncome)}</span>
            </div>
            <input type="range" min="20000" max="1000000" step="5000" value={monthlyIncome} onChange={(e) => setMonthlyIncome(Number(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#0E9B00]" />
          </div>

          {/* Current EMI Slider */}
          <div>
            <div className="flex justify-between items-end mb-2">
              <div>
                <label className="text-sm font-bold text-[#1D293D] dark:text-slate-200">Monthly EMI Obligations</label>
                <p className="text-xs text-[#626A78] dark:text-slate-500">Current loans, car payments</p>
              </div>
              <span className="text-lg font-bold text-[#E53E3E]">{formatCurrency(monthlyEmi)}</span>
            </div>
            <input type="range" min="0" max={monthlyIncome} step="1000" value={monthlyEmi} onChange={(e) => setMonthlyEmi(Number(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#E53E3E]" />
          </div>

          {/* Savings Slider */}
          <div>
            <div className="flex justify-between items-end mb-2">
              <div>
                <label className="text-sm font-bold text-[#1D293D] dark:text-slate-200">Available Savings</label>
                <p className="text-xs text-[#626A78] dark:text-slate-500">For downpayment</p>
              </div>
              <span className="text-lg font-bold text-[#0E9B00]">{formatCurrency(savings)}</span>
            </div>
            <input type="range" min="100000" max="20000000" step="100000" value={savings} onChange={(e) => setSavings(Number(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#0E9B00]" />
          </div>

          {/* Credit Score */}
          <div>
            <div className="flex justify-between items-end mb-2">
              <div>
                <label className="text-sm font-bold text-[#1D293D] dark:text-slate-200">Credit Score (CIBIL)</label>
              </div>
              <span className="text-lg font-bold text-[#344186] dark:text-[#8ea2ff]">{creditScore}</span>
            </div>
            <input type="range" min="300" max="900" step="10" value={creditScore} onChange={(e) => setCreditScore(Number(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#344186]" />
          </div>
        </div>

        {/* Results Panel */}
        <div className="w-full lg:w-5/12">
          <div className="bg-[#F8F9FA] dark:bg-slate-800 rounded-3xl p-8 h-full flex flex-col justify-center border border-slate-200 dark:border-slate-700">
            <div className="mb-8">
              <p className="text-sm font-bold text-[#626A78] dark:text-slate-400 mb-2 uppercase tracking-wide">Max Property Budget</p>
              <h3 className="text-4xl font-extrabold text-[#1D293D] dark:text-white break-words">
                {formatCurrency(maxAffordablePrice)}
              </h3>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center py-3 border-b border-slate-200 dark:border-slate-700">
                <span className="flex items-center gap-2 text-sm text-[#626A78] dark:text-slate-300 font-semibold"><FiHome className="text-brand-500"/> Eligible Loan</span>
                <span className="font-bold text-[#1D293D] dark:text-white">{formatCurrency(maxLoanAmount)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-200 dark:border-slate-700">
                <span className="flex items-center gap-2 text-sm text-[#626A78] dark:text-slate-300 font-semibold"><FiDollarSign className="text-brand-500"/> Downpayment</span>
                <span className="font-bold text-[#1D293D] dark:text-white">{formatCurrency(savings)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-transparent">
                <span className="flex items-center gap-2 text-sm text-[#626A78] dark:text-slate-300 font-semibold"><FiTrendingUp className="text-brand-500"/> Est. Interest</span>
                <span className="font-bold text-[#1D293D] dark:text-white">{interestRate.toFixed(2)}% p.a</span>
              </div>
            </div>

            <button onClick={handleSearch} className="w-full bg-[#0E9B00] text-white font-bold rounded-xl py-4 shadow-[0_4px_14px_rgba(14,155,0,0.3)] hover:bg-[#0c8a00] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 text-lg">
              <FiSearch /> Find Affordable Homes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
