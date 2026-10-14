import { CheckCircle, Briefcase } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import { builderAPI, uploadAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { createBuilderSchema } from '@/validation/builder.schema';
import { validatePayload } from '@/validation/validate';

export default function BuilderVerificationPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState({
    name: '',
    establishedYear: '',
    city: '',
    description: '',
    contactEmail: '',
    contactPhone: '',
    website: '',
    totalProjects: 0,
    completedProjects: 0,
    ongoingProjects: 0,
    logo: null,
    coverImage: null
  });
  const [submitting, setSubmitting] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profileId, setProfileId] = useState(null);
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
          setProfileId(data.data._id);
          setForm({
            name: data.data.name || '',
            establishedYear: data.data.establishedYear || '',
            city: data.data.city || '',
            description: data.data.description || '',
            contactEmail: data.data.contactEmail || '',
            contactPhone: data.data.contactPhone || '',
            website: data.data.website || '',
            totalProjects: data.data.totalProjects || 0,
            completedProjects: data.data.completedProjects || 0,
            ongoingProjects: data.data.ongoingProjects || 0,
            logo: data.data.logo || null,
            coverImage: data.data.coverImage || null
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploadingLogo(true);
    try {
      const res = await uploadAPI.uploadProfileImage(formData);
      if (res.data.data?.[0]) {
        setForm(prev => ({ ...prev, logo: res.data.data[0] }));
        toast.success('Logo uploaded');
      }
    } catch (err) {
      toast.error('Failed to upload logo');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploadingCover(true);
    try {
      const res = await uploadAPI.uploadProfileImage(formData);
      if (res.data.data?.[0]) {
        setForm(prev => ({ ...prev, coverImage: res.data.data[0] }));
        toast.success('Cover image uploaded');
      }
    } catch (err) {
      toast.error('Failed to upload cover image');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      establishedYear: form.establishedYear ? Number(form.establishedYear) : undefined,
      owner: user._id
    };

    if (!payload.website) {
      delete payload.website;
    }

    if (payload.logo && typeof payload.logo === 'object') {
      payload.logo = payload.logo.url;
    }

    if (payload.coverImage && typeof payload.coverImage === 'object') {
      payload.coverImage = payload.coverImage.url;
    }

    const validation = validatePayload(createBuilderSchema, payload);
    if (!validation.success) return;

    setSubmitting(true);
    try {

      if (hasProfile && profileId) {
        await builderAPI.update(profileId, payload);
        toast.success('Builder profile updated successfully!');
        setIsEditing(false);
      } else {
        await builderAPI.create(payload);
        setHasProfile(true);
        toast.success('Builder profile submitted successfully!');
      }
      window.dispatchEvent(new Event('builderProfileUpdated'));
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
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-[#F5F7F6] mb-2">Builder Profile Setup</h1>
            <p className="text-slate-600 dark:text-[#B4BFBA] mb-8">Set up your developer profile to list new residential and commercial projects.</p>

            {hasProfile && !isEditing ? (
              <div className="border border-emerald-200 bg-emerald-50 text-emerald-900 p-6 rounded-xl flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <CheckCircle size={24} className="text-emerald-500 mt-1" />
                  <div>
                    <h3 className="font-bold text-lg mb-1">Profile Submitted</h3>
                    <p className="text-sm opacity-90">Your builder profile is active. You can now start adding your new projects to the platform.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-white dark:bg-[#14223A] text-emerald-700 font-bold text-sm rounded-lg border border-emerald-200 hover:bg-emerald-100 transition-colors whitespace-nowrap"
                >
                  Edit Profile
                </button>
              </div>
            ) : (
              <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-white/5">
                  <div className="w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center text-brand-600">
                    <Briefcase size={24} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-[#F5F7F6]">Developer Details</h2>
                    <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Provide your company's credentials and history.</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                      Company / Builder Name <span className="text-red-500 ml-1">*</span>
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                    </label>
                    <input 
                      type="text" 
                      required
                      value={form.name} 
                      onChange={e => setForm({...form, name: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                      placeholder="e.g. Prestige Group"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                        Established Year <span className="text-red-500 ml-1">*</span>
                        <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                      </label>
                      <input 
                        type="number" 
                        required
                        min="1800"
                        max={new Date().getFullYear()}
                        value={form.establishedYear} 
                        onChange={e => setForm({...form, establishedYear: e.target.value})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                        placeholder="e.g. 1986"
                      />
                    </div>
                    <div>
                      <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                        Headquarters City <span className="text-red-500 ml-1">*</span>
                        <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                      </label>
                      <input 
                        type="text" 
                        required
                        value={form.city} 
                        onChange={e => setForm({...form, city: e.target.value})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                        placeholder="e.g. Bengaluru"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                        Contact Email <span className="text-red-500 ml-1">*</span>
                        <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                      </label>
                      <input 
                        type="email" 
                        required
                        value={form.contactEmail} 
                        onChange={e => setForm({...form, contactEmail: e.target.value})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                        placeholder="e.g. sales@prestige.com"
                      />
                    </div>
                    <div>
                      <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                        Contact Phone <span className="text-red-500 ml-1">*</span>
                        <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                      </label>
                      <input 
                        type="text" 
                        required
                        value={form.contactPhone} 
                        onChange={e => setForm({...form, contactPhone: e.target.value})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                        placeholder="e.g. +91 9999900000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                      Website (Optional)
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                    </label>
                    <input 
                      type="url" 
                      value={form.website} 
                      onChange={e => setForm({...form, website: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                      placeholder="e.g. https://www.prestigegroup.com"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Total Projects <span className="text-red-500">*</span></label>
                      <input 
                        type="number" 
                        min="0"
                        value={form.totalProjects} 
                        onChange={e => setForm({...form, totalProjects: Number(e.target.value)})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Completed <span className="text-red-500">*</span></label>
                      <input 
                        type="number" 
                        min="0"
                        value={form.completedProjects} 
                        onChange={e => setForm({...form, completedProjects: Number(e.target.value)})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Ongoing <span className="text-red-500">*</span></label>
                      <input 
                        type="number" 
                        min="0"
                        value={form.ongoingProjects} 
                        onChange={e => setForm({...form, ongoingProjects: Number(e.target.value)})} 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                        Company Logo <span className="text-red-500 ml-1">*</span>
                        <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                      </label>
                      <div className="flex items-center gap-4">
                        {form.logo && (
                          <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 dark:border-white/5 relative shrink-0">
                            <img src={form.logo.url || form.logo} alt="Logo" className="w-full h-full object-cover" />
                            <button 
                              type="button"
                              onClick={() => setForm({...form, logo: null})}
                              className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl-lg text-[10px]"
                            >
                              ×
                            </button>
                          </div>
                        )}
                        <label className="px-4 py-2 border border-slate-200 dark:border-white/5 rounded-lg text-sm font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0 dark:bg-[var(--rt-bg-page)]">
                          {uploadingLogo ? 'Uploading...' : form.logo ? 'Change Logo' : 'Upload Logo'}
                          <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} disabled={uploadingLogo} />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                        Company Banner <span className="text-red-500 ml-1">*</span>
                        <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                      </label>
                      <div className="flex items-center gap-4">
                        {form.coverImage && (
                          <div className="w-32 h-16 rounded-lg overflow-hidden border border-slate-200 dark:border-white/5 relative shrink-0">
                            <img src={form.coverImage.url || form.coverImage} alt="Banner" className="w-full h-full object-cover" />
                            <button 
                              type="button"
                              onClick={() => setForm({...form, coverImage: null})}
                              className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl-lg text-[10px]"
                            >
                              ×
                            </button>
                          </div>
                        )}
                        <label className="px-4 py-2 border border-slate-200 dark:border-white/5 rounded-lg text-sm font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0 dark:bg-[var(--rt-bg-page)]">
                          {uploadingCover ? 'Uploading...' : form.coverImage ? 'Change Banner' : 'Upload Banner'}
                          <input type="file" className="hidden" accept="image/*" onChange={handleCoverUpload} disabled={uploadingCover} />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center text-sm font-semibold text-slate-700 dark:text-[#B4BFBA] mb-1.5">
                      Company Description
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                    </label>
                    <textarea 
                      required
                      value={form.description} 
                      onChange={e => setForm({...form, description: e.target.value})} 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-[#14223A] dark:border-white/5 dark:text-[#F5F7F6] min-h-[120px]"
                      placeholder="Briefly describe your company's history, values, and types of projects..."
                    />
                  </div>

                  <div className="pt-4 space-y-3">
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="w-full bg-brand-600 text-white font-bold py-3.5 rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50 flex justify-center"
                    >
                      {submitting ? 'Submitting...' : (hasProfile ? 'Update Profile' : 'Submit Profile Setup')}
                    </button>
                    {hasProfile && (
                      <button 
                        type="button" 
                        onClick={() => setIsEditing(false)}
                        className="w-full bg-transparent text-slate-500 dark:text-[#B4BFBA] font-bold py-3.5 rounded-xl hover:bg-slate-50 dark:bg-[#14223A]/50 border border-slate-200 dark:border-white/5 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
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
