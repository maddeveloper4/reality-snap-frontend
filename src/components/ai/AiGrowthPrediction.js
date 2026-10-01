import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Badge from './Badge';
import { aiAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export const AiGrowthPrediction = ({ propertyId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;
    const fetchData = async () => {
      try {
        const res = await aiAPI.getGrowthPrediction(propertyId);
        setData(res.data?.data);
      } catch (err) {
        console.error('Failed to fetch growth prediction:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [propertyId]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-[#14223A] border border-gray-100 dark:border-white/5 rounded-2xl p-6 flex flex-col w-full h-full min-h-[300px] items-center justify-center shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <Loader2 className="animate-spin text-[#0E9B00]" size={32} />
      </div>
    );
  }

  if (!data) return null;

  const chartData = [
    { name: 'Now', value: data.currentValue || 0 },
    { name: '1Y', value: data.oneYearValue || 0 },
    { name: '3Y', value: data.threeYearValue || 0 },
    { name: '5Y', value: data.fiveYearValue || 0 },
  ];

  const formatYAxis = (val) => {
    if (val >= 10000000) return `${(val / 10000000).toFixed(1)}Cr`;
    if (val >= 100000) return `${(val / 100000).toFixed(0)}L`;
    return val;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-[#1D293D] p-3 rounded-lg shadow-lg border border-slate-100 dark:border-white/10">
          <p className="text-[12px] text-slate-500 font-bold mb-1 uppercase">{label}</p>
          <p className="text-[16px] font-extrabold text-[#0E9B00]">{formatPrice(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <div className="flex justify-between items-start mb-1">
        <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">AI Growth Prediction</h3>
        <Badge>{data.confidence || 'N/A'}</Badge>
      </div>
      <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] mb-6 font-medium">Estimated property appreciation over the next 1-5 years.</p>
      
      <div className="flex justify-between items-end mb-6">
        <div>
          <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] font-bold uppercase tracking-wide mb-1">Projected Value (5Y)</p>
          <div className="text-[32px] font-extrabold text-[#1D293D] dark:text-white leading-none">
            {data.fiveYearValue ? formatPrice(data.fiveYearValue) : '0'}
          </div>
        </div>
        <div className="bg-[#0E9B00]/10 px-3 py-1.5 rounded-full">
          <span className="text-[13px] font-bold text-[#0E9B00]">
            +{data.fiveYearGrowthPercentage || 0}% <span className="text-[11px] uppercase tracking-wide opacity-80">in 5Y</span>
          </span>
        </div>
      </div>
      
      <div className="h-[200px] w-full mt-auto">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0E9B00" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#0E9B00" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }} dy={10} />
            <YAxis tickFormatter={formatYAxis} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }} />
            <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 4" />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#0E9B00', strokeWidth: 1, strokeDasharray: '4 4' }} />
            <Area type="monotone" dataKey="value" stroke="#0E9B00" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AiGrowthPrediction;
