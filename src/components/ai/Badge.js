import React from 'react';

export const Badge = ({ children }) => (
  <span className="text-[10px] font-bold uppercase tracking-wider bg-green-50 text-green-700 px-2 py-1 rounded w-fit mb-3 inline-block">
    {children}
  </span>
);

export default Badge;
