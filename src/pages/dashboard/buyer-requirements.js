import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { requirementAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

import { MapPin, Home, IndianRupee, BedDouble, Bath, Calendar, MessageSquare, Trash2, Edit2, MessageCircle, Plus } from 'lucide-react';
import { formatPrice } from '@/utils/cn';
import Link from 'next/link';

export default function BuyerRequirementsPage() {
  const { user } = useAuth();
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purposeFilter, setPurposeFilter] = useState('all');
  
  // Pitch Modal State
  const [pitchingTo, setPitchingTo] = useState(null);
  const [pitchMessage, setPitchMessage] = useState('');
  const [pitchPropertyId, setPitchPropertyId] = useState('');
  const [pitchLoading, setPitchLoading] = useState(false);

  useEffect(() => {
    if (user) fetchRequirements();
  }, [user]);

  const fetchRequirements = async () => {
    try {
      setLoading(true);
      const isBuyer = user?.role === 'buyer';
      const res = await (isBuyer ? requirementAPI.getMy() : requirementAPI.getAll());
      setRequirements(res.data?.data?.requirements || []);
    } catch (err) {
      toast.error('Failed to load requirements');
    } finally {
      setLoading(false);
    }
  };

  const getRequirementPurpose = (req) => {
    if (req.purpose) return req.purpose.toLowerCase();
    if (req.description?.includes('[Purpose: SELL]')) return 'sell';
    if (req.description?.includes('[Purpose: RENT]')) return 'rent';
    return 'buy';
  };

  const filteredRequirements = requirements.filter((req) => {
    if (purposeFilter === 'all') return true;
    return getRequirementPurpose(req) === purposeFilter;
  });

  const handlePitch = async (e) => {
    e.preventDefault();
    if (!pitchMessage.trim()) return toast.error('Message is required');
    
    setPitchLoading(true);
    try {
      await requirementAPI.pitch(pitchingTo._id, {
        message: pitchMessage,
        propertyId: pitchPropertyId || undefined
      });
      toast.success('Pitch sent to buyer via chat!');
      setPitchingTo(null);
      setPitchMessage('');
      setPitchPropertyId('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send pitch');
    } finally {
      setPitchLoading(false);
    }
  };

  const isBuyer = user?.role === 'buyer';

  const handleDeleteRequirement = async (id) => {
    if (!confirm('Are you sure you want to delete this requirement?')) return;
    try {
      await requirementAPI.delete(id);
      toast.success('Requirement deleted');
      setRequirements(requirements.filter(r => r._id !== id));
    } catch (err) {
      toast.error('Failed to delete requirement');
    }
  };

  return (
    <>
      <Head>
        <title>{isBuyer ? 'My Requirements' : 'Buyer Requirements Board'} | Realto Dashboard</title>
      </Head>
      <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{isBuyer ? 'My Requirements' : 'Buyer Requirements Board'}</h1>
            <p className="text-slate-500 dark:text-[#8E9B96] mt-2">
              {isBuyer ? 'Manage the property requirements you have posted.' : 'Browse active buyers looking for properties and pitch directly to their inbox.'}
            </p>
          </div>
          {isBuyer && (
            <div>
              <Link
                href="/dashboard/post-requirement"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0E9B00] hover:bg-[#0B7D00] text-white text-sm font-semibold rounded-xl shadow-sm transition-all hover:shadow-md cursor-pointer shrink-0"
              >
                <Plus size={18} />
                <span>Post Requirement</span>
              </Link>
            </div>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Requirements' },
            { id: 'buy', label: 'Buying' },
            { id: 'rent', label: 'Renting' },
            { id: 'sell', label: 'Selling' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPurposeFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                purposeFilter === tab.id
                  ? 'bg-[#0E9B00] text-white border-[#0E9B00] shadow-sm'
                  : 'bg-white dark:bg-[#14223A] text-slate-600 dark:text-[#B4BFBA] border-slate-200 dark:border-white/10 hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white dark:bg-[#14223A] rounded-2xl h-[280px] shadow-sm border border-slate-100 dark:border-white/5 animate-pulse"></div>
            ))}
          </div>
        ) : filteredRequirements.length === 0 ? (
          <div className="bg-white dark:bg-[#14223A] rounded-2xl p-12 text-center border border-slate-100 dark:border-white/5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6]">No requirements found</h3>
            <p className="text-slate-500 dark:text-[#8E9B96] mt-2 mb-6">There are currently no active requirements matching this view.</p>
            {isBuyer && (
              <Link
                href="/dashboard/post-requirement"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0E9B00] hover:bg-[#0B7D00] text-white text-sm font-semibold rounded-xl shadow-sm transition-all"
              >
                <Plus size={18} />
                <span>Post Requirement</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredRequirements.map((req) => {
              const reqPurpose = getRequirementPurpose(req);
              return (
              <div key={req._id} className="bg-white dark:bg-[#14223A] rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-white/5 flex flex-col relative overflow-hidden transition-all hover:shadow-md">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold">
                      {req.user?.name ? req.user.name[0].toUpperCase() : 'U'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] text-[15px]">{req.user?.name || (reqPurpose === 'sell' ? 'Anonymous Seller' : 'Anonymous Buyer')}</h3>
                      <p className="text-xs text-slate-500 dark:text-[#8E9B96] flex items-center gap-1">
                        <Calendar size={12} /> {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        reqPurpose === 'sell'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : reqPurpose === 'rent'
                          ? 'bg-purple-100 text-purple-800 border border-purple-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {reqPurpose === 'sell' ? 'For Sale' : reqPurpose === 'rent' ? 'For Rent' : 'Buying'}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${req.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                      {req.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-6 flex-1">
                  <div className="flex items-start gap-2">
                    <Home size={16} className="text-slate-400 mt-[2px]" />
                    <div className="flex flex-col">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Property</span>
                      <span className="text-sm font-medium text-slate-800 dark:text-[#F5F7F6]">{req.propertyType}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="text-slate-400 mt-[2px]" />
                    <div className="flex flex-col">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Location</span>
                      <span className="text-sm font-medium text-slate-800 dark:text-[#F5F7F6]">{req.city} {req.localities?.length > 0 && `(${req.localities.join(', ')})`}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <IndianRupee size={16} className="text-slate-400 mt-[2px]" />
                    <div className="flex flex-col">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        {reqPurpose === 'sell' ? 'Expected Price' : reqPurpose === 'rent' ? 'Rent Budget' : 'Budget'}
                      </span>
                      <span className="text-sm font-medium text-slate-800 dark:text-[#F5F7F6]">
                        {req.budgetMin ? formatPrice(req.budgetMin) : 'Any'} - {req.budgetMax ? formatPrice(req.budgetMax) : 'Any'}
                      </span>
                    </div>
                  </div>
                  {req.bedrooms && (
                    <div className="flex items-start gap-2">
                      <BedDouble size={16} className="text-slate-400 mt-[2px]" />
                      <div className="flex flex-col">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Beds</span>
                        <span className="text-sm font-medium text-slate-800 dark:text-[#F5F7F6]">{req.bedrooms} BHK</span>
                      </div>
                    </div>
                  )}
                  {req.bathrooms && (
                    <div className="flex items-start gap-2">
                      <Bath size={16} className="text-slate-400 mt-[2px]" />
                      <div className="flex flex-col">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Baths</span>
                        <span className="text-sm font-medium text-slate-800 dark:text-[#F5F7F6]">{req.bathrooms}</span>
                      </div>
                    </div>
                  )}
                </div>

                {req.description && (
                  <div className="mb-6 p-4 bg-slate-50 dark:bg-[#101D33] rounded-xl text-sm text-slate-600 dark:text-[#B4BFBA] whitespace-pre-wrap">
                    "{req.description}"
                  </div>
                )}

                {isBuyer && req.pitchCount > 0 && (
                  <Link href="/dashboard/chat" className="mb-6 block">
                    <div className="flex items-center justify-between p-3 bg-brand-50 border border-brand-100 rounded-xl hover:bg-brand-100 transition-colors cursor-pointer">
                      <div className="flex items-center gap-2 text-brand-600">
                        <MessageCircle size={18} />
                        <span className="font-semibold text-sm">{req.pitchCount} Responses received!</span>
                      </div>
                      <span className="text-xs font-medium text-brand-600 bg-white px-3 py-1 rounded-full shadow-sm">Check Chats</span>
                    </div>
                  </Link>
                )}

                {isBuyer && (
                  <div className="flex gap-2">
                    <Link href={`/dashboard/post-requirement?id=${req._id}`} className="flex-1 h-11 bg-slate-50 dark:bg-[#101D33] hover:bg-slate-100 dark:hover:bg-[#182744] text-slate-700 dark:text-[#F5F7F6] font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors">
                      <Edit2 size={18} /> Edit
                    </Link>
                    <button 
                      onClick={() => handleDeleteRequirement(req._id)}
                      className="flex-1 h-11 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 text-red-600 dark:text-red-400 font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <Trash2 size={18} /> Delete
                    </button>
                  </div>
                )}

                {!isBuyer && (
                  <button 
                    onClick={() => setPitchingTo(req)}
                    className="w-full h-11 bg-brand-50 hover:bg-brand-100 text-brand-600 font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageSquare size={18} /> {reqPurpose === 'sell' ? 'Connect with Seller' : 'Pitch Property'}
                  </button>
                )}
              </div>
            );
            })}
          </div>
        )}

        {/* Pitch Modal */}
        {pitchingTo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-[#14223A] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col border border-transparent dark:border-white/10">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-white/10 flex justify-between items-center bg-slate-50 dark:bg-[#101D33]">
                <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-lg">Pitch to {pitchingTo.user?.name}</h3>
                <button onClick={() => setPitchingTo(null)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full transition-colors">&times;</button>
              </div>
              <form onSubmit={handlePitch} className="p-6 flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">Property Link / ID (Optional)</label>
                  <input 
                    type="text" 
                    value={pitchPropertyId} 
                    onChange={e => setPitchPropertyId(e.target.value)} 
                    placeholder="Enter property ID from your listings"
                    className="h-11 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-[#F5F7F6] outline-none focus:border-brand-500 transition-colors text-sm" 
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-[#B4BFBA]">Introductory Message *</label>
                  <textarea 
                    value={pitchMessage} 
                    onChange={e => setPitchMessage(e.target.value)} 
                    placeholder={`Hi ${pitchingTo.user?.name.split(' ')[0]}, I have a great property that matches your criteria...`}
                    className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-[#F5F7F6] outline-none focus:border-brand-500 transition-colors min-h-[120px] resize-none text-sm" 
                    required
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setPitchingTo(null)} className="px-5 h-11 text-slate-500 dark:text-[#B4BFBA] font-semibold hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-colors">Cancel</button>
                  <button type="submit" disabled={pitchLoading} className={`px-6 h-11 bg-brand-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all hover:bg-brand-700 ${pitchLoading ? 'opacity-70 cursor-not-allowed' : ''}`}>
                    {pitchLoading ? 'Sending...' : 'Send Pitch'} <MessageSquare size={16} />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
