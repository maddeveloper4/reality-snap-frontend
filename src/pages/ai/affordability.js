import { useState, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { formatPrice } from '@/utils/cn';
import { FiDollarSign, FiCreditCard, FiTrendingUp, FiPercent, FiCalendar, FiArrowRight, FiInfo } from 'react-icons/fi';

const inr = (n) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;

// Mirrors backend formula in utils/helpers.js (calculateAffordability): 50% FOIR
function computeAffordability(monthlyIncome, existingEMI, savings, annualRate, tenureMonths) {
  const availableEMI = Math.max(0, monthlyIncome * 0.5 - existingEMI);
  const r = annualRate / 12 / 100;
  const n = tenureMonths;
  const maxLoan = availableEMI <= 0 || r === 0
    ? availableEMI * n
    : (availableEMI * (Math.pow(1 + r, n) - 1)) / (r * Math.pow(1 + r, n));
  return { availableEMI, maxLoan, maxPrice: maxLoan + savings };
}

function Slider({ icon: Icon, label, value, onChange, min, max, step, format }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
          <Icon size={16} className="text-brand-600" /> {label}
        </label>
        <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">{format(value)}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer accent-brand-600"
        style={{ background: `linear-gradient(to right, #1b7b10 ${pct}%, #e2e8f0 ${pct}%)` }}
      />
    </div>
  );
}

export default function AffordabilityPage() {
  const [income, setIncome] = useState(150000);
  const [existingEMI, setExistingEMI] = useState(10000);
  const [savings, setSavings] = useState(1500000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);

  const { availableEMI, maxLoan, maxPrice } = useMemo(
    () => computeAffordability(income, existingEMI, savings, interestRate, tenureYears * 12),
    [income, existingEMI, savings, interestRate, tenureYears]
  );

  return (
    <>
      <Head><title>Affordability Calculator · Reality Snap</title></Head>
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Home Affordability Calculator</h1>
          <p className="text-slate-500 dark:text-slate-400">See how much property you can comfortably afford based on your income, savings, and existing obligations.</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Controls */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 md:p-8 space-y-8">
            <Slider icon={FiDollarSign} label="Monthly Income" value={income} onChange={setIncome} min={20000} max={1000000} step={5000} format={inr} />
            <Slider icon={FiCreditCard} label="Existing EMIs / Obligations" value={existingEMI} onChange={setExistingEMI} min={0} max={300000} step={1000} format={inr} />
            <Slider icon={FiTrendingUp} label="Savings for Down Payment" value={savings} onChange={setSavings} min={0} max={20000000} step={50000} format={formatPrice} />
            <Slider icon={FiPercent} label="Interest Rate (p.a.)" value={interestRate} onChange={setInterestRate} min={5} max={18} step={0.05} format={(v) => `${v.toFixed(2)}%`} />
            <Slider icon={FiCalendar} label="Loan Tenure" value={tenureYears} onChange={setTenureYears} min={1} max={30} step={1} format={(v) => `${v} ${v === 1 ? 'year' : 'years'}`} />

            <div className="flex items-start gap-2 text-xs text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-700">
              <FiInfo size={14} className="mt-0.5 shrink-0" />
              <p>Based on a 50% fixed-obligation-to-income ratio (FOIR). Lenders may apply different criteria. This is an indicative estimate, not a loan offer.</p>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-2 bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-6 md:p-8 text-white flex flex-col">
            <p className="text-brand-50 text-sm">You can afford a home up to</p>
            <p className="text-4xl font-bold mt-1 mb-1 tabular-nums">{inr(maxPrice)}</p>
            <p className="text-brand-100 text-sm mb-6">{formatPrice(maxPrice)}</p>

            <div className="space-y-3 text-sm border-t border-white/15 pt-5 mt-auto">
              <div className="flex justify-between"><span className="text-brand-50">Eligible Loan</span><span className="font-semibold tabular-nums">{inr(maxLoan)}</span></div>
              <div className="flex justify-between"><span className="text-brand-50">Down Payment (savings)</span><span className="font-semibold tabular-nums">{inr(savings)}</span></div>
              <div className="flex justify-between text-base"><span className="text-brand-50">Comfortable EMI / month</span><span className="font-bold tabular-nums">{inr(availableEMI)}</span></div>
            </div>
          </div>
        </div>

        {/* Cross-links */}
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          <Link href="/ai/emi-calculator" className="flex items-center justify-between gap-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-md hover:border-brand-300 transition group">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Calculate your EMI</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Break down monthly payments and interest.</p>
            </div>
            <FiArrowRight className="text-brand-600 group-hover:translate-x-0.5 transition shrink-0" />
          </Link>
          <Link href="/properties?listingType=sale" className="flex items-center justify-between gap-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-md hover:border-brand-300 transition group">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Browse homes in your budget</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Explore verified listings you can afford.</p>
            </div>
            <FiArrowRight className="text-brand-600 group-hover:translate-x-0.5 transition shrink-0" />
          </Link>
        </div>
      </div>
    </>
  );
}
