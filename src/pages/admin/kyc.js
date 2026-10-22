import { CheckCircle, XCircle, FileText, AlertTriangle, Eye, Maximize2, ExternalLink, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { getImageUrl } from '@/utils/media';

import toast from 'react-hot-toast';

export default function AdminKYC() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [kycList, setKycList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectId, setRejectId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [selectedDocItem, setSelectedDocItem] = useState(null);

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
      if (selectedDocItem?._id === id) setSelectedDocItem(null);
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
      if (selectedDocItem?._id === rejectId) setSelectedDocItem(null);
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
              <CheckCircle className="mx-auto text-green-400 mb-4" size={48} />
              <p className="text-slate-500 dark:text-[#B4BFBA] font-medium">All caught up!</p>
              <p className="text-sm text-slate-400 mt-1">No pending KYC submissions to review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {kycList.map(item => {
                const hasFront = Boolean(item.frontImageUrl);
                const hasBack = Boolean(item.backImageUrl);
                const docCount = (hasFront ? 1 : 0) + (hasBack ? 1 : 0) + (item.documents?.length || 0);

                return (
                  <div key={item._id} className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 flex flex-col md:flex-row md:items-start justify-between gap-6 shadow-sm">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-lg">{item.user?.name || 'Unknown User'}</h3>
                        <span className="px-2 py-0.5 text-[10px] rounded-full bg-slate-100 dark:bg-slate-700 font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                          {item.user?.role || 'User'}
                        </span>
                        {item.docType && (
                          <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                            {item.docType.replace(/_/g, ' ')}
                          </span>
                        )}
                        {item.docNumberMasked && (
                          <span className="text-xs text-slate-400 font-mono">
                            ({item.docNumberMasked})
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-4">
                        {item.user?.email || 'No email'} {item.user?.phone ? `| ${item.user.phone}` : ''}
                      </p>

                      <div className="space-y-2">
                        <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-[#B4BFBA] tracking-wider">
                          Documents Submitted ({docCount})
                        </h4>
                        <div className="flex flex-wrap items-center gap-2">
                          {item.frontImageUrl && (
                            <button
                              type="button"
                              onClick={() => setSelectedDocItem(item)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/20 dark:hover:bg-brand-900/40 text-brand-700 dark:text-brand-300 rounded-lg text-xs font-medium transition-colors"
                            >
                              <FileText size={14} /> Front {item.docType?.toUpperCase() || 'ID'}
                            </button>
                          )}
                          {item.backImageUrl && (
                            <button
                              type="button"
                              onClick={() => setSelectedDocItem(item)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/20 dark:hover:bg-brand-900/40 text-brand-700 dark:text-brand-300 rounded-lg text-xs font-medium transition-colors"
                            >
                              <FileText size={14} /> Back {item.docType?.toUpperCase() || 'ID'}
                            </button>
                          )}
                          {item.documents?.map((doc, idx) => (
                            <a
                              key={idx}
                              href={getImageUrl(doc.url || doc)}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-medium transition-colors"
                            >
                              <FileText size={14} /> {doc.type || 'Document'} <ExternalLink size={12} />
                            </a>
                          ))}
                          {!hasFront && !hasBack && (!item.documents || item.documents.length === 0) && (
                            <span className="text-xs text-slate-400 italic">No files attached to this submission</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-row md:flex-col gap-2 shrink-0 items-stretch">
                      {(hasFront || hasBack) && (
                        <button
                          type="button"
                          onClick={() => setSelectedDocItem(item)}
                          className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm"
                        >
                          <Eye size={16} /> View Docs
                        </button>
                      )}
                      <button
                        onClick={() => handleApprove(item._id)}
                        className="flex-1 md:flex-none px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                      >
                        <CheckCircle size={16} /> Approve
                      </button>
                      <button
                        onClick={() => setRejectId(item._id)}
                        className="flex-1 md:flex-none px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                      >
                        <XCircle size={16} /> Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* View Docs Modal */}
      {selectedDocItem && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#14223A] rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-white/10">
            <div className="flex justify-between items-start mb-6 border-b border-slate-200 dark:border-white/10 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6]">
                  KYC Documents: {selectedDocItem.user?.name || 'User'}
                </h3>
                <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mt-0.5">
                  Type: <span className="font-semibold capitalize">{String(selectedDocItem.docType || '').replace(/_/g, ' ')}</span>
                  {selectedDocItem.docNumberMasked && (
                    <span className="ml-2 font-mono">({selectedDocItem.docNumberMasked})</span>
                  )}
                  {selectedDocItem.user?.email && <span className="ml-2">| {selectedDocItem.user.email}</span>}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDocItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Front Document */}
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-slate-900 dark:text-[#F5F7F6] text-sm">Front Document</h4>
                  {selectedDocItem.frontImageUrl && (
                    <a
                      href={getImageUrl(selectedDocItem.frontImageUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 dark:text-brand-400 text-xs font-semibold"
                    >
                      <Maximize2 size={13} /> Open Full Size
                    </a>
                  )}
                </div>
                <div className="w-full h-80 bg-slate-100 dark:bg-[#0B162B] rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden flex items-center justify-center">
                  {selectedDocItem.frontImageUrl ? (
                    selectedDocItem.frontImageUrl.toLowerCase().endsWith('.pdf') ? (
                      <iframe
                        src={getImageUrl(selectedDocItem.frontImageUrl)}
                        className="w-full h-full"
                        title="Front Document PDF"
                      />
                    ) : (
                      <img
                        src={getImageUrl(selectedDocItem.frontImageUrl)}
                        alt="Front Document"
                        className="w-full h-full object-contain"
                      />
                    )
                  ) : (
                    <span className="text-sm text-slate-400">No front document uploaded</span>
                  )}
                </div>
              </div>

              {/* Back Document */}
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-slate-900 dark:text-[#F5F7F6] text-sm">Back Document</h4>
                  {selectedDocItem.backImageUrl && (
                    <a
                      href={getImageUrl(selectedDocItem.backImageUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 dark:text-brand-400 text-xs font-semibold"
                    >
                      <Maximize2 size={13} /> Open Full Size
                    </a>
                  )}
                </div>
                <div className="w-full h-80 bg-slate-100 dark:bg-[#0B162B] rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden flex items-center justify-center">
                  {selectedDocItem.backImageUrl ? (
                    selectedDocItem.backImageUrl.toLowerCase().endsWith('.pdf') ? (
                      <iframe
                        src={getImageUrl(selectedDocItem.backImageUrl)}
                        className="w-full h-full"
                        title="Back Document PDF"
                      />
                    ) : (
                      <img
                        src={getImageUrl(selectedDocItem.backImageUrl)}
                        alt="Back Document"
                        className="w-full h-full object-contain"
                      />
                    )
                  ) : (
                    <span className="text-sm text-slate-400">No back document uploaded (optional)</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => setSelectedDocItem(null)}
                className="px-4 py-2 border border-slate-300 dark:border-white/10 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setRejectId(selectedDocItem._id);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleApprove(selectedDocItem._id)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition"
              >
                Approve KYC
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectId && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-xl p-6 w-full max-w-md shadow-2xl border border-slate-200 dark:border-white/10">
            <h3 className="text-lg font-bold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2">
              <AlertTriangle className="text-red-500" /> Reject KYC Submission
            </h3>
            <form onSubmit={handleReject}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-[#B4BFBA]">Reason for Rejection</label>
                <textarea
                  required
                  rows="3"
                  className="w-full px-3 py-2 border rounded-lg dark:bg-[#0B162B] dark:border-white/10 focus:outline-none focus:border-red-500 text-sm"
                  placeholder="E.g. Document is blurry, ID does not match name..."
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                ></textarea>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setRejectId(null)} className="px-4 py-2 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 dark:border-white/10 text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-semibold">Reject Submission</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
