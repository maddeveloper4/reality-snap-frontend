import { useState } from 'react';

export default function LiveAuctionBadge({ variant = 'outline' }) {
  if (variant === 'filled') {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FF3B30] text-white rounded-full shadow-sm">
        <div className="w-1.5 h-1.5 rounded-full bg-white dark:bg-[#14223A] animate-pulse"></div>
        <span className="text-[10px] font-black tracking-wider uppercase">LIVE AUCTION</span>
      </div>
    );
  }

  // Outline variant
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#14223A] border border-[#FF3B30] text-[#FF3B30] rounded-full shadow-sm">
      <div className="w-1.5 h-1.5 rounded-full bg-[#FF3B30] animate-pulse"></div>
      <span className="text-[10px] font-black tracking-wider uppercase">LIVE AUCTION</span>
    </div>
  );
}
