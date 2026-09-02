import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/router';
import { auctionAPI } from '@/services/api';
import EmptyState from '@/components/common/EmptyState';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import { formatCurrency } from '@/utils/cn';
import { FiTrendingUp, FiCheckCircle } from 'react-icons/fi';
import Link from 'next/link';

export default function WonAuctionsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    fetchWonAuctions();
  }, [user]);

  const fetchWonAuctions = async () => {
    try {
      const res = await auctionAPI.getWon();
      // Assume res.data.data contains the list of won auctions
      setAuctions(res.data?.data || []);
    } catch (error) {
      console.error('Failed to fetch won auctions:', error);
      // For now, if the API isn't implemented, we just fallback to empty state
      setAuctions([]);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)] p-4 lg:p-8 max-w-[1400px] mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Won Auctions</h1>
        <p className="text-slate-500 dark:text-slate-400">Manage the properties you have successfully won at auction.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse bg-white dark:bg-slate-800 rounded-[20px] h-[300px] border border-slate-200 dark:border-slate-700"></div>
          ))}
        </div>
      ) : auctions.length === 0 ? (
        <EmptyState
          icon={FiTrendingUp}
          title="No Won Auctions Yet"
          description="You haven't won any auctions yet. Start bidding to acquire your dream property!"
          actionLabel="Browse Auctions"
          onAction={() => router.push('/auction')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {auctions.map((auction) => (
            <div key={auction.auctionId} className="bg-white dark:bg-slate-800 rounded-[20px] border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="relative h-48">
                <ImageWithFallback
                  src={auction.property?.image || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'}
                  alt={auction.property?.title || 'Property Image'}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-md">
                  <FiCheckCircle size={14} /> Won
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2 line-clamp-1">{auction.property?.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-1">{auction.property?.location}</p>
                <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl mb-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Winning Bid</p>
                    <p className="font-bold text-brand-600">{formatCurrency(auction.winningBid)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Status</p>
                    <p className="font-medium text-slate-700 dark:text-slate-300 text-sm">{auction.nextSteps}</p>
                  </div>
                </div>
                <Link href={`/auction/${auction.auctionId}`} className="block w-full text-center bg-brand-600 hover:bg-brand-700 text-white font-medium py-2 rounded-xl transition-colors">
                  View Details
                </Link>
                {/* CTA placeholder for future implementation of Payment/Contract steps */}
                <button className="w-full mt-2 text-brand-600 border border-brand-200 dark:border-brand-800 hover:bg-brand-50 dark:hover:bg-brand-900/20 font-medium py-2 rounded-xl transition-colors">
                  Initiate Payment / Contract
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
