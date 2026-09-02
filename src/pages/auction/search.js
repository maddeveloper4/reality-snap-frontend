import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { FiSearch, FiChevronLeft } from 'react-icons/fi';

export default function AuctionSearchPage() {
  const router = useRouter();

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen pt-8 pb-20">
      <Head>
        <title>Search Auctions | Reality Snap</title>
      </Head>
      
      <div className="max-w-7xl mx-auto px-4">
        <button onClick={() => router.back()} className="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-2 font-medium transition-colors">
          <FiChevronLeft /> Back
        </button>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-10 text-center shadow-sm border border-slate-200 dark:border-slate-700 max-w-2xl mx-auto mt-20">
          <div className="w-20 h-20 bg-brand-50 dark:bg-brand-900/20 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiSearch size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Auction Search</h1>
          <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
            The dedicated auction search and filtering interface is currently under development. Please check back later or browse all available properties.
          </p>
          <button onClick={() => router.push('/auction')} className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-8 rounded-xl transition-colors">
            Browse All Auctions
          </button>
        </div>
      </div>
    </div>
  );
}
