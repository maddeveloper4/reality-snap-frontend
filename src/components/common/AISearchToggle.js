import { useState } from 'react';
import { FiSearch } from 'react-icons/fi';

export default function AISearchToggle() {
  const [isActive, setIsActive] = useState(false);

  return (
    <button 
      onClick={() => setIsActive(!isActive)}
      className={`relative w-full max-w-[300px] rounded-2xl p-5 text-left transition-all duration-300 border-2 ${isActive ? 'border-[#0E9B00] bg-[#F3FCF2] shadow-sm' : 'border-slate-100 dark:border-slate-800/50 bg-white dark:bg-slate-900 hover:border-slate-200 dark:border-slate-800 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]'}`}
    >
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isActive ? 'bg-[#0E9B00] text-white' : 'bg-slate-100 dark:bg-slate-800 text-[#0E9B00]'}`}>
          <FiSearch size={14} />
        </div>
        <h4 className={`font-bold ${isActive ? 'text-[#0E9B00]' : 'text-[#1D293D]'}`}>
          AI-Powered Search
        </h4>
      </div>
      <p className="text-xs text-[#626A78] leading-relaxed">
        Smart recommendations based on your preferences and browsing patterns.
      </p>
      
      {/* Decorative dashed border effect when inactive to match mockup loosely */}
      {!isActive && (
         <div className="absolute inset-0 rounded-2xl border-2 border-dashed border-[#0E9B00]/20 pointer-events-none opacity-0 hover:opacity-100 transition-opacity"></div>
      )}
    </button>
  );
}
