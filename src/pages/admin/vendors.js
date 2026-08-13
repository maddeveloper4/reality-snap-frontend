import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { adminAPI, vendorAPI } from '@/services/api';
import { FiCheck, FiX, FiExternalLink, FiClock, FiShield } from 'react-icons/fi';

export default function AdminVendors() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [vendors, setVendors] = useState([]);
  const [kycItems, setKycItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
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
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Reason for rejection?', 'Documents unclear or incomplete');
    if (reason === null) return;
    await adminAPI.rejectKYC(id, reason || 'Documents unclear or incomplete');
    setKycItems((items) => items.filter((item) => item._id !== id));
  };

  if (authLoading || !user || user.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-ink-50/60 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />
        <main className="flex-1 min-w-0 p-4 md:p-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-ink-900 dark:text-white">Vendors & KYC</h1>
              <p className="text-sm text-ink-400 mt-1">Review vendor listings and approve or reject KYC submissions.</p>
            </div>
          </div>

          <section className="rounded-2xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[var(--card)] overflow-hidden">
            <div className="border-b border-ink-100 dark:border-white/10 px-5 py-4">
              <h2 className="text-lg font-semibold text-ink-900 dark:text-white">Vendor Directory</h2>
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
                    <tr className="border-b border-ink-100 dark:border-white/10 bg-ink-50/70 dark:bg-white/5">
                      <th className="text-left px-4 py-3 font-medium text-ink-400">Business</th>
                      <th className="text-left px-4 py-3 font-medium text-ink-400">Category</th>
                      <th className="text-left px-4 py-3 font-medium text-ink-400">Status</th>
                      <th className="text-left px-4 py-3 font-medium text-ink-400">Verified</th>
                      <th className="text-right px-4 py-3 font-medium text-ink-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendors.map((v) => (
                      <tr key={v._id} className="border-b border-ink-100/70 dark:border-white/5 hover:bg-ink-50/60 dark:hover:bg-white/5">
                        <td className="px-4 py-3">
                          <div className="font-medium text-ink-900 dark:text-white">{v.name}</div>
                          <div className="text-xs text-ink-400">{v.contactEmail || v.contactPhone || '—'}</div>
                        </td>
                        <td className="px-4 py-3 capitalize text-ink-600 dark:text-slate-300">{String(v.category || '—').replace(/_/g, ' ')}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                            <FiShield size={12} /> Active
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${v.isVerified ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'bg-ink-100 text-ink-500 dark:bg-white/10 dark:text-slate-300'}`}>
                            {v.isVerified ? <FiCheck size={12} /> : <FiClock size={12} />}
                            {v.isVerified ? 'Verified' : 'Unverified'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link href={`/vendors/${v._id}`} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-ink-500 hover:bg-ink-100 dark:hover:bg-white/10">
                            <FiExternalLink size={14} /> View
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
              <h2 className="text-lg font-semibold text-ink-900 dark:text-white">Pending KYC Review</h2>
            </div>
            {kycItems.length === 0 ? (
              <div className="p-8 text-sm text-ink-400">No pending KYC submissions.</div>
            ) : (
              <div className="space-y-4 p-5">
                {kycItems.map((item) => (
                  <div key={item._id} className="rounded-2xl border border-ink-100 dark:border-white/10 p-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="font-semibold text-ink-900 dark:text-white">{item.user?.name || 'Unknown vendor'}</div>
                        <div className="text-xs text-ink-400">{item.user?.email || '—'} · {String(item.docType || '').replace(/_/g, ' ')}</div>
                        <div className="mt-2 text-sm text-ink-600 dark:text-slate-300">Document: {item.docNumberMasked || '—'}</div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <a href={item.frontImageUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-600 hover:bg-ink-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">
                          Front
                        </a>
                        {item.backImageUrl && (
                          <a href={item.backImageUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-600 hover:bg-ink-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">
                            Back
                          </a>
                        )}
                        <button onClick={() => handleApprove(item._id)} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                          <FiCheck size={14} /> Approve
                        </button>
                        <button onClick={() => handleReject(item._id)} className="inline-flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-100 dark:border-orange-900/40 dark:bg-orange-900/20 dark:text-orange-200">
                          <FiX size={14} /> Reject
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
    </div>
  );
}
