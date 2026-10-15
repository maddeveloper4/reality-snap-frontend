import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

export default function ForSaleDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState('For sale');

  return (
    <div className="relative w-[150px]">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg text-xs font-bold text-[#1D293D] dark:text-[#F5F7F6] flex items-center justify-between shadow-sm focus:outline-none focus:border-[#0E9B00]"
      >
        {selected}
        <ChevronDown className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-[220px] bg-white dark:bg-[#14223A] rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-white/5 p-4 z-50">
          <div className="space-y-3 mb-4">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input 
                  type="radio" 
                  name="sale_type" 
                  checked={selected === 'For sale'}
                  onChange={() => setSelected('For sale')}
                  className="peer sr-only"
                />
                <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-white/5 peer-checked:border-[#0E9B00] transition-colors"></div>
                <div className="absolute w-2 h-2 rounded-full bg-[#0E9B00] scale-0 peer-checked:scale-100 transition-transform"></div>
              </div>
              <span className={`text-sm font-bold ${selected === 'For sale' ? 'text-[#1D293D] dark:text-[#F5F7F6]' : 'text-[#626A78] dark:text-[#B4BFBA]'}`}>For sale</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input 
                  type="radio" 
                  name="sale_type" 
                  checked={selected === 'For rent'}
                  onChange={() => setSelected('For rent')}
                  className="peer sr-only"
                />
                <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-white/5 peer-checked:border-[#0E9B00] transition-colors"></div>
                <div className="absolute w-2 h-2 rounded-full bg-[#0E9B00] scale-0 peer-checked:scale-100 transition-transform"></div>
              </div>
              <span className={`text-sm font-bold ${selected === 'For rent' ? 'text-[#1D293D] dark:text-[#F5F7F6]' : 'text-[#626A78] dark:text-[#B4BFBA]'}`}>For rent</span>
            </label>
          </div>

          <button 
            onClick={() => setIsOpen(false)}
            className="w-full py-2 bg-[#0E9B00] text-white rounded-lg text-xs font-bold hover:bg-[#0F7715] transition-colors"
          >
            Apply
          </button>
        </div>
      )}
    </div>
  );
}
