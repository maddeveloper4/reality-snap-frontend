import React, { useEffect, useState } from 'react';

export default function CircularProgress({ 
  percentage = 0, 
  size = 80, 
  strokeWidth = 6, 
  label = "Completion",
  showLabel = true
}) {
  const [offset, setOffset] = useState(0);
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    // Calculate the stroke-dashoffset based on percentage
    const progressOffset = ((100 - percentage) / 100) * circumference;
    // Slight delay for animation effect on mount
    const timeout = setTimeout(() => {
      setOffset(progressOffset);
    }, 100);
    return () => clearTimeout(timeout);
  }, [percentage, circumference]);

  // Determine color based on threshold matching the requested logic
  let colorClass = 'text-red-500'; // <= 20%
  if (percentage >= 80) colorClass = 'text-[#0E9B00]';
  else if (percentage > 20) colorClass = 'text-yellow-500'; // 21-79%

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background Track */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200 dark:text-white/10"
          />
          {/* Progress Ring */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset || circumference}
            strokeLinecap="round"
            className={`transition-all duration-1000 ease-out ${colorClass}`}
          />
        </svg>
        
        {/* Percentage Text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-slate-800 dark:text-white">
            {percentage}%
          </span>
        </div>
      </div>
      
      {showLabel && (
        <span className="mt-2 text-xs font-medium text-slate-500 dark:text-[#B8CDF4] uppercase tracking-wider">
          {label}
        </span>
      )}
    </div>
  );
}
