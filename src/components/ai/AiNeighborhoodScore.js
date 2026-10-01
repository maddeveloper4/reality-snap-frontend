import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { aiAPI } from '@/services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

export const AiNeighborhoodScore = ({ propertyId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;
    const fetchData = async () => {
      try {
        const res = await aiAPI.getNeighborhoodScoreByProperty(propertyId);
        setData(res.data?.data || {});
      } catch (err) {
        console.error('Failed to fetch neighborhood score:', err);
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

  const displayData = data && Object.keys(data).length > 0 ? data : {};
  const overallScore = displayData.overallLifestyleScore 
    ? Math.round((displayData.overallLifestyleScore + displayData.safetyScore + displayData.transitConnectivity) / 3 * 10) 
    : 0;

  const chartData = [
    { name: 'Safety', score: displayData.safetyScore || 0 },
    { name: 'Lifestyle', score: displayData.overallLifestyleScore || 0 },
    { name: 'Transit', score: displayData.transitConnectivity || 0 },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-[#1D293D] p-3 rounded-lg shadow-lg border border-slate-100 dark:border-white/10">
          <p className="text-[12px] text-slate-500 font-bold mb-1 uppercase">{label}</p>
          <p className="text-[16px] font-extrabold text-[#0E9B00]">{payload[0].value} / 10</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <div className="mb-6">
        <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">AI Neighborhood Score</h3>
        <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] mt-1 font-medium">AI assessment of the locality around this property.</p>
      </div>
      
      <div className="flex gap-6 items-center mb-6">
        <div className="bg-[#0E9B00]/10 border border-[#0E9B00]/20 rounded-2xl p-5 flex flex-col items-center justify-center min-w-[120px]">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1">Score</span>
          <div className="flex items-baseline gap-1">
            <span className="text-[42px] font-extrabold text-[#0E9B00] leading-none">{overallScore}</span>
            <span className="text-[14px] font-bold text-[#0E9B00]/50">/100</span>
          </div>
        </div>

        <div className="flex-1 h-[120px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid horizontal={false} vertical={false} />
              <XAxis type="number" domain={[0, 10]} hide />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }} width={70} />
              <Tooltip cursor={{fill: 'transparent'}} content={<CustomTooltip />} />
              <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={16}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill="#0E9B00" fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="mt-auto pt-5 border-t border-slate-100 dark:border-white/10">
        <h4 className="text-[12px] font-bold text-slate-500 dark:text-[#F5F7F6] mb-2 uppercase tracking-wide">Summary</h4>
        <p className="text-[14px] text-[#1D293D] dark:text-gray-300 font-medium leading-relaxed">
          {displayData.keyHighlights?.[0] || 'No summary available.'}
        </p>
      </div>
    </div>
  );
};

export default AiNeighborhoodScore;
