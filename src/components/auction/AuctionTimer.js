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
    <div>
      <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mb-2 uppercase tracking-wider">{status === 'upcoming' ? 'Time until auction' : 'Time remaining'}</p>
      <div className="flex justify-between items-center bg-brand-50 rounded-xl p-3 border border-brand-100">
        <div className="text-center flex-1">
          <p className="text-xl font-bold text-brand-600">{String(timeLeft.days).padStart(2, '0')}</p>
          <p className="text-[10px] uppercase font-bold text-brand-600/70 mt-1">Days</p>
        </div>
        <div className="w-px h-8 bg-brand-200"></div>
        <div className="text-center flex-1">
          <p className="text-xl font-bold text-brand-600">{String(timeLeft.hours).padStart(2, '0')}</p>
          <p className="text-[10px] uppercase font-bold text-brand-600/70 mt-1">Hours</p>
        </div>
        <div className="w-px h-8 bg-brand-200"></div>
        <div className="text-center flex-1">
          <p className="text-xl font-bold text-brand-600">{String(timeLeft.mins).padStart(2, '0')}</p>
          <p className="text-[10px] uppercase font-bold text-brand-600/70 mt-1">Mins</p>
        </div>
        <div className="w-px h-8 bg-brand-200"></div>
        <div className="text-center flex-1">
          <p className="text-xl font-bold text-slate-400">{String(timeLeft.secs).padStart(2, '0')}</p>
          <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Secs</p>
        </div>
      </div>
    </div>
  );
}
