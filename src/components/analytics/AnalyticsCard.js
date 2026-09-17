import React from 'react';

/**
 * AnalyticsCard component displays a single metric on the analytics dashboard.
 * Props:
 *  - title: string – label for the metric
 *  - value: string | number – metric value (fallback handled by the caller)
 */
export default function AnalyticsCard({ title, value }) {
  return (
    <div className="bg-white dark:bg-ink-800 rounded-xl shadow-sm p-5 border border-ink-100 dark:border-white/10 hover:shadow-md transition-shadow">
      <h2 className="text-sm font-medium text-ink-600 dark:text-[#B8CDF4] mb-1">{title}</h2>
      <p className="text-2xl font-bold text-ink-900 dark:text-white">{value}</p>
    </div>
  );
}
