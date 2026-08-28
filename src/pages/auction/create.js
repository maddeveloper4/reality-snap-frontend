import React, { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { auctionAPI } from '@/services/api';

export default function CreateAuctionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Basic form state matching common auction payload
  const [formData, setFormData] = useState({
    property: '', // Property ID
    reservePrice: '',
    emdAmount: '',
    bidIncrement: '',
    startTime: '',
    endTime: '',
    auctionType: 'bank',
    status: 'upcoming',
    bankDetails: {
      name: '',
      branch: '',
      contactPerson: '',
      phone: '',
      email: ''
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('bank_')) {
      const field = name.split('_')[1];
      setFormData(prev => ({
        ...prev,
        bankDetails: { ...prev.bankDetails, [field]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Clean payload
      const payload = {
        ...formData,
        reservePrice: Number(formData.reservePrice),
        emdAmount: Number(formData.emdAmount),
        bidIncrement: Number(formData.bidIncrement),
        startTime: new Date(formData.startTime).toISOString(),
        endTime: new Date(formData.endTime).toISOString()
      };
      
      const res = await auctionAPI.create(payload);
      if (res.data?.data?._id) {
        router.push(`/auction/${res.data.data._id}`);
      } else {
        router.push('/auction');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to create auction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-800/50 min-h-screen pt-32 pb-20">
      <Head>
        <title>Create Auction | Reality Snap</title>
      </Head>

      <div className="max-w-3xl mx-auto px-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Create New Auction</h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">Post a new bank or DRT auction property.</p>

          {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 font-medium">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800/50 pb-2">Basic Info</h2>
              
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Property ID *</label>
                <input required type="text" name="property" value={formData.property} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-500" placeholder="Enter existing property ID" />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Auctions must be attached to an existing property listing.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Auction Type</label>
                  <select name="auctionType" value={formData.auctionType} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-500">
                    <option value="bank">Bank</option>
                    <option value="drt">DRT</option>
                    <option value="private">Private</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Status</label>
                  <select name="status" value={formData.status} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-500">
                    <option value="upcoming">Upcoming</option>
                    <option value="live">Live</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800/50 pb-2">Pricing & Timing</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Reserve Price (₹) *</label>
                  <input required type="number" name="reservePrice" value={formData.reservePrice} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">EMD Amount (₹) *</label>
                  <input required type="number" name="emdAmount" value={formData.emdAmount} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Bid Increment (₹) *</label>
                  <input required type="number" name="bidIncrement" value={formData.bidIncrement} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Start Time *</label>
                  <input required type="datetime-local" name="startTime" value={formData.startTime} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">End Time *</label>
                  <input required type="datetime-local" name="endTime" value={formData.endTime} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3" />
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800/50 pb-2">Bank Details</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Bank Name *</label>
                  <input required type="text" name="bank_name" value={formData.bankDetails.name} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3" placeholder="e.g. State Bank of India" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Branch</label>
                  <input type="text" name="bank_branch" value={formData.bankDetails.branch} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3" placeholder="e.g. Secunderabad" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Contact Person</label>
                  <input type="text" name="bank_contactPerson" value={formData.bankDetails.contactPerson} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Phone</label>
                  <input type="text" name="bank_phone" value={formData.bankDetails.phone} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Email</label>
                  <input type="email" name="bank_email" value={formData.bankDetails.email} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3" />
                </div>
              </div>
            </div>

            <div className="pt-8">
              <button disabled={loading} type="submit" className="w-full bg-brand-600 text-white font-bold text-lg rounded-xl py-4 hover:bg-brand-700 transition-colors disabled:opacity-50">
                {loading ? 'Creating Auction...' : 'Create Auction Listing'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
