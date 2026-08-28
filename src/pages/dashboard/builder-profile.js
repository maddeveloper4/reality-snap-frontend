import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';

import { builderAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiAward, FiCheckCircle } from 'react-icons/fi';

export default function BuilderProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [builder, setBuilder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAwardModal, setShowAwardModal] = useState(false);
  const [newAward, setNewAward] = useState({ title: '', issuedBy: '', year: new Date().getFullYear(), category: 'architecture', certificateUrl: '' });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/auth/login?redirect=/dashboard/builder-profile');
    } else if (user.role !== 'builder') {
      router.replace('/dashboard');
    } else {
      fetchProfile();
    }
  }, [authLoading, user, router]);

  const fetchProfile = async () => {
    try {
      const res = await builderAPI.getMyProfile();
      if (res.data.data) {
        setBuilder(res.data.data);
      } else {
        router.replace('/dashboard/builder-verification');
      }
    } catch (err) {
      if (err.response?.status === 404) {
        router.replace('/dashboard/builder-verification');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddAward = async (e) => {
    e.preventDefault();
    if (!builder?._id) return;
    try {
      await builderAPI.addAward(builder._id, {
        ...newAward,
        year: Number(newAward.year)
      });
      toast.success('Award added successfully');
      setShowAwardModal(false);
      setNewAward({ title: '', issuedBy: '', year: new Date().getFullYear(), category: 'architecture', certificateUrl: '' });
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add award');
    }
  };

  const handleRemoveAward = async (awardId) => {
    if (!window.confirm('Are you sure you want to remove this award?')) return;
    try {
      await builderAPI.removeAward(builder._id, awardId);
      toast.success('Award removed');
      fetchProfile();
    } catch (err) {
      toast.error('Failed to remove award');
    }
  };

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>;
  if (!builder) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">

        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-slate-800">
          <div className="max-w-4xl mx-auto">
            {/* Hero Section */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm mb-8">
              <div className="h-48 bg-slate-200 dark:bg-slate-700 relative">
                {builder.coverImage ? (
                  <img src={builder.coverImage} alt="Cover" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-brand-500 to-brand-700 opacity-20"></div>
                )}
              </div>
              <div className="px-8 pb-8 relative z-10">
                <div className="flex justify-between items-start">
                  <div className="flex gap-6 -mt-12 items-end">
                    <div className="w-24 h-24 rounded-xl bg-white dark:bg-slate-800 p-1 border-4 border-white dark:border-slate-800 shadow-lg shrink-0 overflow-hidden">
                      {builder.logo ? (
                        <img src={builder.logo} alt="Logo" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <div className="w-full h-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center rounded-lg text-2xl font-bold">
                          {builder.name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="pb-2">
                      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        {builder.name} 
                        {builder.isVerified && <FiCheckCircle className="text-brand-500 size-5" />}
                      </h1>
                      <p className="text-sm text-slate-500">{builder.city} • Est. {builder.establishedYear}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <button
                      onClick={() => router.push('/dashboard/builder-verification')}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-lg transition-colors"
                    >
                      Edit Profile
                    </button>
                  </div>
                </div>
                {builder.description && (
                  <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">About Company</h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{builder.description}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm mb-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Basic Information</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-500 mb-1">Company Name</label>
                  <p className="font-semibold text-slate-900 dark:text-white">{builder.name}</p>
                </div>
                <div>
                  <label className="block text-sm text-slate-500 mb-1">Established Year</label>
                  <p className="font-semibold text-slate-900 dark:text-white">{builder.establishedYear}</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FiAward className="text-brand-600" /> Awards & Accreditations
                  </h2>
                  <p className="text-sm text-slate-500">Highlight your achievements on your public profile</p>
                </div>
                <button
                  onClick={() => setShowAwardModal(true)}
                  className="bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <FiPlus /> Add Award
                </button>
              </div>

              {builder.awards?.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {builder.awards.map((award) => (
                    <div key={award._id} className="border border-slate-200 dark:border-slate-700 rounded-xl p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-slate-900 dark:text-white text-sm pr-4 leading-tight">{award.title}</h3>
                          {award.isVerified ? (
                            <span className="flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded shrink-0"><FiCheckCircle className="mr-1 size-3" /> Verified</span>
                          ) : (
                            <span className="text-[10px] font-bold text-yellow-700 bg-yellow-50 px-2 py-0.5 rounded shrink-0">Pending Review</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mb-1">Issued by: <span className="font-medium text-slate-700 dark:text-slate-300">{award.issuedBy}</span></p>
                        <p className="text-xs text-slate-500">Year: {award.year} • Category: <span className="capitalize">{award.category?.replace('_', ' ')}</span></p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                        <button onClick={() => handleRemoveAward(award._id)} className="text-red-500 hover:text-red-700 text-xs font-bold flex items-center gap-1 transition-colors">
                          <FiTrash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                  <p className="text-sm text-slate-500">No awards added yet.</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {showAwardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">Add New Award</h3>
            </div>

            <form onSubmit={handleAddAward} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Award Title</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-white"
                  value={newAward.title}
                  onChange={e => setNewAward({ ...newAward, title: e.target.value })}
                  placeholder="e.g. Excellence Award"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Issued By</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-white"
                  value={newAward.issuedBy}
                  onChange={e => setNewAward({ ...newAward, issuedBy: e.target.value })}
                  placeholder="e.g. Industry Association"
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Year</label>
                  <input
                    type="number"
                    required
                    min="1900"
                    max={new Date().getFullYear()}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-white"
                    value={newAward.year}
                    onChange={e => setNewAward({ ...newAward, year: e.target.value })}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Category</label>
                  <select
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-white"
                    value={newAward.category}
                    onChange={e => setNewAward({ ...newAward, category: e.target.value })}
                  >
                    <option value="architecture">Architecture</option>
                    <option value="sustainability">Sustainability</option>
                    <option value="innovation">Innovation</option>
                    <option value="safety">Safety</option>
                    <option value="luxury">Luxury</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowAwardModal(false)} className="flex-1 py-3 text-slate-600 dark:text-slate-400 font-bold text-sm bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-3 bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 rounded-xl transition-colors">
                  Add Award
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
