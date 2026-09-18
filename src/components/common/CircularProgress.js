import React, { useEffect, useState } from 'react';

export default function CircularProgress({ 
  percentage = 0, 
  size = 80, 
  strokeWidth = 6, 
  label = "Completion",
  showLabel = true
}) {
  const [offset, setOffset] = useState(null);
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
  let colorClass = '#ef4444'; // text-red-500
  if (percentage >= 80) colorClass = '#0E9B00';
  else if (percentage > 20) colorClass = '#eab308'; // text-yellow-500

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background Track */}
        <svg 
          className="w-full h-full transform -rotate-90"
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
        >
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
          />
          {/* Progress Ring */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke={colorClass}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset !== null ? offset : circumference}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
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
        <span className="mt-2 text-xs font-medium text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">
          {label}
        </span>
      )}
    </div>
  );
}
