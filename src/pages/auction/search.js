import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

import { auctionAPI } from '@/services/api';
import AuctionCard from '@/components/auction/AuctionCard';

export default function AuctionSearchPage() {
  const router = useRouter();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!router.isReady) return;
    const fetchAuctions = async () => {
      setLoading(true);
      try {
        const queryParams = { ...router.query };
        const priceRange = queryParams.priceRange || queryParams.price;
        if (priceRange && !queryParams.minPrice && !queryParams.maxPrice) {
          if (priceRange === '0-50') { queryParams.minPrice = 0; queryParams.maxPrice = 5000000; }
          else if (priceRange === '50-100') { queryParams.minPrice = 5000000; queryParams.maxPrice = 10000000; }
          else if (priceRange === '100-300') { queryParams.minPrice = 10000000; queryParams.maxPrice = 30000000; }
          else if (priceRange === '300-500') { queryParams.minPrice = 30000000; queryParams.maxPrice = 50000000; }
          else if (priceRange === '500+') { queryParams.minPrice = 50000000; }
        }
        delete queryParams.priceRange;
        delete queryParams.price;

        const params = { ...queryParams, page, limit: 12 };
        const res = await auctionAPI.getAll(params);
        let data = Array.isArray(res.data?.data) ? res.data.data : [];
        setTotalPages(res.data?.meta?.totalPages || 1);
        setAuctions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAuctions();
  }, [router.isReady, router.query, page]);

  return (
    <div className="bg-slate-50 dark:bg-[#14223A] min-h-screen pt-8 pb-20">
      <Head>
        <title>Search Auctions | Realto</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4">
        <button onClick={() => router.back()} className="text-sm text-slate-500 dark:text-[#B4BFBA] hover:text-slate-800 dark:text-[#F5F7F6] mb-6 flex items-center gap-2 font-medium transition-colors">
          <ChevronLeft /> Back
        </button>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-8">Auction Search Results</h1>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[24px]">
            {[...Array(6)].map((_, i) => <div key={i} className="h-72 bg-slate-200 dark:bg-[#14223A] rounded-xl animate-pulse"></div>)}
          </div>
        ) : auctions.length === 0 ? (
          <div className="bg-white dark:bg-[#14223A] rounded-2xl p-10 text-center shadow-sm border border-slate-200 dark:border-white/5 max-w-2xl mx-auto mt-20">
            <div className="w-20 h-20 bg-brand-50 dark:bg-brand-900/20 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-4">No Auctions Found</h2>
            <p className="text-slate-600 dark:text-[#B4BFBA] mb-8 leading-relaxed">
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

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page <= 1}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/5 text-slate-500 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: Math.max(1, Math.min(totalPages, 10)) }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setPage(i + 1)}
                className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors ${page === i + 1 ? 'bg-[#0E9B00] text-white' : 'border border-slate-200 dark:border-white/5 text-slate-600 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/5 text-slate-500 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
