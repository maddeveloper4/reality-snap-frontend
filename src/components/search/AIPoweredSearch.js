'use client';
import { FiSearch, FiZap } from 'react-icons/fi';

export default function AIPoweredSearch({ onClick }) {
  return (
    <button 
      onClick={onClick}
      className="group w-full max-w-sm bg-white dark:bg-[#14223A] rounded-xl shadow-sm hover:shadow-md border border-slate-100 dark:border-white/5 hover:border-[#0E9B00]/30 p-5 flex flex-col items-start text-left transition-all duration-300"
    >
      <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
        <FiZap className="text-[#0E9B00]" size={20} />
      </div>
      
      <h3 className="text-lg font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2 group-hover:text-[#0E9B00] transition-colors">
        AI-Powered Search
      </h3>
      
      <p className="text-sm text-slate-500 dark:text-[#B4BFBA] leading-relaxed">
        Smart recommendations based on your preferences and browsing patterns.
      </p>
    </button>
  );
}
