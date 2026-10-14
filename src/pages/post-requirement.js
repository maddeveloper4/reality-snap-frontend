import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  Building2, 
  MapPin, 
  IndianRupee, 
  Bed, 
  Bath, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles, 
  Send, 
  ArrowRight, 
  Clock, 
  UserCheck 
} from 'lucide-react';
import { requirementAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { createRequirementSchema } from '@/validation/requirement.schema';
import { validatePayload } from '@/validation/validate';

const CITIES = ['Hyderabad', 'Bangalore', 'Chennai', 'Mumbai', 'Delhi NCR', 'Pune'];

const PROPERTY_TYPES = [
  'Apartment', 
  'Villa', 
  'Builder Floor', 
  'Independent House', 
  'Plot', 
  'Commercial Office', 
  'Retail Space'
];

const POPULAR_LOCALITIES = [
  'Gachibowli',
  'Hitec City',
  'Madhapur',
  'Kondapur',
  'Kokapet',
  'Financial District',
  'Tellapur',
  'Jubilee Hills'
];

const BEDROOM_OPTIONS = ['1', '2', '3', '4', '5+'];

export default function PublicPostRequirementPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedId, setSubmittedId] = useState('');

  const [form, setForm] = useState({
    purpose: 'buy', // 'buy' | 'rent' | 'sell'
    propertyType: 'Apartment',
    city: 'Hyderabad',
    localities: '',
    budgetMin: '',
    budgetMax: '',
    bedrooms: '3',
    bathrooms: '2',
    description: '',
    guestName: '',
    guestEmail: '',
    guestPhone: '',
  });

  // Guard route for authenticated users
  useEffect(() => {
    if (!authLoading && !user) {
      const destination = router.asPath || '/post-requirement';
      router.replace(`/auth/login?redirect=${encodeURIComponent(destination)}`);
    }
  }, [authLoading, user, router]);

  // Sync purpose from URL query param (e.g. ?purpose=sell)
  useEffect(() => {
    if (router.isReady && router.query.purpose) {
      const p = String(router.query.purpose).toLowerCase();
      if (['buy', 'rent', 'sell'].includes(p)) {
        setForm((prev) => ({ ...prev, purpose: p }));
      }
    }
  }, [router.isReady, router.query.purpose]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        guestName: user.name || '',
        guestEmail: user.email || '',
        guestPhone: user.phone || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocalityChip = (loc) => {
    const current = form.localities
      ? form.localities.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    if (!current.includes(loc)) {
      const updated = [...current, loc].join(', ');
      setForm((prev) => ({ ...prev, localities: updated }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.propertyType || !form.city) {
      return toast.error('Property Type and City are required');
    }

    if (!user && (!form.guestName || !form.guestPhone)) {
      return toast.error('Please provide your name and phone number so verified agents can reach you');
    }

    setLoading(true);
    try {
      const payload = {
        purpose: form.purpose,
        propertyType: form.propertyType,
        city: form.city,
        budgetMin: form.budgetMin ? Number(form.budgetMin) : undefined,
        budgetMax: form.budgetMax ? Number(form.budgetMax) : undefined,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
        localities: form.localities ? form.localities.split(',').map((s) => s.trim()).filter(Boolean) : [],
        description: `[Purpose: ${form.purpose.toUpperCase()}] ${form.description || ''}`.trim(),
        guestName: !user ? form.guestName : undefined,
        guestEmail: !user ? form.guestEmail : undefined,
        guestPhone: !user ? form.guestPhone : undefined,
      };

      const validation = validatePayload(createRequirementSchema, payload);
      if (!validation.success) {
        setLoading(false);
        return;
      }

      let res;
      if (user) {
        res = await requirementAPI.create(payload);
        toast.success(
          form.purpose === 'sell'
            ? 'Property to sell posted successfully!'
            : 'Requirement posted successfully!'
        );
        router.push('/dashboard/buyer-requirements');
        return;
      } else {
        res = await requirementAPI.createPublic(payload);
        setSubmittedId(res.data?.data?._id || 'REQ-' + Math.floor(100000 + Math.random() * 900000));
        setSubmitted(true);
        toast.success('Requirement posted! Verified partners are being alerted.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post requirement. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0B162B] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full border-4 border-[#0E9B00]/20 border-t-[#0E9B00] animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-600 dark:text-[#B4BFBA]">
          {authLoading ? 'Verifying session...' : 'Redirecting to sign in...'}
        </p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Post Property Requirement | Reality Snap</title>
        <meta 
          name="description" 
          content="Tell verified agents and builders what you're looking for. Get matched with tailor-made properties in Hyderabad and major metro corridors." 
        />
      </Head>

      <div className="min-h-screen bg-slate-50 dark:bg-[#0B162B] text-slate-900 dark:text-[#F5F7F6]">
        {/* Hero Section */}
        <div className="relative bg-gradient-to-b from-[#0E9B00]/10 via-[#0B162B]/50 to-transparent dark:from-[#0E9B00]/15 dark:via-[#0B162B] border-b border-slate-200 dark:border-white/5 py-12 md:py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0E9B00]/10 border border-[#0E9B00]/20 text-[#0E9B00] text-xs font-bold uppercase tracking-wider mb-4">
              <Sparkles size={14} />
              {form.purpose === 'sell' ? 'Free Owner & Seller Concierge' : 'Free Buyer & Tenant Concierge'}
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
              Post Your Property Requirement
            </h1>
            <p className="max-w-2xl mx-auto text-base md:text-lg text-slate-600 dark:text-[#B4BFBA]">
              {form.purpose === 'sell'
                ? "Selling your property? Let verified local agents and serious buyers pitch offers or connect directly with no upfront brokerage fees."
                : "Can't find what you're looking for? Let verified local agents and builders pitch properties that match your exact budget and micro-market preferences."}
            </p>

            {/* Trust Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mt-8">
              <div className="flex items-center justify-center sm:justify-start gap-2.5 p-3 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-sm">
                <CheckCircle2 size={18} className="text-[#0E9B00] shrink-0" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {form.purpose === 'sell' ? '100% Free for Sellers' : '100% Free for Buyers'}
                </span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2.5 p-3 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-sm">
                <ShieldCheck size={18} className="text-[#0E9B00] shrink-0" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Verified Agents & Buyers</span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2.5 p-3 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-sm">
                <Clock size={18} className="text-[#0E9B00] shrink-0" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Fast 24h Pitch Turnaround</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          {submitted ? (
            <div className="bg-white dark:bg-[#14223A] rounded-3xl p-8 md:p-12 shadow-xl border border-slate-200 dark:border-white/10 text-center animate-fade-in">
              <div className="w-16 h-16 bg-[#0E9B00]/10 text-[#0E9B00] rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={36} />
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
                {form.purpose === 'sell' ? 'Property Requirement Submitted!' : 'Requirement Submitted Successfully!'}
              </h2>
              <p className="text-slate-600 dark:text-[#B4BFBA] max-w-lg mx-auto mb-6 text-sm md:text-base">
                {form.purpose === 'sell'
                  ? 'Your property details have been registered on our verified network. Matched local agents and verified buyers will review and connect with you.'
                  : 'Your requirement has been listed on our verified partner network. Agents matching your preferred localities will review it and send direct proposals.'}
              </p>
              
              <div className="inline-block bg-slate-100 dark:bg-white/5 px-4 py-2 rounded-xl text-xs font-mono text-slate-700 dark:text-slate-300 mb-8 border border-slate-200 dark:border-white/10">
                Reference ID: <span className="font-bold text-[#0E9B00]">{submittedId}</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/auth/register"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#0E9B00] hover:bg-[#0c8500] text-white font-semibold text-sm transition-all shadow-md inline-flex items-center justify-center gap-2"
                >
                  <UserCheck size={16} />
                  Create Free Account to Track Pitches
                </Link>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      purpose: 'buy',
                      propertyType: 'Apartment',
                      city: 'Hyderabad',
                      localities: '',
                      budgetMin: '',
                      budgetMax: '',
                      bedrooms: '3',
                      bathrooms: '2',
                      description: '',
                      guestName: '',
                      guestEmail: '',
                      guestPhone: '',
                    });
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 font-semibold text-sm transition-all inline-flex items-center justify-center"
                >
                  Post Another Requirement
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white dark:bg-[#14223A] rounded-3xl p-6 sm:p-8 md:p-10 shadow-xl border border-slate-200 dark:border-white/10 space-y-8">
              {/* Step 1: Purpose & Property Type */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#B4BFBA] mb-3">
                  1. I am looking to
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mb-4">
                  {[
                    { id: 'buy', label: 'Buy Property' },
                    { id: 'rent', label: 'Rent Property' },
                    { id: 'sell', label: 'Sell Property' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, purpose: item.id }))}
                      className={`py-3 px-4 rounded-xl text-sm font-bold capitalize transition-all border text-center ${
                        form.purpose === item.id
                          ? 'bg-[#0E9B00] text-white border-[#0E9B00] shadow-sm ring-2 ring-[#0E9B00]/20'
                          : 'bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-[#0E9B00]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {form.purpose === 'sell' && (
                  <div className="mb-6 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs animate-fade-in">
                    <div>
                      <span className="font-bold">Have photos & ready to publish directly?</span> List your property on the public marketplace.
                    </div>
                    <Link
                      href="/dashboard/create-listing"
                      className="inline-flex items-center gap-1 font-bold text-[#0E9B00] hover:underline shrink-0"
                    >
                      <span>Create Listing</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                )}

                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#B4BFBA] mb-3">
                  Property Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {PROPERTY_TYPES.map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, propertyType: pt }))}
                      className={`p-3 rounded-xl text-xs sm:text-sm font-semibold transition-all border text-left flex items-center justify-between ${
                        form.propertyType === pt
                          ? 'bg-[#0E9B00]/10 border-[#0E9B00] text-[#0E9B00] dark:bg-[#0E9B00]/20'
                          : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      <span>{pt}</span>
                      {form.propertyType === pt && <CheckCircle2 size={14} className="text-[#0E9B00]" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Location & Preferred Areas */}
              <div className="pt-6 border-t border-slate-200 dark:border-white/10">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#B4BFBA] mb-3">
                  {form.purpose === 'sell' ? '2. Property Location & City' : '2. Location Preferences'}
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {form.purpose === 'sell' ? 'Property City *' : 'Target City *'}
                    </label>
                    <select
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[#0E9B00] text-sm font-medium"
                      required
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c} className="dark:bg-[#14223A] text-slate-900 dark:text-white">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {form.purpose === 'sell' ? 'Locality / Area' : 'Preferred Localities (comma-separated)'}
                    </label>
                    <input
                      type="text"
                      name="localities"
                      value={form.localities}
                      onChange={handleChange}
                      placeholder={form.purpose === 'sell' ? 'e.g. Kokapet, Financial District' : 'e.g. Gachibowli, Kokapet, Kondapur'}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[#0E9B00] text-sm"
                    />
                  </div>
                </div>

                {/* Popular locality chips */}
                <div>
                  <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mb-2 font-medium">
                    {form.purpose === 'sell' ? 'Quick Add Locality:' : 'Quick Add Hyderabad Tech Corridors:'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_LOCALITIES.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => handleLocalityChip(loc)}
                        className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-[#0E9B00]/10 hover:text-[#0E9B00] border border-slate-200 dark:border-white/10 transition-colors"
                      >
                        + {loc}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step 3: Budget & Bedrooms */}
              <div className="pt-6 border-t border-slate-200 dark:border-white/10">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#B4BFBA] mb-3">
                  {form.purpose === 'sell'
                    ? '3. Expected Selling Price & Layout'
                    : form.purpose === 'rent'
                    ? '3. Rental Budget & Layout'
                    : '3. Budget & Layout'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {form.purpose === 'sell'
                        ? 'Min Expected Price (₹)'
                        : form.purpose === 'rent'
                        ? 'Min Rent (₹/mo)'
                        : 'Min Budget (₹)'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-3.5 text-slate-400 text-sm">₹</span>
                      <input
                        type="number"
                        name="budgetMin"
                        value={form.budgetMin}
                        onChange={handleChange}
                        placeholder={form.purpose === 'rent' ? 'e.g. 25000' : 'e.g. 8000000 (80 Lakhs)'}
                        className="w-full pl-8 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[#0E9B00] text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {form.purpose === 'sell'
                        ? 'Target Asking Price (₹)'
                        : form.purpose === 'rent'
                        ? 'Max Rent (₹/mo)'
                        : 'Max Budget (₹)'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-3.5 text-slate-400 text-sm">₹</span>
                      <input
                        type="number"
                        name="budgetMax"
                        value={form.budgetMax}
                        onChange={handleChange}
                        placeholder={form.purpose === 'rent' ? 'e.g. 45000' : 'e.g. 15000000 (1.5 Cr)'}
                        className="w-full pl-8 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[#0E9B00] text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Bedrooms (BHK)
                    </label>
                    <div className="flex gap-2">
                      {BEDROOM_OPTIONS.map((bhk) => (
                        <button
                          key={bhk}
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, bedrooms: bhk.replace('+', '') }))}
                          className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            form.bedrooms === bhk.replace('+', '')
                              ? 'bg-[#0E9B00] text-white border-[#0E9B00]'
                              : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {bhk} BHK
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Bathrooms
                    </label>
                    <div className="flex gap-2">
                      {['1', '2', '3', '4+'].map((bath) => (
                        <button
                          key={bath}
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, bathrooms: bath.replace('+', '') }))}
                          className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            form.bathrooms === bath.replace('+', '')
                              ? 'bg-[#0E9B00] text-white border-[#0E9B00]'
                              : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {bath}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 4: Notes & Preferences */}
              <div className="pt-6 border-t border-slate-200 dark:border-white/10">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#B4BFBA] mb-2">
                  {form.purpose === 'sell'
                    ? '4. Property Highlights & USPs'
                    : '4. Specific Requirements or Amenities'}
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleChange}
                  placeholder={
                    form.purpose === 'sell'
                      ? 'e.g. Ready to move 3 BHK, 1850 sq.ft, East-facing, gated community with clubhouse, OC received, 2 car parking spaces, immediate settlement...'
                      : 'e.g. East-facing preferred, gated community with clubhouse, possession within 6 months, proximity to metro or international schools...'
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[#0E9B00] text-sm"
                />
              </div>

              {/* Step 5: Contact Details for Guest */}
              {!user && (
                <div className="pt-6 border-t border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02] p-5 rounded-2xl border">
                  <div className="flex items-center gap-2 mb-3">
                    <UserCheck size={18} className="text-[#0E9B00]" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      5. Your Contact Information
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mb-4">
                    {form.purpose === 'sell'
                      ? 'Your contact is only shared with verified buyers & agents interested in your property. No spam guaranteed.'
                      : 'Your contact is only shared with verified agents pitching suitable matching properties. No spam guaranteed.'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="guestName"
                        value={form.guestName}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[#0E9B00] text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="guestPhone"
                        value={form.guestPhone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[#0E9B00] text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="guestEmail"
                        value={form.guestEmail}
                        onChange={handleChange}
                        placeholder="john@example.com"
                        className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-[#0E9B00] text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Submit CTA */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-slate-500 dark:text-[#B4BFBA]">
                  By posting, you agree to Reality Snap's <Link href="/terms" className="underline hover:text-[#0E9B00]">Terms of Service</Link>.
                </p>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#0E9B00] hover:bg-[#0c8500] text-white font-bold text-sm transition-all shadow-md hover:shadow-lg disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  {loading ? (
                    'Submitting Requirement...'
                  ) : (
                    <>
                      <Send size={16} />
                      {form.purpose === 'sell'
                        ? 'Post Property to Sell'
                        : form.purpose === 'rent'
                        ? 'Post Rental Requirement'
                        : 'Post Requirement Now'}
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
