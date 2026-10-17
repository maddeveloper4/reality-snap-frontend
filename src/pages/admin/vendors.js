import { Check, X, ExternalLink, Clock, Shield, Maximize2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { adminAPI, vendorAPI } from '@/services/api';
import { getImageUrl } from '@/utils/media';
import { isStaffRole } from '@/utils/rbac';

export default function AdminVendors() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [vendors, setVendors] = useState([]);
  const [kycItems, setKycItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedKycItem, setSelectedKycItem] = useState(null);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user || !isStaffRole(user)) {
      router.push('/auth/login');
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const [vendorsRes, kycRes] = await Promise.all([
          vendorAPI.getAll({ page: 1, limit: 25 }),
          adminAPI.getPendingKYC(),
        ]);
        if (cancelled) return;
        setVendors(vendorsRes.data?.data || []);
        setKycItems(kycRes.data?.data || []);
      } catch (err) {
        if (!cancelled) setError(err?.response?.data?.message || 'Could not load vendor data.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [authLoading, user, router]);

  const handleApprove = async (id) => {
    await adminAPI.approveKYC(id);
    setKycItems((items) => items.filter((item) => item._id !== id));
    setSelectedKycItem(null);
  };

  const handleRejectSubmit = async () => {
    if (!rejectReason.trim() || !selectedKycItem) return;
    await adminAPI.rejectKYC(selectedKycItem._id, rejectReason);
    setKycItems((items) => items.filter((item) => item._id !== selectedKycItem._id));
    setIsRejectDialogOpen(false);
    setSelectedKycItem(null);
    setRejectReason('');
  };

  const toggleVerify = async (id, currentStatus) => {
    try {
      await adminAPI.moderateEntity('vendors', id, { isVerified: !currentStatus });
      setVendors(vendors.map(v => v._id === id ? { ...v, isVerified: !currentStatus } : v));
    } catch (err) { toast.error('Failed to update status'); }
  };

  if (authLoading || !user || !isStaffRole(user)) return null;

  return (
    <div className="min-h-screen bg-ink-50/60 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />
        <main className="flex-1 min-w-0 p-4 md:p-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-ink-900 dark:text-[#F5F7F6]">Vendors & KYC</h1>
              <p className="text-sm text-ink-400 mt-1">Review vendor listings and approve or reject KYC submissions.</p>
            </div>
          </div>

          <section className="rounded-2xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[var(--card)] overflow-hidden">
            <div className="border-b border-ink-100 dark:border-white/10 px-5 py-4">
              <h2 className="text-lg font-semibold text-ink-900 dark:text-[#F5F7F6]">Vendor Directory</h2>
            </div>
            {loading ? (
              <div className="p-6 text-sm text-ink-400">Loading vendors...</div>
            ) : error ? (
              <div className="p-6 text-sm text-orange-600">{error}</div>
            ) : vendors.length === 0 ? (
              <div className="p-6 text-sm text-ink-400">No vendors found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ink-100 dark:border-white/10 bg-ink-50/70 dark:bg-[#101D33]">
                      <th className="text-left px-4 py-3 font-semibold text-ink-500 dark:text-[#B4BFBA]">Business</th>
                      <th className="text-left px-4 py-3 font-semibold text-ink-500 dark:text-[#B4BFBA]">Category</th>
                      <th className="text-left px-4 py-3 font-semibold text-ink-500 dark:text-[#B4BFBA]">Status</th>
                      <th className="text-left px-4 py-3 font-semibold text-ink-500 dark:text-[#B4BFBA]">Verified</th>
                      <th className="text-right px-4 py-3 font-semibold text-ink-500 dark:text-[#B4BFBA]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendors.map((v) => (
                      <tr key={v._id} className="border-b border-ink-100/70 dark:border-white/5 hover:bg-ink-50/60 dark:hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-medium text-ink-900 dark:text-[#F5F7F6]">{v.name}</div>
                          <div className="text-xs text-ink-400">{v.email || v.contactEmail || v.phone || v.contactPhone || '—'}</div>
                        </td>
                        <td className="px-4 py-3 capitalize text-ink-600 dark:text-[#B4BFBA]">{String(v.category || '—').replace(/_/g, ' ')}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                            <Shield size={12} /> Active
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${v.isVerified ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'bg-ink-100 text-ink-500 dark:bg-white/10 dark:text-[#B4BFBA]'}`}>
                            {v.isVerified ? <Check size={12} /> : <Clock size={12} />}
                            {v.isVerified ? 'Verified' : 'Unverified'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => toggleVerify(v._id, v.isVerified)} className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 mr-2 transition-colors ${
                              v.isVerified 
                                ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10' 
                                : 'text-ink-500 hover:bg-ink-100 dark:text-[#B4BFBA] dark:hover:bg-white/5 dark:hover:text-white'
                            }`}>
                            {v.isVerified ? 'Unverify' : 'Verify'}
                          </button>
                          <Link href={`/vendors/${v._id}`} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-ink-500 hover:bg-ink-100 dark:text-[#B4BFBA] dark:hover:bg-white/5 dark:hover:text-white">
                            <ExternalLink size={14} /> View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[var(--card)] overflow-hidden">
            <div className="border-b border-ink-100 dark:border-white/10 px-5 py-4">
              <h2 className="text-lg font-semibold text-ink-900 dark:text-[#F5F7F6]">Pending KYC Review</h2>
            </div>
            {kycItems.length === 0 ? (
              <div className="p-8 text-sm text-ink-400">No pending KYC submissions.</div>
            ) : (
              <div className="space-y-4 p-5">
                {kycItems.map((item) => (
                  <div key={item._id} className="rounded-2xl border border-ink-100 dark:border-white/10 p-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="font-semibold text-ink-900 dark:text-[#F5F7F6]">{item.user?.name || 'Unknown vendor'}</div>
                        <div className="text-xs text-ink-400">{item.user?.email || '—'} · {String(item.docType || '').replace(/_/g, ' ')}</div>
                        <div className="mt-2 text-sm text-ink-600 dark:text-[#B4BFBA]">Document: {item.docNumberMasked || '—'}</div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => setSelectedKycItem(item)} className="inline-flex items-center gap-2 rounded-lg bg-ink-100 px-4 py-2 text-sm font-semibold text-ink-900 hover:bg-ink-200 dark:bg-white/10 dark:text-[#F5F7F6] dark:hover:bg-white/15">
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* View Modal */}
      {selectedKycItem && !isRejectDialogOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[var(--card)] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-xl relative">
            <div className="p-6 border-b border-ink-100 dark:border-white/10 shrink-0 flex justify-between items-center">
              <h2 className="text-xl font-bold">KYC Details</h2>
              <button onClick={() => setSelectedKycItem(null)} className="text-ink-500 hover:text-ink-700">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div>
                  <p className="text-xs text-ink-500">Name</p>
                  <p className="font-medium">{selectedKycItem.user?.name || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-500">Email</p>
                  <p className="font-medium truncate" title={selectedKycItem.user?.email}>{selectedKycItem.user?.email || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-500">Document Type</p>
                  <p className="font-medium capitalize">{String(selectedKycItem.docType || '').replace(/_/g, ' ')}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-500">Document Number</p>
                  <p className="font-medium">{selectedKycItem.docNumberMasked || '—'}</p>
                </div>
              </div>

              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-lg">Front Document</h3>
                    <a href={getImageUrl(selectedKycItem.frontImageUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-brand-600 hover:text-brand-700 text-sm font-medium">
                      <Maximize2 size={14} /> Open Full Size
                    </a>
                  </div>
                  <div className="w-full h-[400px] bg-ink-50 dark:bg-black/20 rounded-xl border border-ink-200 dark:border-white/10 overflow-hidden">
                    {selectedKycItem.frontImageUrl?.toLowerCase().endsWith('.pdf') ? (
                      <iframe src={getImageUrl(selectedKycItem.frontImageUrl)} className="w-full h-full" title="Front Document" />
                    ) : (
                      <img src={getImageUrl(selectedKycItem.frontImageUrl)} alt="Front" className="w-full h-full object-contain" />
                    )}
                  </div>
                </div>

                {selectedKycItem.backImageUrl && (
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-lg">Back Document</h3>
                      <a href={getImageUrl(selectedKycItem.backImageUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-brand-600 hover:text-brand-700 text-sm font-medium">
                        <Maximize2 size={14} /> Open Full Size
                      </a>
                    </div>
                    <div className="w-full h-[400px] bg-ink-50 dark:bg-black/20 rounded-xl border border-ink-200 dark:border-white/10 overflow-hidden">
                      {selectedKycItem.backImageUrl?.toLowerCase().endsWith('.pdf') ? (
                        <iframe src={getImageUrl(selectedKycItem.backImageUrl)} className="w-full h-full" title="Back Document" />
                      ) : (
                        <img src={getImageUrl(selectedKycItem.backImageUrl)} alt="Back" className="w-full h-full object-contain" />
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 bg-ink-50/50 dark:bg-[#101D33] border-t border-ink-100 dark:border-white/10 shrink-0 flex justify-end gap-3">
              <button onClick={() => setIsRejectDialogOpen(true)} className="px-6 py-2 rounded-xl border border-orange-200 bg-orange-50 text-orange-700 font-semibold hover:bg-orange-100 dark:bg-orange-900/20 dark:border-orange-900/40 dark:text-orange-300 dark:hover:bg-orange-900/40">
                Reject
              </button>
              <button onClick={() => handleApprove(selectedKycItem._id)} className="px-6 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">
                Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Dialog */}
      {isRejectDialogOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[var(--card)] rounded-2xl w-full max-w-md p-6 shadow-xl relative">
            <h2 className="text-xl font-bold mb-4 text-orange-600 dark:text-orange-400">Reject KYC</h2>
            <p className="text-sm text-ink-600 dark:text-[#B4BFBA] mb-4">Please specify a reason for rejecting this KYC submission.</p>
            <textarea
              className="w-full p-3 border border-ink-200 dark:border-white/10 dark:bg-black/20 rounded-xl mb-4 focus:ring-2 focus:ring-brand-500 outline-none text-ink-900 dark:text-[#F5F7F6]"
              rows={4}
              placeholder="e.g., Documents unclear or incomplete"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setIsRejectDialogOpen(false)} className="px-4 py-2 font-medium text-ink-600 dark:text-[#B4BFBA] hover:bg-ink-50 dark:hover:bg-white/5 rounded-xl">
                Cancel
              </button>
              <button 
                onClick={handleRejectSubmit} 
                disabled={!rejectReason.trim()}
                className="px-6 py-2 rounded-xl bg-orange-600 text-white font-semibold hover:bg-orange-700 disabled:opacity-50"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
