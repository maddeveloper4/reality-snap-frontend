import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { FiSearch, FiChevronLeft } from 'react-icons/fi';
import { auctionAPI } from '@/services/api';
import AuctionCard from '@/components/auction/AuctionCard';

export default function AuctionSearchPage() {
  const router = useRouter();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!router.isReady) return;
    const fetchAuctions = async () => {
      setLoading(true);
      try {
        const params = { ...router.query };
        const res = await auctionAPI.getAll(params);
        let data = Array.isArray(res.data?.data) ? res.data.data : [];
        if (params.status === 'upcoming') {
          // Temporarily filter out completed in frontend if backend returns them
          data = data.filter(a => a.status !== 'completed');
        }
        setAuctions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAuctions();
  }, [router.isReady, router.query]);

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen pt-8 pb-20">
      <Head>
        <title>Search Auctions | Reality Snap</title>
      </Head>
      
      <div className="max-w-7xl mx-auto px-4">
        <button onClick={() => router.back()} className="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-2 font-medium transition-colors">
          <FiChevronLeft /> Back
        </button>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Auction Search Results</h1>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[24px]">
            {[...Array(6)].map((_, i) => <div key={i} className="h-72 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}
          </div>
        ) : auctions.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-10 text-center shadow-sm border border-slate-200 dark:border-slate-700 max-w-2xl mx-auto mt-20">
            <div className="w-20 h-20 bg-brand-50 dark:bg-brand-900/20 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiSearch size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">No Auctions Found</h2>
            <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
              We couldn't find any auctions matching your search criteria. Please try adjusting your filters.
            </p>
            <button onClick={() => router.push('/auction')} className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-8 rounded-xl transition-colors">
              Browse All Auctions
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[24px]">
            {auctions.map(auction => (
              <AuctionCard key={auction._id || auction.id} auction={auction} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
