import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, auctionAPI } from '@/services/api';

import { FiDollarSign, FiCalendar, FiHome, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function EditAuctionPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(false);
  const todayString = new Date().toISOString().slice(0, 16);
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
  const [existingDocuments, setExistingDocuments] = useState([]);
  const [newDocFile, setNewDocFile] = useState(null);
  const [newDocCategory, setNewDocCategory] = useState('property_details');
  const [uploadingDoc, setUploadingDoc] = useState(false);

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

          setExistingDocuments(auction.documents || []);

          setForm({
            propertyId: typeof auction.property === 'object' ? auction.property._id : auction.property,
            reservePrice: auction.reservePrice || auction.startingBid || '',
            startDate: auction.startTime ? new Date(auction.startTime).toISOString().slice(0, 16) : '',
            endDate: auction.endTime ? new Date(auction.endTime).toISOString().slice(0, 16) : '',
            terms: auction.terms || '',
            brochureUrl: auction.brochureUrl || '',
            auctionId: auction.auctionId || '',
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

  const handleDeleteDocument = async (docId) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      await auctionAPI.deleteDocument(id, docId);
      setExistingDocuments(existingDocuments.filter(d => (d._id || d.id) !== docId));
      toast.success('Document deleted');
    } catch (err) {
      toast.error('Failed to delete document');
    }
  };

  const handleUploadDocument = async () => {
    if (!newDocFile) return toast.error('Select a file first');
    setUploadingDoc(true);
    try {
      const formData = new FormData();
      formData.append('documents', newDocFile);
      const uploadRes = await import('@/services/api').then(m => m.uploadAPI.documents(formData));
      const uploadedResults = uploadRes.data?.data || [];
      const url = uploadedResults[0]?.url;

      if (url) {
        // Wait, backend might return the document inside docRes.data.data or docRes.data.data.documents.
        // Let's just refetch or optimistically add it.
        const res = await auctionAPI.addDocument(id, { name: newDocFile.name, url, category: newDocCategory });
        // The backend `addAuctionDocumentController` returns the updated auction
        setExistingDocuments(res.data.data.documents || []);
        setNewDocFile(null);
        toast.success('Document added successfully');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload document');
    } finally {
      setUploadingDoc(false);
    }
  };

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
      // Remove the bulk document upload from standard save. We manage docs separately now.


      const payload = {
        property: form.propertyId,
        reservePrice: Number(form.reservePrice),
        startTime: new Date(form.startDate).toISOString(),
        endTime: new Date(form.endDate).toISOString(),
        terms: form.terms || undefined,
        brochureUrl: form.brochureUrl || undefined,
        auctionId: form.auctionId || undefined,
        status: form.status || undefined
      };

      // Documents are managed separately, no need to include them in the general update payload.


      await auctionAPI.update(id, payload);
      toast.success('Auction updated successfully!');
      router.push('/dashboard/auctions');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update auction.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || initialLoading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading...</div>;
  if (!user) return null;

  return (
    <>
      <Head>
        <title>Edit Auction - Realto Dashboard</title>
      </Head>

      <div className="min-h-screen bg-slate-50 dark:bg-slate-800/50 flex flex-col md:flex-row">

        <main className="flex-1 p-4 md:p-8">
          <div className="max-w-3xl mx-auto">

            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Edit Auction</h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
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

            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
              <form onSubmit={handleSubmit} className="space-y-6">

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Select Property <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <FiHome className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <select
                        value={form.propertyId}
                        onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm appearance-none bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400"
                        disabled
                      >
                        <option value="">-- Choose a property --</option>
                        {myProperties.map(p => (
                          <option key={p._id || p.id} value={p._id || p.id}>{p.title || p.name}</option>
                        ))}
                      </select>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">The property attached to an active auction cannot be changed.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Auction Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 disabled:opacity-50"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Custom Auction ID */}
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
                  <p className="text-xs text-slate-500 mt-1">Leave blank to use the system-generated ID.</p>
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
                      onChange={(e) => setForm({ ...form, reservePrice: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">The minimum acceptable bid for this property.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Start Date <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="datetime-local"
                        value={form.startDate}
                        onChange={(e) => setForm({ ...form, startDate: e.target.value })} required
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
                        onChange={(e) => setForm({ ...form, endDate: e.target.value })} required min={form.startDate || todayString}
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
                    onChange={(e) => setForm({ ...form, terms: e.target.value })}
                    className="w-full p-4 rounded-lg border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Brochure URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={form.brochureUrl}
                    onChange={(e) => setForm({ ...form, brochureUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
                  />
                </div>

                <div className="pt-6 border-t border-slate-100 dark:border-slate-800/50">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Manage Documents</h3>

                  {existingDocuments.length > 0 ? (
                    <div className="space-y-3 mb-6">
                      {existingDocuments.map((doc, idx) => (
                        <div key={doc._id || idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg">
                          <div>
                            <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{doc.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{doc.category?.replace('_', ' ')}</p>
                          </div>
                          <div className="flex gap-2">
                            <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-600 hover:underline">View</a>
                            <button type="button" onClick={() => handleDeleteDocument(doc._id)} className="text-sm text-red-600 hover:underline">Delete</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">No documents attached to this auction yet.</p>
                  )}

                  <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3">Add New Document</h4>
                    <div className="flex flex-col md:flex-row gap-3">
                      <div className="flex-1">
                        <select
                          value={newDocCategory}
                          onChange={e => setNewDocCategory(e.target.value)}
                          className="w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500"
                        >
                          <option value="auction_notice">Auction Notice</option>
                          <option value="property_details">Property Details</option>
                          <option value="sale_terms">Sale Terms</option>
                          <option value="emd_details">EMD Details</option>
                          <option value="title_report">Title Report</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div className="flex-1">
                        <input
                          type="file"
                          accept="application/pdf,.doc,.docx,image/*"
                          onChange={e => setNewDocFile(e.target.files[0])}
                          className="w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleUploadDocument}
                        disabled={uploadingDoc || !newDocFile}
                        className="px-4 py-2 bg-brand-600 text-white text-sm font-bold rounded hover:bg-brand-700 disabled:opacity-50 shrink-0"
                      >
                        {uploadingDoc ? 'Uploading...' : 'Upload'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="termsAccepted"
                    checked={form.termsAccepted}
                    onChange={(e) => setForm({ ...form, termsAccepted: e.target.checked })}
                    className="mt-1 h-4 w-4 text-brand-600 focus:ring-brand-500 border-slate-300 dark:border-slate-700 rounded"
                  />
                  <label htmlFor="termsAccepted" className="text-sm text-slate-600 dark:text-slate-400">
                    I confirm that I have the legal right to modify this auction and agree to the <a href="/terms" className="text-brand-600 hover:underline" target="_blank" rel="noopener noreferrer">Auction Terms and Conditions</a>.
                  </label>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/50 flex justify-end gap-3">
                  <button type="button" onClick={() => router.push('/dashboard/auctions')} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-800/50">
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
