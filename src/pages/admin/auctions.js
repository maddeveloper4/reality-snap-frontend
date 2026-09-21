import { Users, Shield, DollarSign, TrendingUp, BarChart2, Settings, FileText, Package, LogOut, Plus, Trash2, Eye } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { auctionAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import toast from 'react-hot-toast';
import { isStaffRole } from '@/utils/rbac';

export default function AdminAuctions() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || !isStaffRole(user))) router.push('/auth/login');
    if (user?.role === 'admin') fetchAuctions();
  }, [user, authLoading]);

  const fetchAuctions = async () => {
    try {
      const { data } = await auctionAPI.getAll({ limit: 50 });
      setAuctions(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this auction?')) return;
    try {
      await auctionAPI.delete(id);
      setAuctions(auctions.filter(a => a._id !== id));
      toast.success('Auction deleted');
    } catch (err) { toast.error('Failed to delete'); }
  };

  if (authLoading || !user || !isStaffRole(user)) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />

        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Auction Management</h1>
            <Link href="/dashboard/create-auction" className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">
              <Plus size={16} /> Create Auction
            </Link>
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]">
                <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Title</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Type</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Reserve Price</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Auction Date</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Status</th>
                <th className="text-right px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Actions</th>
              </tr></thead>
              <tbody>
                {auctions.map((auction) => (
                  <tr key={auction._id} className="border-b border-slate-100 dark:border-white/5/50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-[#F5F7F6] line-clamp-1">{auction.title}</div>
                      <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">{auction.address?.city}</div>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-600 dark:text-[#B4BFBA]">{auction.auctionType}</td>
                    <td className="px-4 py-3 font-medium text-gold-600">{formatPrice(auction.reservePrice)}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-[#B4BFBA]">{new Date(auction.auctionDate).toLocaleDateString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${auction.status === 'upcoming' ? 'bg-brand-100 text-brand-700' : auction.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 dark:bg-[#14223A] text-slate-700 dark:text-[#B4BFBA]'}`}>{auction.status}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/auction/${auction._id}`} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"><Eye size={14} /></Link>
                        <button onClick={() => handleDelete(auction._id)} className="p-2 hover:bg-red-50 text-red-500 rounded-lg"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {auctions.length === 0 && !loading && <p className="text-center py-8 text-sm text-slate-500 dark:text-[#B4BFBA]">No auctions found.</p>}
          </div>
        </main>
      </div>
    </div>
  );
}
