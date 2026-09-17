import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, auctionAPI } from '@/services/api';
import MediaUploader from '@/components/common/MediaUploader';
import { FiDollarSign, FiCalendar, FiHome, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function CreateAuctionPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const todayString = new Date().toISOString().slice(0, 16);
  const [myProperties, setMyProperties] = useState([]);
  
  const [form, setForm] = useState({
    propertyId: '',
    reservePrice: '',
    startDate: '',
    endDate: '',
    terms: '',
    brochureUrl: '',
    auctionId: '',
    termsAccepted: false
  });
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    if (user) {
      propertyAPI.getMyListings()
        .then(res => setMyProperties(res.data.data || []))
        .catch(err => toast.error('Failed to load your properties.'));
    }
  }, [user]);

  useEffect(() => {
    if (router.query.propertyId) {
      setForm(prev => ({ ...prev, propertyId: router.query.propertyId }));
    }
  }, [router.query.propertyId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.propertyId || !form.reservePrice || !form.startDate || !form.endDate || !form.termsAccepted) {
      toast.error('Please complete all fields and accept the terms.');
      return;
    }
    
    if (new Date(form.startDate) >= new Date(form.endDate)) {
      toast.error('End date must be after start date.');
      return;
    }

    setLoading(true);
    try {
      let uploadedDocs = [];
      if (documents.length > 0) {
        const formData = new FormData();
        documents.forEach(file => formData.append('documents', file)); // Backend expects 'documents'
        const res = await import('@/services/api').then(m => m.uploadAPI.documents(formData));
        const uploadedResults = res.data?.data || [];
        uploadedDocs = documents.map((file, i) => ({
          name: file.name,
          url: uploadedResults[i]?.url || 'https://via.placeholder.com/150'
        }));
      }

      const selectedProperty = myProperties.find(p => (p._id || p.id) === form.propertyId);
      const title = selectedProperty?.title ? `Auction: ${selectedProperty.title}` : `Auction Property ${form.propertyId.substring(0, 6)}`;
      
      const payload = {
        property: form.propertyId,
        title: title,
        startingBid: Number(form.reservePrice),
        reservePrice: Number(form.reservePrice),
        minBidIncrement: 50000,
        startTime: new Date(form.startDate).toISOString(),
        endTime: new Date(form.endDate).toISOString(),
        terms: form.terms || undefined,
        brochureUrl: form.brochureUrl || undefined,
        auctionId: form.auctionId || undefined,
        documents: uploadedDocs.length > 0 ? uploadedDocs : undefined
      };

      await auctionAPI.create(payload);
      toast.success('Auction created successfully! Waiting for admin approval.');
      router.push('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create auction.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading...</div>;
  if (!user) return null;

  return (
    <>
      <Head>
        <title>Create Auction - Realto Dashboard</title>
      </Head>
      
      <div className="min-h-screen bg-slate-50 dark:bg-slate-800/50 flex flex-col md:flex-row">
                
        <main className="flex-1 p-4 md:p-8">
          <div className="max-w-3xl mx-auto">
            
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Create New Auction</h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                List your property for auction to find the best buyers quickly.
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 flex gap-3">
              <FiAlertCircle className="text-amber-600 w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <p className="font-semibold mb-1">Important Note</p>
                <p>Auctions require administrative approval before they go live. A non-refundable processing fee may apply based on your subscription tier.</p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Select Property <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <FiHome className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select 
                      value={form.propertyId}
                      onChange={(e) => setForm({...form, propertyId: e.target.value})}
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm appearance-none bg-white dark:bg-slate-900"
                    >
                      <option value="">-- Choose a property --</option>
                      {myProperties.map(p => (
                        <option key={p._id || p.id} value={p._id || p.id}>{p.title || p.name}</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Only verified properties can be auctioned.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Reserve Price (₹) <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="number" 
                      min={1}
                      required
                      placeholder="e.g. 15000000"
                      value={form.reservePrice}
                      onChange={(e) => setForm({...form, reservePrice: e.target.value})}
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">The minimum acceptable bid for this property.</p>
                </div>

                {/* Auction ID */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Custom Auction ID (Optional)</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={form.auctionId}
                    onChange={(e) => setForm({ ...form, auctionId: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
                    placeholder="E.g., AUC-2026-001"
                  />
                  <p className="text-xs text-slate-500 mt-1">Leave blank to auto-generate.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Start Date <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="datetime-local" 
                        value={form.startDate}
                        onChange={(e) => setForm({...form, startDate: e.target.value})} required min={todayString}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">End Date <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="datetime-local" 
                        value={form.endDate}
                        onChange={(e) => setForm({...form, endDate: e.target.value})} required min={form.startDate || todayString}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Auction Terms & Conditions</label>
                  <textarea 
                    rows={4}
                    maxLength={3000}
                    placeholder="Enter any specific terms for this auction..."
                    value={form.terms}
                    onChange={(e) => setForm({...form, terms: e.target.value})}
                    className="w-full p-4 rounded-lg border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Brochure URL (Optional)</label>
                  <input 
                    type="url" 
                    placeholder="https://..."
                    value={form.brochureUrl}
                    onChange={(e) => setForm({...form, brochureUrl: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Legal & Property Documents</label>
                  <MediaUploader
                    maxFiles={5}
                    accept="application/pdf,.doc,.docx"
                    onChange={(files) => setDocuments(files)}
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Upload title reports, legal clearances, or auction notices.</p>
                </div>

                <div className="pt-4 flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="termsAccepted"
                    checked={form.termsAccepted}
                    onChange={(e) => setForm({...form, termsAccepted: e.target.checked})}
                    className="mt-1 h-4 w-4 text-brand-600 focus:ring-brand-500 border-slate-300 dark:border-slate-700 rounded"
                  />
                  <label htmlFor="termsAccepted" className="text-sm text-slate-600 dark:text-slate-400">
                    I confirm that I have the legal right to auction this property and agree to the <a href="/terms" className="text-brand-600 hover:underline" target="_blank" rel="noopener noreferrer">Auction Terms and Conditions</a>.
                  </label>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/50 flex justify-end gap-3">
                  <button type="button" onClick={() => router.push('/dashboard')} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-800/50">
                    Cancel
                  </button>
                  <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50">
                    {loading ? 'Submitting...' : 'Create Auction'}
                  </button>
                </div>

              </form>
            </div>
            
          </div>
        </main>
      </div>
    </>
  );
}
