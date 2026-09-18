import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { auctionAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { FiActivity, FiEye, FiTrash2, FiPlus, FiEdit2, FiDollarSign, FiCheckCircle } from 'react-icons/fi';
import EmptyState from '@/components/common/EmptyState';
import toast from 'react-hot-toast';

export default function DashboardAuctions() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) router.push('/auth/login');
    else if (user.role === 'vendor') router.replace('/dashboard');
    else fetchAuctions();
  }, [user]);

  const fetchAuctions = async () => {
    try {
      setLoading(true);
      const { data } = await auctionAPI.getMyAuctions();
      setAuctions(data.data || []);
    } catch (err) {
      console.error('Failed to fetch auctions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this auction?')) return;
    try {
      await auctionAPI.delete(id);
      setAuctions(auctions.filter(a => a._id !== id));
      toast.success('Auction deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete auction');
    }
  };

  const handleComplete = async (id) => {
    if (!confirm('Are you sure you want to mark this auction as completed? The highest bidder will be declared the winner.')) return;
    try {
      await auctionAPI.complete(id);
      setAuctions(auctions.map(a => a._id === id ? { ...a, status: 'completed' } : a));
      toast.success('Auction marked as completed');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to complete auction');
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        
        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">My Auctions</h1>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 bg-slate-200 dark:bg-[#14223A] rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : auctions.length === 0 ? (
            <EmptyState 
              icon={FiDollarSign}
              title={user.role === 'buyer' ? 'No Registered Auctions' : 'No Auctions Created'}
              description={user.role === 'buyer' ? 'You have not registered for any auctions yet.' : 'You haven\'t created any auctions yet. Start by creating an auction from your listings.'}
              actionLabel={user.role !== 'buyer' ? 'Go to My Listings' : 'Browse Auctions'}
              onAction={() => router.push(user.role !== 'buyer' ? '/dashboard/listings' : '/auction')}
            />
          ) : (
            <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]">
                      <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Auction</th>
                      <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Reserve Price</th>
                      <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Current Bid</th>
                      <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Status</th>
                      <th className="text-right px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auctions.map((auction) => (
                      <tr key={auction._id} className="border-b border-slate-100 dark:border-white/5/50 hover:bg-slate-50 dark:hover:bg-slate-700/30 dark:bg-[var(--rt-bg-page)]">
                        <td className="px-4 py-4 min-w-[250px]">
                          <div className="font-bold text-slate-900 dark:text-[#F5F7F6] line-clamp-1">{auction.title}</div>
                          <div className="text-xs text-slate-500 dark:text-[#B4BFBA] line-clamp-1">{auction.property?.title || 'Unknown Property'}</div>
                        </td>
                        <td className="px-4 py-4 font-medium text-slate-900 dark:text-[#F5F7F6]">
                          {auction.reservePrice ? formatPrice(auction.reservePrice) : 'N/A'}
                        </td>
                        <td className="px-4 py-4 font-bold text-brand-600">
                          {auction.currentHighestBid ? formatPrice(auction.currentHighestBid) : 'No bids'}
                        </td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                            auction.status === 'active' || auction.status === 'live' ? 'bg-green-100 text-green-700' :
                            auction.status === 'upcoming' ? 'bg-blue-100 text-blue-700' :
                            auction.status === 'completed' ? 'bg-purple-100 text-purple-700' :
                            'bg-slate-100 dark:bg-[#14223A] text-slate-700 dark:text-[#B4BFBA]'
                          }`}>
                            {auction.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <Link href={`/auction/${auction._id}`} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-[#B4BFBA]" title="View Auction Page">
                              <FiEye size={16} />
                            </Link>
                            {user?.role !== 'buyer' && (
                              <>
                                {(auction.status === 'live' || auction.status === 'active') && (
                                  <button onClick={() => handleComplete(auction._id)} className="p-2 hover:bg-green-50 text-green-600 rounded-lg" title="Mark as Completed">
                                    <FiCheckCircle size={16} />
                                  </button>
                                )}
                                <Link href={`/dashboard/edit-auction/${auction._id}`} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-brand-600" title="Edit Auction">
                                  <FiEdit2 size={16} />
                                </Link>
                                <button onClick={() => handleDelete(auction._id)} className="p-2 hover:bg-red-50 text-red-500 rounded-lg" title="Delete">
                                  <FiTrash2 size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
