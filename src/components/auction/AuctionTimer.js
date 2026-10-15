import React, { useState, useEffect } from 'react';

export default function AuctionTimer({ startTime, endTime, status }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    let targetDate;
    if (status === 'upcoming') {
      targetDate = new Date(startTime).getTime();
    } else if (status === 'active' || status === 'live') {
      targetDate = new Date(endTime).getTime();
    } else {
      return; // Sold or completed, no timer needed
    }

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        clearInterval(timer);
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        mins: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        secs: Math.floor((distance % (1000 * 60)) / 1000)
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime, endTime, status]);

  if (status === 'sold' || status === 'completed') {
    return <div className="text-center font-bold text-slate-500 dark:text-[#B4BFBA] py-4">Auction Ended</div>;
  }

  return (
    <div className="flex justify-between items-center w-full gap-3">
      <div className="flex-1 flex flex-col items-center justify-center py-[12px] rounded-[12px] border border-[#E2E8F0] dark:border-white/10 shadow-[0px_2px_8px_rgba(0,0,0,0.04)] bg-white dark:bg-[#101D33]">
        <span className="text-[22px] font-bold text-[#FF3B30] leading-none mb-1">{String(timeLeft.days).padStart(2, '0')}</span>
        <span className="text-[14px] font-semibold text-[#1D293D] dark:text-[#F5F7F6]">Days</span>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center py-[12px] rounded-[12px] border border-[#E2E8F0] dark:border-white/10 shadow-[0px_2px_8px_rgba(0,0,0,0.04)] bg-white dark:bg-[#101D33]">
        <span className="text-[22px] font-bold text-[#FF3B30] leading-none mb-1">{String(timeLeft.hours).padStart(2, '0')}</span>
        <span className="text-[14px] font-semibold text-[#1D293D] dark:text-[#F5F7F6]">Hours</span>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center py-[12px] rounded-[12px] border border-[#E2E8F0] dark:border-white/10 shadow-[0px_2px_8px_rgba(0,0,0,0.04)] bg-white dark:bg-[#101D33]">
        <span className="text-[22px] font-bold text-[#FF3B30] leading-none mb-1">{String(timeLeft.mins).padStart(2, '0')}</span>
        <span className="text-[14px] font-semibold text-[#1D293D] dark:text-[#F5F7F6]">Min</span>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center py-[12px] rounded-[12px] border border-[#E2E8F0] dark:border-white/10 shadow-[0px_2px_8px_rgba(0,0,0,0.04)] bg-white dark:bg-[#101D33]">
        <span className="text-[22px] font-bold text-[#FF3B30] leading-none mb-1">{String(timeLeft.secs).padStart(2, '0')}</span>
        <span className="text-[14px] font-semibold text-[#1D293D] dark:text-[#F5F7F6]">Sec</span>
      </div>
    </div>
  );
}
