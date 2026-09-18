import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { FiCheckCircle, FiXCircle, FiFileText, FiAlertTriangle, FiEye } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminKYC() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [kycList, setKycList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectId, setRejectId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || !['admin', 'moderator'].includes(user.role))) {
      router.push('/auth/login');
    } else if (user?.role === 'admin' || user?.role === 'moderator') {
      fetchKYC();
    }
  }, [user, authLoading]);

  const fetchKYC = async () => {
    try {
      const { data } = await adminAPI.getPendingKYC();
      setKycList(data.data || []);
    } catch (err) {
      toast.error('Failed to fetch KYC submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm('Are you sure you want to approve this KYC submission?')) return;
    try {
      await adminAPI.approveKYC(id);
      toast.success('KYC approved successfully');
      setKycList(kycList.filter(k => k._id !== id));
    } catch (err) {
      toast.error('Failed to approve KYC');
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return toast.error('Please provide a reason');
    
    try {
      await adminAPI.rejectKYC(rejectId, rejectReason);
      toast.success('KYC rejected');
      setKycList(kycList.filter(k => k._id !== rejectId));
      setRejectId(null);
      setRejectReason('');
    } catch (err) {
      toast.error('Failed to reject KYC');
    }
  };

  if (authLoading || !user || !['admin', 'moderator'].includes(user.role)) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />
        
        <main className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">KYC Verification</h1>
            <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Review and verify vendor and agent documents</p>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 dark:bg-[#14223A] rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : kycList.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5">
              <FiCheckCircle className="mx-auto text-green-400 mb-4" size={48} />
              <p className="text-slate-500 dark:text-[#B4BFBA] font-medium">All caught up!</p>
              <p className="text-sm text-slate-400 mt-1">No pending KYC submissions to review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {kycList.map(item => (
                <div key={item._id} className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 flex flex-col md:flex-row md:items-start justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6]">{item.user?.name || 'Unknown User'}</h3>
                      <span className="px-2 py-0.5 text-[10px] rounded-full bg-slate-100 dark:bg-slate-700 font-bold uppercase tracking-wider">{item.user?.role || 'User'}</span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-4">{item.user?.email} | {item.user?.phone}</p>
                    
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-[#B4BFBA]">Documents Submitted</h4>
                      <div className="flex flex-wrap gap-2">
                        {item.documents?.map((doc, idx) => (
                          <a key={idx} href={doc.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300 rounded-lg text-xs font-medium hover:bg-brand-100 transition-colors">
                            <FiFileText size={14} /> {doc.type || 'Document'}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-row md:flex-col gap-2 shrink-0">
                    <button onClick={() => handleApprove(item._id)} className="flex-1 md:flex-none px-4 py-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors">
                      <FiCheckCircle /> Approve
                    </button>
                    <button onClick={() => setRejectId(item._id)} className="flex-1 md:flex-none px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors">
                      <FiXCircle /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Reject Modal */}
      {rejectId && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2">
              <FiAlertTriangle className="text-red-500" /> Reject KYC Submission
            </h3>
            <form onSubmit={handleReject}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Reason for Rejection</label>
                <textarea
                  required
                  rows="3"
                  className="w-full px-3 py-2 border rounded-lg dark:bg-[#14223A] dark:border-white/5 focus:outline-none focus:border-red-500"
                  placeholder="E.g. Document is blurry, ID does not match name..."
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                ></textarea>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setRejectId(null)} className="px-4 py-2 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-[var(--rt-bg-page)]">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Reject Submission</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
