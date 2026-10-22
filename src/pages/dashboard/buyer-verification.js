import { UploadCloud, CheckCircle, Shield, AlertCircle, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { userAPI, uploadAPI } from '@/services/api';

import toast from 'react-hot-toast';

export default function BuyerVerificationPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('unverified'); // 'unverified', 'pending', 'verified'

  const [form, setForm] = useState({
    idType: 'aadhaar',
    idNumber: '',
    idDocument: null,
    addressProof: null
  });

  useEffect(() => {
    if (user) {
      userAPI.getKYCStatus()
        .then(res => {
          // backend returns status: 'unverified' | 'pending' | 'verified' | 'rejected'
          if (res.data?.status) setStatus(res.data.status);
        })
        .catch(err => console.warn('Failed to load KYC status', err));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.idNumber || !form.idDocument || !form.addressProof) {
      toast.error('Please complete all fields and upload documents.');
      return;
    }

    setLoading(true);
    try {
      const frontFd = new FormData();
      frontFd.append('documents', form.idDocument);
      const frontRes = await uploadAPI.documents(frontFd);
      const frontImageUrl = frontRes.data?.data?.url || frontRes.data?.url || frontRes.data?.urls?.[0];

      const backFd = new FormData();
      backFd.append('documents', form.addressProof);
      const backRes = await uploadAPI.documents(backFd);
      const backImageUrl = backRes.data?.data?.url || backRes.data?.url || backRes.data?.urls?.[0];

      await userAPI.submitKYC({
        docType: form.idType,
        docNumberMasked: form.idNumber,
        frontImageUrl,
        backImageUrl,
      });
      setStatus('pending');
      toast.success('Verification documents submitted successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit verification.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return;
    if (!user) return null;

  return (
    <>
      <Head>
        <title>Buyer Verification - Realto Dashboard</title>
      </Head>

      <div className="min-h-screen bg-slate-50 dark:bg-[#14223A]/50 flex flex-col md:flex-row">

        <main className="flex-1 p-4 md:p-8">
          <div className="max-w-3xl mx-auto">

            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-2 flex items-center gap-2">
                <Shield className="text-brand-600" /> Identity Verification
              </h1>
              <p className="text-slate-600 dark:text-[#B4BFBA] text-sm">
                Verify your identity to unlock exclusive features, participate in auctions, and contact sellers directly.
              </p>
            </div>

            <div className="bg-white dark:bg-[#14223A] rounded-xl shadow-sm border border-slate-200 dark:border-white/5 overflow-hidden">

              {/* Status Banner */}
              <div className={`p-4 border-b ${
                status === 'verified' ? 'bg-green-50 border-green-100' :
                status === 'pending' ? 'bg-amber-50 border-amber-100' :
                'bg-slate-50 dark:bg-[#14223A]/50 border-slate-200 dark:border-white/5'
              }`}>
                <div className="flex items-center gap-3">
                  {status === 'verified' ? (
                    <CheckCircle className="text-green-600 w-5 h-5" />
                  ) : status === 'pending' ? (
                    <Clock className="text-amber-600 w-5 h-5" />
                  ) : (
                    <AlertCircle className="text-slate-500 dark:text-[#B4BFBA] w-5 h-5" />
                  )}
                  <div>
                    <h3 className={`font-semibold ${
                      status === 'verified' ? 'text-green-800' :
                      status === 'pending' ? 'text-amber-800' :
                      'text-slate-800 dark:text-[#F5F7F6]'
                    }`}>
                      {status === 'verified' ? 'Verified Account' :
                       status === 'pending' ? 'Verification Pending' :
                       'Account Unverified'}
                    </h3>
                    <p className={`text-sm ${
                      status === 'verified' ? 'text-green-600' :
                      status === 'pending' ? 'text-amber-600' :
                      'text-slate-500 dark:text-[#B4BFBA]'
                    }`}>
                      {status === 'verified' ? 'Your identity has been successfully verified.' :
                       status === 'pending' ? 'Your documents are currently under review. This usually takes 1-2 business days.' :
                       'Please submit your documents below to get verified.'}
                    </p>
                  </div>
                </div>
              </div>

              {status === 'unverified' && (
                <div className="p-6">
                  <form onSubmit={handleSubmit} className="space-y-6">

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2">
                          ID Type <span className="text-red-500">*</span>
                        </label>
                        <select 
                          value={form.idType}
                          onChange={(e) => setForm({...form, idType: e.target.value})}
                          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-white/5 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                        >
                          <option value="aadhaar">Aadhaar Card</option>
                          <option value="pan">PAN Card</option>
                          <option value="passport">Passport</option>
                          <option value="voter_id">Voter ID</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2">
                          ID Number <span className="text-red-500">*</span>
                        </label>
                        <input 
                          type="text" 
                          placeholder="Enter your ID number"
                          value={form.idNumber}
                          onChange={(e) => setForm({...form, idNumber: e.target.value})}
                          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-white/5 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2">
                        Upload ID Document (Front & Back) <span className="text-red-500">*</span>
                      </label>
                      <div className="border-2 border-dashed border-slate-300 dark:border-white/5 rounded-xl p-8 text-center hover:bg-slate-50 dark:bg-[#14223A]/50 transition-colors">
                        <UploadCloud className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                        <div className="text-sm text-slate-600 dark:text-[#B4BFBA]">
                          <label className="relative cursor-pointer bg-white dark:bg-[#14223A] rounded-md font-medium text-brand-600 hover:text-brand-500">
                            <span>Upload a file</span>
                            <input 
                              type="file" 
                              className="sr-only" 
                              onChange={(e) => setForm({...form, idDocument: e.target.files[0]})} 
                              accept="image/*,.pdf"
                            />
                          </label>
                          {' '}or drag and drop
                        </div>
                        <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mt-1">PNG, JPG, PDF up to 5MB</p>
                        {form.idDocument && <p className="text-sm font-medium text-green-600 mt-2">Selected: {form.idDocument.name}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2">Upload Address Proof (Optional if same as ID)</label>
                      <div className="border-2 border-dashed border-slate-300 dark:border-white/5 rounded-xl p-8 text-center hover:bg-slate-50 dark:bg-[#14223A]/50 transition-colors">
                        <UploadCloud className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                        <div className="text-sm text-slate-600 dark:text-[#B4BFBA]">
                          <label className="relative cursor-pointer bg-white dark:bg-[#14223A] rounded-md font-medium text-brand-600 hover:text-brand-500">
                            <span>Upload a file</span>
                            <input 
                              type="file" 
                              className="sr-only" 
                              onChange={(e) => setForm({...form, addressProof: e.target.files[0]})} 
                              accept="image/*,.pdf"
                            />
                          </label>
                          {' '}or drag and drop
                        </div>
                        <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mt-1">Utility bill, bank statement, etc.</p>
                        {form.addressProof && <p className="text-sm font-medium text-green-600 mt-2">Selected: {form.addressProof.name}</p>}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex justify-end gap-3">
                      <button type="button" onClick={() => router.push('/dashboard')} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/5 text-sm font-medium text-slate-700 dark:text-[#B4BFBA] hover:bg-slate-50 dark:bg-[#14223A]/50">
                        Cancel
                      </button>
                      <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50">
                        {loading ? 'Submitting...' : 'Submit Documents'}
                      </button>
                    </div>

                  </form>
                </div>
              )}
            </div>

          </div>
        </main>
      </div>
    </>
  );
}
