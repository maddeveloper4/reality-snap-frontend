import { CheckCircle, Clock, FileText, Shield, UploadCloud } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { uploadAPI, userAPI } from '@/services/api';

export default function VendorVerificationPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const statusState = useState('loading');
  const status = statusState[0];
  const setStatus = statusState[1];
  const [rejectReason, setRejectReason] = useState('');
  const docTypeState = useState('business_registration');
  const docType = docTypeState[0];
  const setDocType = docTypeState[1];
  const docNumberState = useState('');
  const docNumberMasked = docNumberState[0];
  const setDocNumberMasked = docNumberState[1];
  const frontFileState = useState(null);
  const frontFile = frontFileState[0];
  const setFrontFile = frontFileState[1];
  const backFileState = useState(null);
  const backFile = backFileState[0];
  const setBackFile = backFileState[1];
  const submittingState = useState(false);
  const submitting = submittingState[0];
  const setSubmitting = submittingState[1];
  const messageState = useState('');
  const message = messageState[0];
  const setMessage = messageState[1];

  useEffect(() => {
    if (authLoading) return;
    if (!user) router.replace('/auth/login?redirect=/dashboard/vendor-verification');
    else if (user.role !== 'vendor') router.replace('/dashboard');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || user.role !== 'vendor') return;
    userAPI.getKYCStatus()
      .then(({ data }) => {
        setStatus(data.data?.status || 'unsubmitted');
        setRejectReason(data.data?.rejectionReason || data.data?.rejectReason || data.data?.reason || '');
      })
      .catch(() => setStatus('unsubmitted'));
  }, [user]);

  const statusCopy = useMemo(() => {
    if (status === 'approved') return 'Your vendor verification is approved.';
    if (status === 'pending') return 'Your documents are under review.';
    if (status === 'rejected') return 'Your last submission was rejected. Please resubmit with clearer documents.';
    return 'Submit your business verification documents to unlock vendor listings.';
  }, [status]);

  const statusTone =
    status === 'approved'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-100'
      : status === 'pending'
        ? 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-100'
        : status === 'rejected'
          ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-100'
          : 'border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]/50 text-slate-700 dark:border-white/5 dark:bg-[#101D33] dark:text-[#F5F7F6]';

  const statusIcon =
    status === 'approved'
      ? <CheckCircle size={18} />
      : status === 'pending'
        ? <Clock size={18} />
        : <Shield size={18} />;

  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append('documents', file);
    const { data } = await uploadAPI.documents(formData);
    return data.data?.[0]?.url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      if (!docNumberMasked.trim()) {
        setMessage('Please provide your document number.');
        return;
      }
      if (!frontFile) {
        setMessage('Please upload a front document image or PDF.');
        return;
      }
      const frontImageUrl = await handleFileUpload(frontFile);
      const backImageUrl = backFile ? await handleFileUpload(backFile) : undefined;
      await userAPI.submitKYC({ docType, docNumberMasked, frontImageUrl, backImageUrl });
      setStatus('pending');
      setMessage('Verification submitted successfully. We will review it shortly.');
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Failed to submit verification');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
                <main className="flex-1 min-w-0">
          <div className="mx-auto w-full max-w-5xl">
            <div className="mb-8 rounded-3xl border border-ink-100 bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.12),_transparent_45%),linear-gradient(180deg,_#ffffff,_#f8fafc)] p-6 shadow-sm dark:border-white/10 dark:bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.16),_transparent_45%),linear-gradient(180deg,_rgba(15,23,42,0.95),_rgba(15,23,42,0.9))]">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300">
                    <Shield size={14} /> Verification Center
                  </div>
                  <h1 className="text-3xl font-bold tracking-tight text-ink-900 dark:text-[#F5F7F6] md:text-4xl">Vendor Verification</h1>
                  <p className="mt-3 max-w-2xl text-base leading-7 text-ink-600 dark:text-[#B4BFBA]">{statusCopy}</p>
                </div>
                <div className="flex flex-col lg:items-end gap-3">
                  <div className={`inline-flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium w-fit ${statusTone}`}>
                    {statusIcon}
                    <div>
                      <div className="text-xs uppercase tracking-wide opacity-70">Current Status</div>
                      <div className="font-semibold capitalize">{status}</div>
                    </div>
                  </div>
                  {status === 'rejected' && rejectReason && (
                    <div className="text-sm p-3 rounded-xl bg-rose-50 border border-rose-200 lg:text-right max-w-sm dark:bg-rose-900/20 dark:border-rose-900/30">
                      <span className="font-bold block mb-1 text-rose-800 dark:text-rose-200">Reason for rejection:</span>
                      <span className="text-slate-700 dark:text-[#B4BFBA]">{rejectReason}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-3xl border border-ink-100 bg-white dark:bg-[#14223A] p-6 shadow-sm dark:border-white/10 dark:bg-ink-800 md:p-8">
                <div className="mb-6 flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 dark:border-brand-500/20 dark:bg-brand-500/10">
                  <div className="mt-0.5 rounded-full bg-brand-600 p-2 text-white"><UploadCloud size={18} /></div>
                  <div>
                    <h2 className="text-lg font-semibold text-ink-900 dark:text-[#F5F7F6]">Upload verification documents</h2>
                    <p className="mt-1 text-sm leading-6 text-ink-600 dark:text-[#B4BFBA]">Use clear scans or photos. Approved verification unlocks listing creation.</p>
                  </div>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-ink-700 dark:text-[#B4BFBA]">
                        Document Type <span className="text-red-500">*</span>
                      </label>
                      <select value={docType} onChange={(e) => setDocType(e.target.value)} className="w-full rounded-xl border border-ink-200 bg-white dark:bg-[#14223A] px-4 py-3 text-ink-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-white/10 dark:bg-[#14223A] dark:text-[#F5F7F6] dark:focus:ring-brand-500/20">
                        <option value="business_registration">Business Registration</option>
                        <option value="aadhaar">Aadhaar</option>
                        <option value="pan">PAN</option>
                        <option value="passport">Passport</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-ink-700 dark:text-[#B4BFBA]">
                        Document Number <span className="text-red-500">*</span>
                      </label>
                      <input value={docNumberMasked} onChange={(e) => setDocNumberMasked(e.target.value)} placeholder="e.g. XXXX-XXXX-1234" className="w-full rounded-xl border border-ink-200 bg-white dark:bg-[#14223A] px-4 py-3 text-ink-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-white/10 dark:bg-[#14223A] dark:text-[#F5F7F6] dark:focus:ring-brand-500/20" />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-dashed border-ink-200 bg-slate-50 dark:bg-[#14223A]/50 p-4 dark:border-white/10 dark:bg-[#14223A]/50">
                      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-ink-700 dark:text-[#B4BFBA]">
                        <FileText size={16} /> Front Document <span className="text-red-500">*</span>
                      </div>
                      <input type="file" accept="image/*,.pdf" onChange={(e) => setFrontFile(e.target.files?.[0] || null)} className="block w-full cursor-pointer text-sm text-ink-600 file:mr-4 file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-700 dark:text-[#B4BFBA]" />
                      <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-[#B4BFBA]">PNG, JPG or PDF. This is required.</p>
                    </div>
                    <div className="rounded-2xl border border-dashed border-ink-200 bg-slate-50 dark:bg-[#14223A]/50 p-4 dark:border-white/10 dark:bg-[#14223A]/50">
                      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-ink-700 dark:text-[#B4BFBA]"><FileText size={16} /> Back Document</div>
                      <input type="file" accept="image/*,.pdf" onChange={(e) => setBackFile(e.target.files?.[0] || null)} className="block w-full cursor-pointer text-sm text-ink-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-700 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800 dark:text-[#B4BFBA]" />
                      <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-[#B4BFBA]">Optional for single-sided documents.</p>
                    </div>
                  </div>
                  {message && <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]/50 px-4 py-3 text-sm text-ink-700 dark:border-white/10 dark:bg-[#14223A]/50 dark:text-[#F5F7F6]">{message}</div>}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-5 text-slate-500 dark:text-[#B4BFBA]">By submitting, you confirm these documents belong to your business and can be reviewed by the admin team.</p>
                    <button type="submit" disabled={submitting || status === 'pending' || status === 'approved'} className="inline-flex items-center justify-center rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50">
                      {submitting ? 'Submitting...' : status === 'approved' ? 'Verified' : 'Submit Verification'}
                    </button>
                  </div>
                </form>
              </div>
              <div className="space-y-6">
                <div className="rounded-3xl border border-ink-100 bg-white dark:bg-[#14223A] p-6 shadow-sm dark:border-white/10 dark:bg-ink-800">
                  <h3 className="text-lg font-semibold text-ink-900 dark:text-[#F5F7F6]">What happens next</h3>
                  <ol className="mt-4 space-y-4">
                    {[
                      { title: 'Upload documents', desc: 'Business registration, Aadhaar, PAN, or passport.' },
                      { title: 'Review by admin', desc: 'The team checks the submission and marks it approved or rejected.' },
                      { title: 'Unlock listings', desc: 'Once approved, you can create vendor listings.' },
                    ].map((item, index) => (
                      <li key={item.title} className="flex gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">{index + 1}</div>
                        <div>
                          <p className="font-medium text-ink-900 dark:text-[#F5F7F6]">{item.title}</p>
                          <p className="text-sm leading-6 text-slate-500 dark:text-[#B4BFBA]">{item.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-3xl border border-ink-100 bg-gradient-to-br from-brand-600 to-brand-700 p-6 text-white shadow-sm dark:border-white/10">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-100">KYC Reminder</p>
                  <h3 className="mt-3 text-xl font-bold">You need approval before posting services</h3>
                  <p className="mt-3 text-sm leading-6 text-brand-50/90">This protects buyers and keeps vendor listings trustworthy across the platform.</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
