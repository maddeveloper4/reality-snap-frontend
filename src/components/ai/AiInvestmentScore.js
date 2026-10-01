import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Badge from './Badge';
import { aiAPI } from '@/services/api';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

export const AiInvestmentScore = ({ propertyId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;
    const fetchData = async () => {
      try {
        const res = await aiAPI.getInvestmentScore(propertyId);
        setData(res.data?.data);
      } catch (err) {
        console.error('Failed to fetch investment score:', err);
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
    { subject: 'Location', A: data.breakdown?.location || 0, fullMark: 100 },
    { subject: 'Growth', A: data.breakdown?.growth || 0, fullMark: 100 },
    { subject: 'Rental', A: data.breakdown?.rental || 0, fullMark: 100 },
    { subject: 'Demand', A: data.breakdown?.demand || 0, fullMark: 100 },
    { subject: 'Risk', A: data.breakdown?.risk || 0, fullMark: 100 },
  ];

  return (
    <div className="bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <div className="mb-4">
        <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">AI Investment Score</h3>
        <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] mt-1 font-medium">Overall investment potential based on property + market signals.</p>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-6 items-center">
        <div className="flex flex-col items-center justify-center bg-slate-50 dark:bg-white/5 rounded-2xl p-5 border border-slate-100 dark:border-white/5 min-w-[150px]">
          <Badge>AI INSIGHT</Badge>
          <div className="flex items-baseline gap-1 mt-3">
            <span className="text-[48px] leading-none font-extrabold text-[#0E9B00] dark:text-[#0E9B00] tracking-tighter">{data.score || 0}</span>
            <span className="text-[16px] font-bold text-slate-400 dark:text-[#B4BFBA]">/ 100</span>
          </div>
        </div>
        
        <div className="flex-1 h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Score" dataKey="A" stroke="#0E9B00" strokeWidth={2} fill="#0E9B00" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="mt-auto pt-5 border-t border-slate-100 dark:border-white/10">
        <h4 className="text-[12px] font-bold text-slate-500 dark:text-[#B4BFBA] mb-2 uppercase tracking-wide">Recommendation</h4>
        <p className="text-[14px] text-[#1D293D] dark:text-[#F5F7F6] font-medium leading-relaxed bg-[#0E9B00]/5 p-3 rounded-xl border border-[#0E9B00]/10">
          {data.recommendation || 'No recommendation available.'}
        </p>
      </div>
    </div>
  );
};

export default AiInvestmentScore;
