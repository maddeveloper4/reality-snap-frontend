import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import api from '@/services/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

export const AiNegotiationInsights = ({ propertyId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;
    const fetchData = async () => {
      try {
        const res = await api.get(`/ai/negotiation-insights/${propertyId}`);
        setData(res.data?.data || {});
      } catch (err) {
        console.error('Failed to fetch negotiation insights:', err);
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
  const targetPrice = displayData.targetClosingPrice || 0;
  const savings = displayData.potentialSavings || 0;
  
  const chartData = [
    { name: 'Target Offer', value: targetPrice, color: '#0E9B00' }, // Base Brand Green
    { name: 'Potential Saving', value: savings, color: '#86EFAC' }  // Light Green for contrast
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-[#1D293D] p-3 rounded-lg shadow-lg border border-slate-100 dark:border-white/10">
          <p className="text-[12px] text-slate-500 font-bold mb-1 uppercase">{payload[0].name}</p>
          <p className="text-[16px] font-extrabold text-[#1D293D] dark:text-white">
            ₹{payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <div className="flex justify-between items-start mb-1">
        <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">AI Negotiation Insights</h3>
        <span className="bg-[#FFF4E5] text-[#D97706] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
          {displayData.sellerMotivationIndex ? `${displayData.sellerMotivationIndex} Leverage` : 'N/A'}
        </span>
      </div>
      <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] mb-6 font-medium">AI guidance for making a stronger property offer.</p>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/5">
          <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] mb-1 font-bold uppercase tracking-wide">Target Offer</p>
          <div className="text-[20px] font-extrabold text-[#1D293D] dark:text-white">
            {displayData.targetClosingPrice ? `₹${displayData.targetClosingPrice.toLocaleString()}` : '0'}
          </div>
        </div>
        <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/5">
          <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] mb-1 font-bold uppercase tracking-wide">Walk-away Price</p>
          <div className="text-[20px] font-extrabold text-[#1D293D] dark:text-white">
            {displayData.maximumWalkawayPrice ? `₹${displayData.maximumWalkawayPrice.toLocaleString()}` : '0'}
          </div>
        </div>
      </div>
      
      {targetPrice > 0 && (
        <div className="flex-1 flex justify-center items-center min-h-[140px] w-full my-2 relative">
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Savings</span>
            <span className="text-[14px] font-extrabold text-[#0E9B00]">
               {savings > 0 ? `${Math.round((savings / displayData.maximumWalkawayPrice) * 100)}%` : '0%'}
            </span>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={65}
                stroke="none"
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
      
      <div className="mt-auto pt-5 border-t border-slate-100 dark:border-white/10 space-y-4">
        <div>
          <h4 className="text-[12px] font-bold text-slate-500 dark:text-[#F5F7F6] mb-2 uppercase tracking-wide">Strategy</h4>
          <p className="text-[14px] text-[#1D293D] dark:text-gray-300 font-medium leading-relaxed">
            {displayData.negotiationTactics?.[0] || 'No specific strategy available.'}
          </p>
        </div>
        <div className="bg-[#0E9B00]/10 border border-[#0E9B00]/20 rounded-xl p-3 flex justify-between items-center">
          <span className="text-[12px] font-bold text-[#0E9B00] uppercase tracking-wide">Potential Saving</span>
          <span className="text-[18px] font-extrabold text-[#0E9B00]">
            {displayData.potentialSavings ? `₹${displayData.potentialSavings.toLocaleString()}` : '0'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AiNegotiationInsights;
