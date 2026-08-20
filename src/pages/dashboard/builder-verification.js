import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import Navbar from '@/components/layout/Navbar';
import { builderAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiBriefcase } from 'react-icons/fi';

export default function BuilderVerificationPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState({
    name: '',
    establishedYear: '',
    city: '',
    description: '',
    contactEmail: '',
    contactPhone: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) router.replace('/auth/login?redirect=/dashboard/builder-verification');
    else if (user.role !== 'builder') router.replace('/dashboard');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || user.role !== 'builder') return;
    // Check if the builder profile already exists
    builderAPI.getMyProfile()
      .then(({ data }) => {
        if (data.data) {
          setHasProfile(true);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const payload = {
        ...form,
        establishedYear: Number(form.establishedYear),
        owner: user._id
      };
      
      await builderAPI.create(payload);
      setHasProfile(true);
      toast.success('Builder profile submitted successfully!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
        <DashboardSidebar />
        
        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-slate-800">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Builder Profile Setup</h1>
            <p className="text-slate-600 dark:text-slate-400 mb-8">Set up your developer profile to list new residential and commercial projects.</p>
            
            {hasProfile ? (
              <div className="border border-emerald-200 bg-emerald-50 text-emerald-900 p-6 rounded-xl flex items-start gap-4">
                <FiCheckCircle size={24} className="text-emerald-500 mt-1" />
                <div>
                  <h3 className="font-bold text-lg mb-1">Profile Submitted</h3>
                  <p className="text-sm opacity-90">Your builder profile is active. You can now start adding your new projects to the platform.</p>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-700">
                  <div className="w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center text-brand-600">
                    <FiBriefcase size={24} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Developer Details</h2>
                    <p className="text-sm text-slate-500">Provide your company's credentials and history.</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Company / Builder Name</label>
                    <input 
                      type="text" 
                      required
                      value={form.name} 
                      onChange={e => setForm({...form, name: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                      placeholder="e.g. Prestige Group"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Established Year</label>
                      <input 
                        type="number" 
                        required
                        min="1800"
                        max={new Date().getFullYear()}
                        value={form.establishedYear} 
                        onChange={e => setForm({...form, establishedYear: e.target.value})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                        placeholder="e.g. 1986"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Headquarters City</label>
                      <input 
                        type="text" 
                        required
                        value={form.city} 
                        onChange={e => setForm({...form, city: e.target.value})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                        placeholder="e.g. Bengaluru"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Contact Email</label>
                      <input 
                        type="email" 
                        required
                        value={form.contactEmail} 
                        onChange={e => setForm({...form, contactEmail: e.target.value})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                        placeholder="e.g. sales@prestige.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Contact Phone</label>
                      <input 
                        type="text" 
                        required
                        value={form.contactPhone} 
                        onChange={e => setForm({...form, contactPhone: e.target.value})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                        placeholder="e.g. +91 9999900000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Company Description</label>
                    <textarea 
                      required
                      value={form.description} 
                      onChange={e => setForm({...form, description: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-slate-900 dark:border-slate-700 dark:text-white min-h-[120px]"
                      placeholder="Briefly describe your company's history, values, and types of projects..."
                    />
                  </div>

                  <div className="pt-4">
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="w-full bg-brand-600 text-white font-bold py-3.5 rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50 flex justify-center"
                    >
                      {submitting ? 'Submitting...' : 'Submit Profile Setup'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
