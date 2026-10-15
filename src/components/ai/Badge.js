import React from 'react';

export const Badge = ({ children }) => (
  <span className="text-[10px] font-bold uppercase tracking-wider bg-green-50 dark:bg-emerald-500/10 text-[#0E9B00] dark:text-emerald-400 border border-green-200/50 dark:border-emerald-500/20 px-2.5 py-1 rounded-full w-fit mb-3 inline-block">
    {children}
  </span>
);

export default Badge;
