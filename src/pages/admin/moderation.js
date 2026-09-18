import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import { formatPrice, timeAgo } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { FiUsers, FiShield, FiDollarSign, FiTrendingUp, FiBarChart2, FiSettings, FiFileText, FiPackage, FiLogOut, FiCheckCircle, FiXCircle, FiEye, FiAlertTriangle } from 'react-icons/fi';

export default function AdminModeration() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectId, setRejectId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || !['admin', 'moderator'].includes(user.role))) router.push('/auth/login');
    if (user?.role === 'admin') fetchQueue();
  }, [user, authLoading]);

  const fetchQueue = async () => {
    try {
      const { data } = await adminAPI.getModerationQueue();
      setProperties(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleModerate = async (id, action, reason = '') => {
    try {
      await adminAPI.moderateProperty(id, { action, reason });
      setProperties(properties.filter(p => p._id !== id));
      setRejectId(null);
      setRejectReason('');
    } catch (err) { console.error(err); }
  };

  const handleBulkApprove = async () => {
    const ids = properties.map(p => p._id);
    if (!ids.length) return;
    try {
      await adminAPI.bulkApprove({ propertyIds: ids });
      setProperties([]);
    } catch (err) { console.error(err); }
  };

  if (authLoading || !user || !['admin', 'moderator'].includes(user.role)) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />

        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Moderation Queue</h1>
            {properties.length > 0 && (
              <button onClick={handleBulkApprove} className="px-4 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">Approve All ({properties.length})</button>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-32 bg-slate-200 dark:bg-[#14223A] rounded-xl animate-pulse"></div>)}</div>
          ) : properties.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5">
              <FiCheckCircle className="mx-auto text-green-400 mb-4" size={48} />
              <p className="text-slate-500 dark:text-[#B4BFBA]">All clear! No pending properties to review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {properties.map((property) => (
                <div key={property._id} className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-24 h-24 rounded-lg bg-slate-200 dark:bg-slate-700 flex-shrink-0 overflow-hidden">
                      {property.media?.[0] && <img src={property.media[0].url} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{property.title}</h3>
                        <span className="px-2 py-0.5 text-xs rounded-full bg-amber-100 text-amber-700">Pending</span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">{property.address?.locality}, {property.address?.city} | {property.propertyType} | {formatPrice(property.price)}</p>
                      <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mt-1">Listed by: {property.owner?.name} ({property.owner?.email}) | {timeAgo(property.createdAt)}</p>
                      {property.reraNumber && <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><FiShield size={10} /> RERA: {property.reraNumber}</p>}
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Link href={`/properties/${property._id}`} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg hover:bg-slate-200 dark:bg-slate-700"><FiEye size={16} /></Link>
                      <button onClick={() => handleModerate(property._id, 'approve')} className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"><FiCheckCircle size={16} /></button>
                      <button onClick={() => setRejectId(property._id)} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"><FiXCircle size={16} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {rejectId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setRejectId(null)}>
          <div className="bg-white dark:bg-[#14223A] rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><FiAlertTriangle className="text-red-500" /> Reject Property</h3>
            <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Reason for rejection..." rows={3} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setRejectId(null)} className="flex-1 py-2.5 border border-slate-200 dark:border-white/5 rounded-lg text-sm font-medium">Cancel</button>
              <button onClick={() => handleModerate(rejectId, 'reject', rejectReason)} className="flex-1 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
