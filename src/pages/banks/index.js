import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';

export default function BanksPage() {
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopBanks = async () => {
      try {
        // Attempt to fetch from the new endpoint once the backend is ready
        const res = await fetch('/api/auctions/top-banks?limit=20');
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.data) {
            setBanks(data.data);
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to fetch top banks API", err);
      }

      // Fallback data if API is not ready or fails
      setBanks([
        { bankName: 'State Bank of India', propertyCount: 48, domain: 'onlinesbi.sbi' },
        { bankName: 'Bank of Baroda', propertyCount: 36, domain: 'bankofbaroda.in' },
        { bankName: 'Canara Bank', propertyCount: 28, domain: 'canarabank.com' },
        { bankName: 'Axis Bank', propertyCount: 24, domain: 'axisbank.com' },
        { bankName: 'ICICI Bank', propertyCount: 22, domain: 'icicibank.com' },
        { bankName: 'HDFC Bank', propertyCount: 18, domain: 'hdfcbank.com' },
        { bankName: 'Punjab National Bank', propertyCount: 15, domain: 'pnbindia.in' },
        { bankName: 'Kotak Mahindra Bank', propertyCount: 12, domain: 'kotak.com' }
      ]);
      setLoading(false);
    };

    fetchTopBanks();
  }, []);

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen pb-16">
      <Head>
        <title>Reality Snap - Top Banks & Institutions</title>
      </Head>

      <div className="w-full px-4 lg:pl-0 lg:pr-[80px] pt-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-[32px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">
              Top Banks & Institutions
            </h1>
            <p className="text-[14px] font-medium text-[#626A78] dark:text-slate-400 mt-2">
              Browse auction properties listed by top financial institutions across the country.
            </p>
          </div>
          <Link href="/auction" className="text-[14px] font-semibold text-[#0E9B00] hover:underline">
            Back to Auctions
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64 text-slate-500">
            Loading institutions...
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-[24px]">
            {banks.map((bank, index) => (
              <div 
                key={index}
                className="bg-white dark:bg-slate-900 rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer"
                onClick={() => window.location.href = `/auction/search?bank=${encodeURIComponent(bank.bankName)}`}
              >
                <img 
                  src={bank.logoUrl || `https://www.google.com/s2/favicons?sz=128&domain=${bank.domain || 'bank'}`} 
                  alt={bank.bankName} 
                  className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" 
                />
                <div className="text-center">
                  <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">
                    {bank.bankName}
                  </h3>
                  <p className="text-[12px] font-medium text-[#626A78] dark:text-slate-400 mt-1">
                    {bank.propertyCount} Properties
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
