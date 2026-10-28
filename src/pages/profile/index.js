import { User, Mail, Phone, Save, Shield, Globe, Copy, CheckCircle, Clock, AlertCircle, UploadCloud } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { authAPI, uploadAPI, userAPI } from '@/services/api';
import toast from 'react-hot-toast';
import PhoneInput from '@/components/common/PhoneInput';

export default function ProfilePage() {
  const { user, updateUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', bio: user?.bio || '', city: user?.city || '' });
  const [prefs, setPrefs] = useState(user?.preferences || { language: 'en', theme: 'system', notifications: true });
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // KYC & Verification states
  const [kycStatus, setKycStatus] = useState(user?.kycStatus || 'unverified');
  const [kycForm, setKycForm] = useState({
    idType: 'aadhaar',
    idNumber: '',
    idDocument: null,
    addressProof: null,
  });
  const [submittingKyc, setSubmittingKyc] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', phone: user.phone || '', avatar: user.avatar || '', bio: user.bio || '', city: user.city || '' });
      setPrefs(user.preferences || { language: 'en', theme: 'system', notifications: true });
      if (userAPI?.getKYCStatus) {
        userAPI.getKYCStatus()
          .then(res => {
            if (res.data?.status) setKycStatus(res.data.status);
          })
          .catch(err => console.warn('Failed to load KYC status', err));
      }
    }
  }, [user]);

  const handleKycSubmit = async (e) => {
    e.preventDefault();
    if (!kycForm.idNumber || !kycForm.idDocument) {
      toast.error('Please enter ID number and upload at least the primary ID document.');
      return;
    }

    setSubmittingKyc(true);
    try {
      const frontFd = new FormData();
      frontFd.append('documents', kycForm.idDocument);
      const frontRes = await uploadAPI.documents(frontFd);
      const frontImageUrl = frontRes.data?.data?.url || frontRes.data?.url || frontRes.data?.urls?.[0];

      let backImageUrl = undefined;
      if (kycForm.addressProof) {
        const backFd = new FormData();
        backFd.append('documents', kycForm.addressProof);
        const backRes = await uploadAPI.documents(backFd);
        backImageUrl = backRes.data?.data?.url || backRes.data?.url || backRes.data?.urls?.[0];
      }

      await userAPI.submitKYC({
        docType: kycForm.idType,
        docNumberMasked: kycForm.idNumber,
        frontImageUrl,
        backImageUrl,
      });
      setKycStatus('pending');
      toast.success('Verification documents submitted successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit verification.');
    } finally {
      setSubmittingKyc(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login');
  }, [user, authLoading, router]);

  if (authLoading) return <div className="p-8 text-center text-slate-500 dark:text-[#B4BFBA]">Loading profile...</div>;
  if (!user) return null;

  const handleSave = async () => {
    setLoading(true);
    try {
      await authAPI.updateProfile({ ...form, preferences: prefs });
      updateUser({ ...form, preferences: prefs });
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const displayId = user?.customId || user?.vendorId || user?.builderId || user?.agentId || user?.ownerId || null;

  const handleCopyId = () => {
    if (displayId) {
      navigator.clipboard.writeText(displayId);
      toast.success('Account ID copied to clipboard');
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingAvatar(true);
      const formData = new FormData();
      formData.append('image', file);
      const res = await uploadAPI.uploadProfileImage(formData);
      const newAvatarUrl = res.data?.data?.url || res.data?.url || res.data?.fileUrl;

      if (newAvatarUrl) {
        setForm((prev) => ({ ...prev, avatar: newAvatarUrl }));
        await authAPI.updateProfile({ ...form, avatar: newAvatarUrl, preferences: prefs });
        updateUser({ ...form, avatar: newAvatarUrl, preferences: prefs });
        toast.success('Profile picture updated!');
      } else {
        throw new Error('No URL returned');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to upload picture');
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6">My Profile</h1>

      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative w-16 h-16 rounded-full bg-brand-600 text-white flex items-center justify-center text-2xl font-bold overflow-hidden group">
            {form.avatar ? (
              <img src={form.avatar} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              (user.name || user.email || '?')[0].toUpperCase()
            )}
            <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
              <span className="text-white text-[10px] font-medium uppercase mt-1">{uploadingAvatar ? '...' : 'Upload'}</span>
              <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} disabled={uploadingAvatar} />
            </label>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
              {user.name || 'Profile Name Not Set'}
              {displayId && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-100 text-brand-700 font-bold tracking-wider">{displayId}</span>
              )}
            </h2>
            <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">{user.email || 'No email provided'} | <span className="capitalize">{user.role || 'User'}</span></p>
          </div>
        </div>

        <div className="space-y-4">
          {displayId && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Account ID</label>
              <div className="relative">
                <input value={displayId} readOnly className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0B1727] text-sm text-slate-500 font-mono focus:outline-none cursor-default pr-10" />
                <button type="button" onClick={handleCopyId} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors" title="Copy Account ID">
                  <Copy size={16} />
                </button>
              </div>
            </div>
          )}
          <div><label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Full Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" /></div>
          <div><label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Phone</label><PhoneInput value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} className="[&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:px-3 [&_.PhoneInputInput]:py-2.5 [&_.PhoneInputInput]:rounded-lg [&_.PhoneInputInput]:border [&_.PhoneInputInput]:border-slate-200 dark:[&_.PhoneInputInput]:border-white/5 [&_.PhoneInputInput]:bg-white dark:[&_.PhoneInputInput]:bg-[#14223A] [&_.PhoneInputInput]:text-sm" /></div>
          <div><label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">City</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Hyderabad" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" /></div>
          <div><label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Bio</label><textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} placeholder="Tell us a bit about yourself..." className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" /></div>
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><Globe /> Preferences</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div><label className="block text-sm text-slate-600 dark:text-[#B4BFBA] mb-1">Theme</label><select value={prefs.theme} onChange={(e) => setPrefs({ ...prefs, theme: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><Shield /> Notification Preferences</h3>
        <div className="space-y-3">
            <label className="flex items-center justify-between">
              <span className="text-sm text-slate-700 dark:text-[#B4BFBA]">Enable Notifications</span>
              <input type="checkbox" checked={!!prefs.notifications} onChange={(e) => setPrefs({ ...prefs, notifications: e.target.checked })} className="rounded" />
            </label>
        </div>
      </div>

      {/* KYC & Verification Section */}
      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
            <Shield className="text-[#0E9B00]" /> KYC & Identity Verification
          </h3>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
            kycStatus === 'verified' || kycStatus === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
            kycStatus === 'pending' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
            'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}>
            {kycStatus === 'verified' || kycStatus === 'approved' ? 'Verified' :
             kycStatus === 'pending' ? 'Verification Pending' :
             'Unverified'}
          </span>
        </div>

        {/* Status explanation */}
        <div className={`p-4 rounded-xl border mb-6 flex items-start gap-3 ${
          kycStatus === 'verified' || kycStatus === 'approved'
            ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-950/20 dark:border-green-800/40 dark:text-green-300'
            : kycStatus === 'pending'
            ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-800/40 dark:text-amber-300'
            : 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800/50 dark:border-white/5 dark:text-slate-300'
        }`}>
          {kycStatus === 'verified' || kycStatus === 'approved' ? (
            <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
          ) : kycStatus === 'pending' ? (
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
          )}
          <div className="text-xs sm:text-sm">
            <p className="font-semibold mb-0.5">
              {kycStatus === 'verified' || kycStatus === 'approved' ? 'Identity Verified' :
               kycStatus === 'pending' ? 'Documents Under Review' :
               'Complete Your Identity Verification'}
            </p>
            <p className="opacity-90">
              {kycStatus === 'verified' || kycStatus === 'approved'
                ? 'Your account has completed verification. All marketplace and listing features are active.'
                : kycStatus === 'pending'
                ? 'Your verification documents have been submitted and are under review by our admin team (usually 24-48 hours).'
                : 'Upload your government ID and address verification to gain verified badge status and full access.'}
            </p>
          </div>
        </div>

        {/* Verification Form (shown when unverified or rejected) */}
        {kycStatus !== 'verified' && kycStatus !== 'approved' && kycStatus !== 'pending' && (
          <form onSubmit={handleKycSubmit} className="space-y-4 pt-2 border-t border-slate-100 dark:border-white/5">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                  ID Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={kycForm.idType}
                  onChange={(e) => setKycForm({ ...kycForm, idType: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm"
                >
                  <option value="aadhaar">Aadhaar Card</option>
                  <option value="pan">PAN Card</option>
                  <option value="passport">Passport</option>
                  <option value="voter_id">Voter ID</option>
                  <option value="gst">GST Registration</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                  ID / Document Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1234 5678 9012"
                  value={kycForm.idNumber}
                  onChange={(e) => setKycForm({ ...kycForm, idNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                  Front / Primary Document (Image or PDF) <span className="text-red-500">*</span>
                </label>
                <div className="border border-dashed border-slate-300 dark:border-white/10 rounded-lg p-4 text-center hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <UploadCloud className="mx-auto h-7 w-7 text-slate-400 mb-1" />
                  <label className="cursor-pointer text-xs font-semibold text-brand-600 hover:text-brand-500">
                    <span>{kycForm.idDocument ? kycForm.idDocument.name : 'Choose Front Document'}</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => setKycForm({ ...kycForm, idDocument: e.target.files?.[0] })}
                      accept="image/*,application/pdf"
                    />
                  </label>
                  <p className="text-[11px] text-slate-400 mt-0.5">JPG, PNG, PDF up to 10MB</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                  Back Document / Address Proof (Optional)
                </label>
                <div className="border border-dashed border-slate-300 dark:border-white/10 rounded-lg p-4 text-center hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <UploadCloud className="mx-auto h-7 w-7 text-slate-400 mb-1" />
                  <label className="cursor-pointer text-xs font-semibold text-brand-600 hover:text-brand-500">
                    <span>{kycForm.addressProof ? kycForm.addressProof.name : 'Choose Back / Address Proof'}</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => setKycForm({ ...kycForm, addressProof: e.target.files?.[0] })}
                      accept="image/*,application/pdf"
                    />
                  </label>
                  <p className="text-[11px] text-slate-400 mt-0.5">JPG, PNG, PDF up to 10MB</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submittingKyc}
                className="px-5 py-2.5 bg-[#0E9B00] hover:bg-[#0c8500] text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
              >
                {submittingKyc ? 'Submitting Documents...' : 'Submit for Verification'}
              </button>
            </div>
          </form>
        )}
      </div>

      <button onClick={handleSave} disabled={loading} className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50">
        <Save size={16} /> {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}
