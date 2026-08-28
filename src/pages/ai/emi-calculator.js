import { useState, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { formatPrice } from '@/utils/cn';
import { FiHome, FiPercent, FiCalendar, FiArrowRight, FiInfo } from 'react-icons/fi';

const inr = (n) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;

// Mirrors backend formula in utils/helpers.js (calculateEMI) for instant, identical results
function computeEMI(principal, annualRate, tenureMonths) {
  const r = annualRate / 12 / 100;
  const n = tenureMonths;
  if (!principal || !n) return { emi: 0, totalPayment: 0, totalInterest: 0, principal: principal || 0 };
  const emi = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPayment = emi * n;
  return { emi, totalPayment, totalInterest: totalPayment - principal, principal };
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

export default function EMICalculatorPage() {
  const [loanAmount, setLoanAmount] = useState(5000000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);

  const { emi, totalPayment, totalInterest, principal } = useMemo(
    () => computeEMI(loanAmount, interestRate, tenureYears * 12),
    [loanAmount, interestRate, tenureYears]
  );

  const principalPct = totalPayment ? (principal / totalPayment) * 100 : 0;
  const interestPct = 100 - principalPct;

  return (
    <>
      <Head><title>EMI Calculator · Reality Snap</title></Head>
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Home Loan EMI Calculator</h1>
          <p className="text-slate-500 dark:text-slate-400">Estimate your monthly instalment and total interest. Adjust the sliders to plan your home loan.</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Controls */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 md:p-8 space-y-8">
            <Slider icon={FiHome} label="Loan Amount" value={loanAmount} onChange={setLoanAmount} min={100000} max={100000000} step={100000} format={formatPrice} />
            <Slider icon={FiPercent} label="Interest Rate (p.a.)" value={interestRate} onChange={setInterestRate} min={5} max={18} step={0.05} format={(v) => `${v.toFixed(2)}%`} />
            <Slider icon={FiCalendar} label="Loan Tenure" value={tenureYears} onChange={setTenureYears} min={1} max={30} step={1} format={(v) => `${v} ${v === 1 ? 'year' : 'years'}`} />

            <div className="flex items-start gap-2 text-xs text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-700">
              <FiInfo size={14} className="mt-0.5 shrink-0" />
              <p>This is an indicative estimate. Actual EMI may vary based on lender terms, processing fees, and your credit profile.</p>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-2 bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-6 md:p-8 text-white flex flex-col">
            <p className="text-brand-50 text-sm">Monthly EMI</p>
            <p className="text-4xl font-bold mt-1 mb-6 tabular-nums">{inr(emi)}</p>

            {/* Donut */}
            <div className="flex items-center gap-5 mb-6">
              <div
                className="w-24 h-24 rounded-full shrink-0"
                style={{ background: `conic-gradient(#ffc350 0% ${interestPct}%, #ecfce6 ${interestPct}% 100%)` }}
              >
                <div className="w-full h-full rounded-full flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-brand-700 flex flex-col items-center justify-center text-center leading-tight">
                    <span className="text-sm font-bold">{Math.round(interestPct)}%</span>
                    <span className="text-[10px] text-brand-50">interest</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-sm bg-brand-50 inline-block" /> Principal</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-sm bg-gold-400 inline-block" /> Interest</div>
              </div>
            </div>

            <div className="space-y-3 text-sm border-t border-white/15 pt-5 mt-auto">
              <div className="flex justify-between"><span className="text-brand-50">Principal Amount</span><span className="font-semibold tabular-nums">{inr(principal)}</span></div>
              <div className="flex justify-between"><span className="text-brand-50">Total Interest</span><span className="font-semibold tabular-nums">{inr(totalInterest)}</span></div>
              <div className="flex justify-between text-base"><span className="text-brand-50">Total Payable</span><span className="font-bold tabular-nums">{inr(totalPayment)}</span></div>
            </div>
          </div>
        </div>

        {/* Cross-links */}
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          <Link href="/ai/affordability" className="flex items-center justify-between gap-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-md hover:border-brand-300 transition group">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">How much can you afford?</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Find your ideal budget based on income.</p>
            </div>
            <FiArrowRight className="text-brand-600 group-hover:translate-x-0.5 transition shrink-0" />
          </Link>
          <Link href="/properties?listingType=sale" className="flex items-center justify-between gap-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-md hover:border-brand-300 transition group">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Browse properties for sale</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Explore verified homes in your budget.</p>
            </div>
            <FiArrowRight className="text-brand-600 group-hover:translate-x-0.5 transition shrink-0" />
          </Link>
        </div>
      </div>
    </>
  );
}
