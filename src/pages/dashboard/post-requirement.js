import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { requirementAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';


const CITIES = ['Hyderabad', 'Bangalore', 'Chennai', 'Mumbai', 'Delhi NCR', 'Pune'];
const PROPERTY_TYPES = ['Apartment', 'Villa', 'Builder Floor', 'Independent House', 'Plot', 'Commercial Office', 'Retail Space'];

export default function PostRequirementPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    purpose: 'buy', // 'buy' | 'rent' | 'sell'
    propertyType: '',
    city: '',
    localities: '',
    budgetMin: '',
    budgetMax: '',
    bedrooms: '',
    bathrooms: '',
    description: '',
  });

  const isEditing = !!router.query.id;

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/auth/login?redirect=${encodeURIComponent(router.asPath || '/dashboard/post-requirement')}`);
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!isEditing && router.isReady && router.query.purpose) {
      const p = String(router.query.purpose).toLowerCase();
      if (['buy', 'rent', 'sell'].includes(p)) {
        setForm((prev) => ({ ...prev, purpose: p }));
      }
    }
  }, [isEditing, router.isReady, router.query.purpose]);

  useEffect(() => {
    if (isEditing) {
      const fetchReq = async () => {
        try {
          const res = await requirementAPI.getMy();
          const reqItem = res.data?.data?.requirements?.find(r => r._id === router.query.id);
          if (reqItem) {
            setForm({
              purpose: reqItem.purpose || (reqItem.description?.includes('[Purpose: SELL]') ? 'sell' : reqItem.description?.includes('[Purpose: RENT]') ? 'rent' : 'buy'),
              propertyType: reqItem.propertyType || '',
              city: reqItem.city || '',
              localities: reqItem.localities?.join(', ') || '',
              budgetMin: reqItem.budgetMin || '',
              budgetMax: reqItem.budgetMax || '',
              bedrooms: reqItem.bedrooms || '',
              bathrooms: reqItem.bathrooms || '',
              description: reqItem.description || '',
            });
          }
        } catch (err) {
          toast.error('Failed to load requirement details');
        }
      };
      fetchReq();
    }
  }, [isEditing, router.query.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.propertyType || !form.city) {
      return toast.error('Property Type and City are required');
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        purpose: form.purpose,
        description: `[Purpose: ${form.purpose.toUpperCase()}] ${form.description || ''}`.trim(),
        budgetMin: form.budgetMin ? Number(form.budgetMin) : undefined,
        budgetMax: form.budgetMax ? Number(form.budgetMax) : undefined,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
        localities: form.localities ? form.localities.split(',').map(s => s.trim()).filter(Boolean) : [],
      };

      await requirementAPI.create(payload);
      toast.success(
        form.purpose === 'sell'
          ? 'Property to sell posted successfully!'
          : 'Requirement posted successfully!'
      );
      router.push('/dashboard/buyer-requirements');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post requirement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Post a Requirement | Realto Dashboard</title>
      </Head>
      <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Post your Property Requirement</h1>
          <p className="text-slate-500 dark:text-[#8E9B96] mt-2">Let top agents and builders know what you're looking for, and they'll pitch properties directly to your inbox.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-[#14223A] rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 dark:border-white/5">
          {/* Purpose Selection */}
          <div className="mb-6">
            <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] block mb-2">1. I am looking to</label>
            <div className="grid grid-cols-3 gap-3 max-w-md">
              {[
                { id: 'buy', label: 'Buy Property' },
                { id: 'rent', label: 'Rent Property' },
                { id: 'sell', label: 'Sell Property' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, purpose: item.id }))}
                  className={`py-2.5 px-3 rounded-xl text-sm font-bold border transition-all text-center ${
                    form.purpose === item.id
                      ? 'bg-[#0E9B00] text-white border-[#0E9B00] shadow-sm'
                      : 'bg-slate-50 dark:bg-[#101D33] text-slate-700 dark:text-[#B4BFBA] border-slate-200 dark:border-white/10 hover:border-[#0E9B00]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Property Type */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">Property Type *</label>
              <select name="propertyType" value={form.propertyType} onChange={handleChange} className="h-12 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-[#F5F7F6] outline-none focus:border-[#0E9B00] transition-colors" required>
                <option value="">Select type...</option>
                {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* City */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">
                {form.purpose === 'sell' ? 'Property City *' : 'City *'}
              </label>
              <select name="city" value={form.city} onChange={handleChange} className="h-12 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-[#F5F7F6] outline-none focus:border-[#0E9B00] transition-colors" required>
                <option value="">Select city...</option>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Localities */}
            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">
                {form.purpose === 'sell' ? 'Locality / Area' : 'Preferred Localities'}
              </label>
              <input type="text" name="localities" value={form.localities} onChange={handleChange} placeholder={form.purpose === 'sell' ? 'e.g. Kokapet, Financial District' : 'e.g. Gachibowli, Kondapur, Jubilee Hills'} className="h-12 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-[#F5F7F6] outline-none focus:border-[#0E9B00] transition-colors" />
              <p className="text-xs text-slate-500 dark:text-[#8E9B96]">Comma separated</p>
            </div>

            {/* Budget Min */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">
                {form.purpose === 'sell' ? 'Min Expected Price (₹)' : form.purpose === 'rent' ? 'Min Rent (₹/mo)' : 'Min Budget (₹)'}
              </label>
              <input type="number" name="budgetMin" value={form.budgetMin} onChange={handleChange} placeholder={form.purpose === 'rent' ? 'e.g. 25000' : 'e.g. 5000000'} className="h-12 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-[#F5F7F6] outline-none focus:border-[#0E9B00] transition-colors" />
            </div>

            {/* Budget Max */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">
                {form.purpose === 'sell' ? 'Target Asking Price (₹)' : form.purpose === 'rent' ? 'Max Rent (₹/mo)' : 'Max Budget (₹)'}
              </label>
              <input type="number" name="budgetMax" value={form.budgetMax} onChange={handleChange} placeholder={form.purpose === 'rent' ? 'e.g. 50000' : 'e.g. 15000000'} className="h-12 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-[#F5F7F6] outline-none focus:border-[#0E9B00] transition-colors" />
            </div>

            {/* Bedrooms */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">Bedrooms</label>
              <input type="number" name="bedrooms" value={form.bedrooms} onChange={handleChange} placeholder="e.g. 3" className="h-12 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-[#F5F7F6] outline-none focus:border-[#0E9B00] transition-colors" />
            </div>

            {/* Bathrooms */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">Bathrooms</label>
              <input type="number" name="bathrooms" value={form.bathrooms} onChange={handleChange} placeholder="e.g. 3" className="h-12 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-[#F5F7F6] outline-none focus:border-[#0E9B00] transition-colors" />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">
                {form.purpose === 'sell' ? 'Property Highlights & Details' : 'Additional Details'}
              </label>
              <textarea name="description" value={form.description} onChange={handleChange} placeholder={form.purpose === 'sell' ? 'e.g. Ready to move 3 BHK, 1850 sq.ft, East facing, OC available, gated community...' : 'e.g. Need a property facing East, preferably in a gated community with a swimming pool...'} className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-[#F5F7F6] outline-none focus:border-[#0E9B00] transition-colors min-h-[120px] resize-none" />
            </div>
          </div>

          <div className="flex items-center justify-end border-t border-slate-100 dark:border-white/5 pt-6 gap-4">
            <button
              type="button"
              onClick={() => router.push('/dashboard/buyer-requirements')}
              className="px-6 h-12 rounded-xl font-semibold border border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#B4BFBA] hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-8 h-12 bg-[#0E9B00] hover:bg-[#0c8500] text-white rounded-xl font-semibold flex items-center justify-center transition-all shadow-md hover:shadow-lg ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {loading ? (isEditing ? 'Updating...' : 'Posting...') : (isEditing ? 'Update Requirement' : form.purpose === 'sell' ? 'Post Property to Sell' : 'Post Requirement')}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
