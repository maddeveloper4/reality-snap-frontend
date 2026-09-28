import React from 'react';

export const Badge = ({ children }) => (
  <span className="text-[10px] font-bold uppercase tracking-wider bg-green-50 text-[#0E9B00] px-2.5 py-1 rounded-full w-fit mb-3 inline-block">
    {children}
  </span>
);

export default Badge;
