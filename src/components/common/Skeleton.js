import React from 'react';

/**
 * A highly reusable Skeleton loader component that pulsates to indicate loading.
 * Uses the existing theme colors for the skeleton background.
 * 
 * @param {Object} props
 * @param {string} props.className - Additional Tailwind classes for sizing and shape (e.g. 'h-4 w-32 rounded-md', 'w-10 h-10 rounded-full')
 */
export default function Skeleton({ className = '' }) {
  return (
    <div 
      className={`animate-pulse-subtle bg-slate-200 dark:bg-slate-700/50 ${className}`}
      aria-hidden="true"
    />
  );
}
