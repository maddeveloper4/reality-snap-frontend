import { CheckCircle, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import { agentAPI } from '@/services/api';
import toast from 'react-hot-toast';

export default function AgentVerificationPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState({
    agencyName: '',
    licenseNumber: '',
    experienceYears: '',
    city: '',
    operatingLocalities: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) router.replace('/auth/login?redirect=/dashboard/agent-verification');
    else if (user.role !== 'agent') router.replace('/dashboard');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || user.role !== 'agent') return;
    // Check if the agent profile already exists
    agentAPI.getAll({ user: user._id })
      .then(({ data }) => {
        if (data.data && data.data.length > 0) {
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
        experienceYears: Number(form.experienceYears),
        operatingLocalities: form.operatingLocalities.split(',').map(l => l.trim()).filter(l => l),
        user: user._id
      };

      await agentAPI.create(payload);
      setHasProfile(true);
      toast.success('Agent profile submitted successfully!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 dark:bg-[#14223A]/50 flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#14223A] flex flex-col">

      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">

        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-white/5">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-[#F5F7F6] mb-2">Agent Verification</h1>
            <p className="text-slate-600 dark:text-[#B4BFBA] mb-8">Complete your agent profile to list properties and accept leads.</p>

            {hasProfile ? (
              <div className="border border-emerald-200 bg-emerald-50 text-emerald-900 p-6 rounded-xl flex items-start gap-4">
                <CheckCircle size={24} className="text-emerald-500 mt-1" />
                <div>
                  <h3 className="font-bold text-lg mb-1">Profile Submitted</h3>
                  <p className="text-sm opacity-90">Your agent profile is active. You can now manage your listings and team from the dashboard.</p>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-white/5">
                  <div className="w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center text-brand-600">
                    <Shield size={24} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-[#F5F7F6]">Agent Profile Setup</h2>
                    <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Provide your agency and license details.</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                      Agency Name <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      required
                      value={form.agencyName} 
                      onChange={e => setForm({...form, agencyName: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                      placeholder="e.g. Prestige Estates"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                      Real Estate License Number (RERA) <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      required
                      value={form.licenseNumber} 
                      onChange={e => setForm({...form, licenseNumber: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                      placeholder="e.g. MAHARERA-A51900014298"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                        Years of Experience <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="number" 
                        required
                        min="0"
                        value={form.experienceYears} 
                        onChange={e => setForm({...form, experienceYears: e.target.value})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                        placeholder="e.g. 5"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                        Primary City <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        required
                        value={form.city} 
                        onChange={e => setForm({...form, city: e.target.value})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                        placeholder="e.g. Hyderabad"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                      Operating Localities <span className="text-red-500">*</span>
                    </label>
                    <textarea 
                      required
                      value={form.operatingLocalities} 
                      onChange={e => setForm({...form, operatingLocalities: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6] min-h-[100px]"
                      placeholder="Comma separated (e.g. Jubilee Hills, Banjara Hills, Madhapur)"
                    />
                  </div>

                  <div className="pt-4">
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="w-full bg-brand-600 text-white font-bold py-3.5 rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50 flex justify-center"
                    >
                      {submitting ? 'Submitting...' : 'Submit Profile for Verification'}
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
