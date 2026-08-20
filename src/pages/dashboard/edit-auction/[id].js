import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, auctionAPI } from '@/services/api';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import MediaUploader from '@/components/common/MediaUploader';
import { FiDollarSign, FiCalendar, FiHome, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function EditAuctionPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [myProperties, setMyProperties] = useState([]);
  
  const [form, setForm] = useState({
    propertyId: '',
    reservePrice: '',
    startDate: '',
    endDate: '',
    terms: '',
    brochureUrl: '',
    status: '',
    termsAccepted: false
  });
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }

    const fetchData = async () => {
      try {
        const propsRes = await propertyAPI.getMyListings();
        setMyProperties(propsRes.data.data || []);

        if (id) {
          const aucRes = await auctionAPI.getOne(id);
          const auction = aucRes.data.data;
          
          setForm({
            propertyId: typeof auction.property === 'object' ? auction.property._id : auction.property,
            reservePrice: auction.reservePrice || auction.startingBid || '',
            startDate: auction.startTime ? new Date(auction.startTime).toISOString().slice(0, 16) : '',
            endDate: auction.endTime ? new Date(auction.endTime).toISOString().slice(0, 16) : '',
            terms: auction.terms || '',
            brochureUrl: auction.brochureUrl || '',
            status: auction.status || '',
            termsAccepted: true
          });
        }
      } catch (err) {
        toast.error('Failed to load auction details.');
      } finally {
        setInitialLoading(false);
      }
    };

    fetchData();
  }, [user, authLoading, id, router]);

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
        const urls = res.data?.urls || res.data?.data?.urls || [];
        uploadedDocs = documents.map((file, i) => ({
          name: file.name,
          url: urls[i] || 'https://via.placeholder.com/150'
        }));
      }

      const payload = {
        property: form.propertyId,
        reservePrice: Number(form.reservePrice),
        startTime: new Date(form.startDate).toISOString(),
        endTime: new Date(form.endDate).toISOString(),
        terms: form.terms || undefined,
        brochureUrl: form.brochureUrl || undefined,
        status: form.status || undefined
      };
      
      // Only include documents if new ones are uploaded
      if (uploadedDocs.length > 0) {
        payload.documents = uploadedDocs;
      }

      await auctionAPI.update(id, payload);
      toast.success('Auction updated successfully!');
      router.push('/dashboard/auctions');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update auction.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || initialLoading) return <div className="p-8 text-center text-slate-500">Loading...</div>;
  if (!user) return null;

  return (
    <>
      <Head>
        <title>Edit Auction - Reality Snap Dashboard</title>
      </Head>
      
      <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
        <DashboardSidebar />
        
        <main className="flex-1 p-4 md:p-8">
          <div className="max-w-3xl mx-auto">
            
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 mb-2">Edit Auction</h1>
              <p className="text-slate-600 text-sm">
                Update the reserve price, dates, status, or documents for your property auction.
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 flex gap-3">
              <FiAlertCircle className="text-amber-600 w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <p className="font-semibold mb-1">Important Note</p>
                <p>Modifying an auction may require re-approval. If bids have already been placed, you may not be able to lower the reserve price below the current highest bid.</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Select Property</label>
                    <div className="relative">
                      <FiHome className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <select 
                        value={form.propertyId}
                        onChange={(e) => setForm({...form, propertyId: e.target.value})}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm appearance-none bg-slate-50 text-slate-500"
                        disabled
                      >
                        <option value="">-- Choose a property --</option>
                        {myProperties.map(p => (
                          <option key={p._id || p.id} value={p._id || p.id}>{p.title || p.name}</option>
                        ))}
                      </select>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">The property attached to an active auction cannot be changed.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Auction Status</label>
                    <select 
                      value={form.status}
                      onChange={(e) => setForm({...form, status: e.target.value})}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm appearance-none bg-white"
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Reserve Price (₹)</label>
                  <div className="relative">
                    <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="number" 
                      placeholder="e.g. 15000000"
                      value={form.reservePrice}
                      onChange={(e) => setForm({...form, reservePrice: e.target.value})}
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">The minimum acceptable bid for this property.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Start Date</label>
                    <div className="relative">
                      <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="datetime-local" 
                        value={form.startDate}
                        onChange={(e) => setForm({...form, startDate: e.target.value})}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">End Date</label>
                    <div className="relative">
                      <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="datetime-local" 
                        value={form.endDate}
                        onChange={(e) => setForm({...form, endDate: e.target.value})}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Auction Terms & Conditions</label>
                  <textarea 
                    rows={4}
                    placeholder="Enter any specific terms for this auction..."
                    value={form.terms}
                    onChange={(e) => setForm({...form, terms: e.target.value})}
                    className="w-full p-4 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Brochure URL (Optional)</label>
                  <input 
                    type="url" 
                    placeholder="https://..."
                    value={form.brochureUrl}
                    onChange={(e) => setForm({...form, brochureUrl: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Update Legal & Property Documents</label>
                  <MediaUploader
                    maxFiles={5}
                    accept="application/pdf,.doc,.docx"
                    onChange={(files) => setDocuments(files)}
                  />
                  <p className="text-xs text-slate-500 mt-2">Uploading new documents will replace the existing ones. Leave empty to keep existing documents.</p>
                </div>

                <div className="pt-4 flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="termsAccepted"
                    checked={form.termsAccepted}
                    onChange={(e) => setForm({...form, termsAccepted: e.target.checked})}
                    className="mt-1 h-4 w-4 text-brand-600 focus:ring-brand-500 border-slate-300 rounded"
                  />
                  <label htmlFor="termsAccepted" className="text-sm text-slate-600">
                    I confirm that I have the legal right to modify this auction and agree to the <a href="/terms" className="text-brand-600 hover:underline" target="_blank" rel="noopener noreferrer">Auction Terms and Conditions</a>.
                  </label>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                  <button type="button" onClick={() => router.push('/dashboard/auctions')} className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    Cancel
                  </button>
                  <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50">
                    {loading ? 'Saving...' : 'Save Changes'}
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
