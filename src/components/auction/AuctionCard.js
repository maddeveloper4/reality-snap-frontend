import React from 'react';
import Link from 'next/link';
import { FiMapPin } from 'react-icons/fi';
import { formatPrice } from '@/utils/cn';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function AuctionCard({ auction }) {
  // Safe defaults
  const id = auction?._id || auction?.id;
  const title = auction?.title || auction?.property?.title || 'Property Auction';
  const location = auction?.property?.address?.locality || auction?.property?.city || 'Location unavailable';
  const bank = auction?.bankDetails?.name || 'Bank/Institution';
  const reservePrice = auction?.reservePrice || 0;
  const emdAmount = auction?.emdAmount || 0;
  const auctionDate = auction?.startTime ? new Date(auction.startTime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'TBD';
  const status = auction?.status || 'upcoming';
  const image = auction?.property?.media?.[0]?.url || 
                auction?.property?.images?.[0]?.url || 
                auction?.images?.[0]?.url || 
                (typeof auction?.images?.[0] === 'string' ? auction.images[0] : null);

  // Helper to get bank logos
  const getBankLogo = (bankName) => {
    if (!bankName) return null;
    const name = bankName.toLowerCase();
    if (name.includes('state bank') || name === 'sbi') return 'https://logo.clearbit.com/sbi.co.in';
    if (name.includes('baroda')) return 'https://logo.clearbit.com/bankofbaroda.in';
    if (name.includes('canara')) return 'https://logo.clearbit.com/canarabank.com';
    if (name.includes('axis')) return 'https://logo.clearbit.com/axisbank.com';
    if (name.includes('icici')) return 'https://logo.clearbit.com/icicibank.com';
    return null;
  };
  const bankLogo = getBankLogo(bank);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-xl transition-shadow flex flex-col h-full">
      <div className="relative h-48 bg-slate-100 dark:bg-slate-800">
        <ImageWithFallback src={image} alt={title} className="w-full h-full object-cover" />
        
        {/* Status Badge */}
        <div className={`absolute top-3 left-3 px-2 py-1 text-xs font-bold rounded text-white ${status === 'live' ? 'bg-red-500' : status === 'upcoming' ? 'bg-blue-500' : 'bg-slate-500'}`}>
          {status === 'live' ? 'Live Auction' : status === 'upcoming' ? 'Upcoming' : status.charAt(0).toUpperCase() + status.slice(1)}
        </div>
        
        {/* Date Badge */}
        <div className="absolute top-3 right-3 bg-white dark:bg-slate-900/90 backdrop-blur text-slate-800 dark:text-slate-200 text-xs font-bold px-2 py-1 rounded shadow-sm">
          {auctionDate}
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-1 truncate">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1 truncate"><FiMapPin className="text-brand-500" /> {location}</p>
        
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-800">
            {bankLogo ? (
              <img src={bankLogo} alt={bank} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs font-bold text-brand-600">B</span>
            )}
          </div>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{bank}</span>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-4 mt-auto">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Reserve Price</p>
            <p className="font-bold text-slate-900 dark:text-white">{formatPrice(reservePrice)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">EMD Amount</p>
            <p className="font-bold text-slate-900 dark:text-white">{formatPrice(emdAmount)}</p>
          </div>
        </div>
        
        <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/50 pt-4">
          <Link href={`/auction/${id}`} className="text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors">
            {status === 'live' ? 'Bidding Open' : 'Register Now'}
          </Link>
          <Link href={`/auction/${id}`} className="text-xs font-bold bg-brand-50 text-brand-700 px-3 py-1.5 rounded-full hover:bg-brand-100 transition-colors">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
