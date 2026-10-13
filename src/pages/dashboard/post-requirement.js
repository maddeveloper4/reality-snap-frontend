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
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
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
    if (isEditing) {
      const fetchReq = async () => {
        try {
          const res = await requirementAPI.getMy();
          const reqItem = res.data?.data?.requirements?.find(r => r._id === router.query.id);
          if (reqItem) {
            setForm({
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
        budgetMin: form.budgetMin ? Number(form.budgetMin) : undefined,
        budgetMax: form.budgetMax ? Number(form.budgetMax) : undefined,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
        localities: form.localities ? form.localities.split(',').map(s => s.trim()).filter(Boolean) : [],
      };

      await requirementAPI.create(payload);
      toast.success('Requirement posted successfully!');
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
          <h1 className="text-2xl font-bold text-slate-900">Post your Property Requirement</h1>
          <p className="text-slate-500 mt-2">Let top agents and builders know what you're looking for, and they'll pitch properties directly to your inbox.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Property Type */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700">Property Type *</label>
              <select name="propertyType" value={form.propertyType} onChange={handleChange} className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:border-brand-500 transition-colors" required>
                <option value="">Select type...</option>
                {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* City */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700">City *</label>
              <select name="city" value={form.city} onChange={handleChange} className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:border-brand-500 transition-colors" required>
                <option value="">Select city...</option>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Localities */}
            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Preferred Localities</label>
              <input type="text" name="localities" value={form.localities} onChange={handleChange} placeholder="e.g. Gachibowli, Kondapur, Jubilee Hills" className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:border-brand-500 transition-colors" />
              <p className="text-xs text-slate-500">Comma separated</p>
            </div>

            {/* Budget Min */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700">Min Budget (₹)</label>
              <input type="number" name="budgetMin" value={form.budgetMin} onChange={handleChange} placeholder="e.g. 5000000" className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:border-brand-500 transition-colors" />
            </div>

            {/* Budget Max */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700">Max Budget (₹)</label>
              <input type="number" name="budgetMax" value={form.budgetMax} onChange={handleChange} placeholder="e.g. 15000000" className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:border-brand-500 transition-colors" />
            </div>

            {/* Bedrooms */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700">Bedrooms</label>
              <input type="number" name="bedrooms" value={form.bedrooms} onChange={handleChange} placeholder="e.g. 3" className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:border-brand-500 transition-colors" />
            </div>

            {/* Bathrooms */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-700">Bathrooms</label>
              <input type="number" name="bathrooms" value={form.bathrooms} onChange={handleChange} placeholder="e.g. 3" className="h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:border-brand-500 transition-colors" />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Additional Details</label>
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="e.g. Need a property facing East, preferably in a gated community with a swimming pool..." className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:border-brand-500 transition-colors min-h-[120px] resize-none" />
            </div>
          </div>

          <div className="flex items-center justify-end border-t border-slate-100 pt-6 gap-4">
            <button
              type="button"
              onClick={() => router.push('/dashboard/buyer-requirements')}
              className="px-6 h-12 rounded-xl font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-8 h-12 bg-brand-600 text-white rounded-xl font-semibold flex items-center justify-center transition-all hover:bg-brand-700 shadow-md hover:shadow-lg ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {loading ? (isEditing ? 'Updating...' : 'Posting...') : (isEditing ? 'Update Requirement' : 'Post Requirement')}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
