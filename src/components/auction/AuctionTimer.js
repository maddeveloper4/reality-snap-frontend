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
    return <div className="text-center font-bold text-slate-500 dark:text-slate-400 py-4">Auction Ended</div>;
  }

  return (
    <div className="flex justify-between items-center w-full px-2">
      <div className="flex flex-col items-center">
        <p className="text-[20px] font-bold text-[#FF3B30] leading-none">{String(timeLeft.days).padStart(2, '0')}</p>
        <p className="text-[14px] font-semibold text-[#FF3B30] mt-1 capitalize">Days</p>
      </div>
      <div className="flex flex-col items-center">
        <p className="text-[20px] font-bold text-[#FF3B30] leading-none">{String(timeLeft.hours).padStart(2, '0')}</p>
        <p className="text-[14px] font-semibold text-[#FF3B30] mt-1 capitalize">Hours</p>
      </div>
      <div className="flex flex-col items-center">
        <p className="text-[20px] font-bold text-[#FF3B30] leading-none">{String(timeLeft.mins).padStart(2, '0')}</p>
        <p className="text-[14px] font-semibold text-[#FF3B30] mt-1 capitalize">Min</p>
      </div>
      <div className="flex flex-col items-center">
        <p className="text-[20px] font-bold text-[#FF3B30] leading-none">{String(timeLeft.secs).padStart(2, '0')}</p>
        <p className="text-[14px] font-semibold text-[#FF3B30] mt-1 capitalize">Sec</p>
      </div>
    </div>
  );
}
