import { ArrowLeft, ArrowRight, Plus, X, Lock, Shield, Palette, Scale, Home, Landmark, Sparkles, Truck, Package, Compass, Building, Sofa, FileText, Lamp, Zap, Grid, Check, Upload, Trash2, Wrench, Hammer, Trees } from 'lucide-react';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { vendorAPI, userAPI, uploadAPI } from '@/services/api';
import { getImageUrl } from '@/utils/media';
import { VENDOR_CATEGORIES, VENDOR_PRICING_TYPES, normalizeVendorCategory, isVendorCategoryMatch, getCategoryName } from '@/utils/dashboardNav';
import { HYDERABAD_LOCALITIES, CITY, STATE } from '@/utils/locations';
import toast from 'react-hot-toast';

import ImageCropperModal from '@/components/common/ImageCropperModal';
import CompletionIndicator from '@/components/common/CompletionIndicator';
import PhoneInput from '@/components/common/PhoneInput';

const steps = ['Business', 'Experience', 'Location & Contact', 'Pricing & Media', 'Review'];

const CATEGORY_ICONS = {
  interior_design: Sofa,
  interiors: Sofa,
  legal_advisory: Scale,
  legal_analysis: Scale,
  architecture: Building,
  home_loans: Landmark,
  cleaning: Sparkles,
  packers_movers: Truck,
  home_essentials: Package,
  general_maintenance: Package,
  home_vastu: Compass,
  vastu: Compass,
  property_management: Home,
  furniture: Sofa,
  electrical: Zap,
  decor: Lamp,
  flooring_tiles: Grid,
  plumbing: Wrench,
  renovation: Hammer,
  landscaping: Trees,
};


const emptyForm = {
  name: '', category: '', primaryCategory: '', description: '',
  yearsInOperation: '', teamSize: '', completedProjects: '', availability: true,
  address: { street: '', city: CITY, state: STATE, pincode: '' },
  contactEmail: '', contactPhone: '', whatsappNumber: '',
  pricing: { type: '', startingPrice: '', currency: 'INR' },
  logo: '', coverImage: '', portfolio: [],
};

export default function VendorListingPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user, loading: authLoading } = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isDraft, setIsDraft] = useState(false);
  const [hydrating, setHydrating] = useState(false);
  const [cropperState, setCropperState] = useState({
    isOpen: false,
    imageSrc: '',
    type: 'logo',
    aspectRatio: 1
  });
  const [kycStatus, setKycStatus] = useState('loading');
  const [form, setForm] = useState(emptyForm);
  const calculateProgress = () => {
    let totalProgress = 0;
    // Calculate up to step 3 (first 4 steps). Review doesn't add to progress.
    for (let i = 0; i < 4; i++) {
      const status = getStepStatus(i);
      if (status === 'complete') {
        totalProgress += 25;
      } else if (status === 'partial') {
        totalProgress += 12.5;
      }
    }
    return Math.round(totalProgress);
  };

  const getStepStatus = (index) => {
    if (index > step) return 'upcoming';

    let reqFields = [];
    let optFields = [];
    if (index === 0) {
      reqFields = [form.name, form.category];
      optFields = [form.primaryCategory ? true : false, form.description];
    } else if (index === 1) {
      reqFields = [];
      optFields = [form.yearsInOperation, form.teamSize, form.completedProjects];
    } else if (index === 2) {
      reqFields = [form.address?.city, form.contactPhone, form.contactEmail];
      optFields = [form.address?.street, form.address?.pincode, form.whatsappNumber];
    } else if (index === 3) {
      reqFields = [form.pricing?.type, form.pricing?.startingPrice];
      optFields = [form.logo, form.coverImage, form.portfolio?.length > 0 ? true : false];
    } else if (index === 4) {
      return 'complete';
    }

    const isReqComplete = reqFields.every(f => {
      if (typeof f === 'string') return f.trim().length > 0;
      if (typeof f === 'number') return f > 0;
      if (typeof f === 'boolean') return f;
      return !!f;
    });

    const isAnyFilled = [...reqFields, ...optFields].some(f => {
      if (typeof f === 'string') return f.trim().length > 0;
      if (typeof f === 'number') return f > 0;
      if (typeof f === 'boolean') return f;
      return !!f;
    });

    // If there are no required fields, and something is filled, it's complete
    if (reqFields.length === 0 && isAnyFilled) return 'complete';
    // If no required fields and nothing filled, it's skipped if we moved past it
    if (reqFields.length === 0 && !isAnyFilled && index < step) return 'skipped';
    // If no required fields and nothing filled, and it's current step, it's partial/upcoming
    if (reqFields.length === 0 && !isAnyFilled && index === step) return 'upcoming';

    if (isReqComplete) return 'complete';
    if (isAnyFilled) return 'partial';
    if (index < step) return 'skipped';
    return 'upcoming';
  };

  // Guard: vendors only.
  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace('/auth/login?redirect=/dashboard/vendor-listing'); return; }
    if (user.role !== 'vendor') router.replace('/dashboard');
  }, [user, authLoading]);

  useEffect(() => {
    if (!user || user.role !== 'vendor') return;
    userAPI.getKYCStatus()
      .then(({ data }) => {
        setKycStatus(data.data?.status || 'unsubmitted');
      })
      .catch(() => setKycStatus('unsubmitted'));
  }, [user]);

  // Edit mode: prefill from the vendor's own listings (scoped + no view increment).
  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    setHydrating(true);
    vendorAPI.getMyListings()
      .then(({ data }) => {
        const listings = data.data || [];
        if (!id) {
          setHydrating(false);
          return;
        }

        const v = listings.find((x) => x._id === id);
        if (!v) { toast.error('Listing not found'); router.replace('/dashboard/vendor-listings'); return; }
        setIsDraft(v.status === 'draft');
        setForm({
          name: v.name || '',
          category: v.category || 'interior_design',
          primaryCategory: v.primaryCategory || '',
          description: v.description || '',
          yearsInOperation: v.yearsInOperation ?? '',
          teamSize: v.teamSize ?? '',
          completedProjects: v.completedProjects ?? '',
          availability: v.availability !== false,
          address: {
            street: v.address ? v.address.split(', ')[0] || '' : '',
            city: CITY,
            state: STATE,
            pincode: v.address ? (v.address.match(/\b\d{6}\b/)?.[0] || v.address.split(', ')[1] || '') : ''
          },
          contactEmail: v.email || '',
          contactPhone: v.phone || '',
          whatsappNumber: v.whatsappNumber || '',
          pricing: {
            type: v.pricing?.type || 'per_project',
            startingPrice: v.pricing?.startingPrice ?? '',
            currency: v.pricing?.currency || 'INR'
          },
          logo: v.logo || '',
          coverImage: v.coverImage || '',
          portfolio: (v.portfolio || []).map((p) => ({
            title: p.title || '',
            description: p.description || '',
            images: p.images || [],
            videoUrls: p.videoUrls || [],
            virtualTourUrl: p.virtualTourUrl || ''
          })),
        });
      })
      .catch(() => { if (id) toast.error('Failed to load listing'); })
      .finally(() => setHydrating(false));
  }, [id, user]);

  const updateForm = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setForm((f) => ({ ...f, [parent]: { ...f[parent], [child]: value } }));
    } else {
      setForm((f) => ({ ...f, [field]: value }));
    }
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCropperState({
          isOpen: true,
          imageSrc: reader.result,
          type,
          aspectRatio: type === 'logo' ? 1 : 16 / 9
        });
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleCropComplete = async (croppedBlob) => {
    const { type } = cropperState;
    setCropperState({ ...cropperState, isOpen: false });
    const file = new File([croppedBlob], `${type}.jpg`, { type: 'image/jpeg' });
    await handleFileUpload(file, type);
  };

  const handleFileUpload = async (file, field, index = null) => {
    const toastId = toast.loading('Uploading image...');
    try {
      const formData = new FormData();
      let res;
      if (index !== null) {
        formData.append('images', file);
        res = await uploadAPI.propertyImages(formData);
      } else {
        formData.append('image', file);
        res = await uploadAPI.profileImage(formData);
      }

      const fileUrl = res.data?.data?.[0]?.url;
      if (!fileUrl) throw new Error('Upload failed');

      if (index !== null) {
        updatePortfolioItem(index, field, fileUrl);
      } else {
        updateForm(field, fileUrl);
      }
      toast.success('Image uploaded', { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload image', { id: toastId });
      console.error(err);
    }
  };

  const addPortfolioItem = () => setForm((f) => ({ ...f, portfolio: [...f.portfolio, { title: '', description: '', images: [], videoUrls: [], virtualTourUrl: '' }] }));
  const updatePortfolioItem = (i, key, value) => setForm((f) => ({ ...f, portfolio: f.portfolio.map((p, j) => (j === i ? { ...p, [key]: value } : p)) }));
  const removePortfolioItem = (i) => setForm((f) => ({ ...f, portfolio: f.portfolio.filter((_, j) => j !== i) }));

  const handlePortfolioUpload = async (e, type, index) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const MAX_IMG = 10 * 1024 * 1024;
    const MAX_VID = 50 * 1024 * 1024;

    const toastId = toast.loading(`Uploading ${files.length} ${type}(s)...`);
    try {
      const newUrls = [];
      for (const file of files) {
        if (type === 'video' && file.size > MAX_VID) {
          toast.error(`Video "${file.name}" exceeds 50MB limit. Please upload a smaller video.`, { id: toastId });
          return;
        }
        if (type !== 'video' && file.size > MAX_IMG) {
          toast.error(`Image "${file.name}" exceeds 10MB limit.`, { id: toastId });
          return;
        }

        const formData = new FormData();
        let res;
        if (type === 'video') {
          formData.append('videos', file);
          res = await uploadAPI.propertyVideos(formData);
        } else {
          formData.append('images', file);
          res = await uploadAPI.propertyImages(formData);
        }
        const fileUrl = res.data?.data?.[0]?.url;
        if (fileUrl) newUrls.push(fileUrl);
      }

      setForm((f) => ({
        ...f,
        portfolio: f.portfolio.map((p, j) => {
          if (j !== index) return p;
          const key = type === 'video' ? 'videoUrls' : 'images';
          return { ...p, [key]: [...(p[key] || []), ...newUrls] };
        })
      }));
      toast.success('Upload complete', { id: toastId });
    } catch (err) {
      const is413 = err.response?.status === 413 || (!err.response && err.message?.toLowerCase().includes('network'));
      const errorMsg = is413
        ? 'Upload failed: file size exceeds server proxy limit (HTTP 413). Check Nginx client_max_body_size or upload a smaller file.'
        : err.response?.data?.message || 'Upload failed';
      toast.error(errorMsg, { id: toastId, duration: 6000 });
      console.error(err);
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  const buildPayload = () => ({
    name: form.name?.trim(),
    category: normalizeVendorCategory(form.category) || form.category || undefined,
    primaryCategory: form.primaryCategory || undefined,
    description: form.description?.trim() || undefined,
    phone: form.contactPhone?.trim() || undefined,
    email: form.contactEmail?.trim() || undefined,
    city: CITY,
    address: [form.address?.street, form.address?.pincode, form.address?.city, form.address?.state].filter(Boolean).join(', '),
    yearsInOperation: form.yearsInOperation === '' ? undefined : Number(form.yearsInOperation),
    teamSize: form.teamSize === '' ? undefined : Number(form.teamSize),
    completedProjects: form.completedProjects === '' ? undefined : Number(form.completedProjects),
    availability: form.availability,
    whatsappNumber: form.whatsappNumber?.trim() || undefined,
    pricing: {
      type: form.pricing?.type || undefined,
      startingPrice: form.pricing?.startingPrice === '' ? undefined : Number(form.pricing?.startingPrice),
      currency: form.pricing?.currency || 'INR',
    },
    logo: form.logo?.trim() || undefined,
    coverImage: form.coverImage?.trim() || undefined,
    portfolio: form.portfolio
      .filter((p) => p.title || (p.images && p.images.length > 0) || (p.videoUrls && p.videoUrls.length > 0) || p.virtualTourUrl)
      .map((p) => ({ 
        title: p.title?.trim() || 'Project', 
        description: p.description?.trim() || undefined, 
        images: p.images || [], 
        videoUrls: p.videoUrls || [],
        virtualTourUrl: p.virtualTourUrl?.trim() || undefined
      })),
  });

  const handleSaveDraft = async () => {
    if (!form.name?.trim()) {
      toast.error('Company name is required to save draft');
      setStep(0);
      return;
    }
    setLoading(true);
    try {
      const payload = buildPayload();
      if (id && isDraft) {
        await vendorAPI.updateDraft(id, payload);
        toast.success('Draft updated successfully!');
      } else if (id && !isDraft) {
        await vendorAPI.update(id, payload);
        toast.success('Listing updated successfully!');
      } else {
        await vendorAPI.saveDraft(payload);
        toast.success('Draft saved successfully!');
      }
      router.push('/dashboard/vendor-listings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save draft');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.name?.trim()) { toast.error('Company name is required'); setStep(0); return; }
    if (!form.category) { toast.error('Please select a business category'); setStep(0); return; }
    if (!form.description?.trim()) { toast.error('Description is required'); setStep(0); return; }
    if (!form.contactPhone?.trim()) { toast.error('Contact phone is required'); setStep(2); return; }
    if (!form.contactEmail?.trim()) { toast.error('Contact email is required'); setStep(2); return; }
    setLoading(true);
    try {
      const payload = buildPayload();
      if (id && isDraft) {
        await vendorAPI.publishDraft(id, payload);
        toast.success('Draft published successfully!');
      } else if (id) {
        await vendorAPI.update(id, payload);
        toast.success('Listing updated successfully!');
      } else {
        await vendorAPI.create(payload);
        toast.success('Listing created successfully!');
      }
      router.push('/dashboard/vendor-listings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save listing');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6] text-sm focus:ring-2 focus:ring-brand-500 outline-none";
  const labelClass = "block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1";
  const lockedClass = "w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#101D33] text-slate-500 dark:text-[#B4BFBA] text-sm flex items-center gap-2 cursor-not-allowed";

  if (authLoading || !user || user.role !== 'vendor') return null;

  if (kycStatus !== 'approved') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
        <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">

          <main className="flex-1 min-w-0">
            <div className="max-w-3xl mx-auto bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-8">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-3">Vendor KYC Required</h1>
              <p className="text-slate-600 dark:text-[#B4BFBA] mb-6">
                You need an approved verification record before creating vendor listings.
              </p>
              <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900/40 dark:bg-amber-900/20 p-4 text-sm text-amber-900 dark:text-amber-100 mb-6">
                Current status: <span className="font-semibold capitalize">{kycStatus}</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">
                Submit your verification documents from the verification flow, then return here once approved.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => router.push('/dashboard/vendor-verification')}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
                >
                  <Shield size={16} /> Go to Verification
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/dashboard')}
                  className="inline-flex items-center gap-2 rounded-full border border-ink-200 px-5 py-3 text-sm font-semibold text-ink-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-[#F5F7F6] dark:hover:bg-white dark:bg-[#101D33]"
                >
                  <ArrowLeft size={16} /> Back to Dashboard
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">

        <main className="flex-1 min-w-0">
          <div className="max-w-4xl mx-auto px-0 py-0 lg:py-0">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">
                {id ? 'Edit Vendor Listing' : 'Create Vendor Listing'}
              </h1>
              <div className="scale-90 origin-right">
                <CompletionIndicator percentage={calculateProgress()} />
              </div>
            </div>
            <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-6">List your services so buyers and owners in Hyderabad can discover and contact you.</p>

            {/* Progress */}
            <div className="flex items-center gap-2 mb-8 overflow-x-auto">
          {steps.map((s, i) => {
            const status = getStepStatus(i);
            let colorClass = 'bg-slate-100 dark:bg-[#14223A] text-slate-500 dark:text-[#B4BFBA] border border-transparent';

            if (i === step) {
              colorClass = 'bg-brand-600 text-white border border-brand-600';
            } else if (status === 'complete') {
              colorClass = 'bg-green-100 text-green-700 border border-green-500';
            } else if (status === 'partial') {
              colorClass = 'bg-yellow-100 text-yellow-700 border border-yellow-500';
            } else if (status === 'skipped') {
              colorClass = 'bg-red-50 text-red-700 border border-red-500';
            }

            return (
            <div key={s} className="flex items-center gap-2">
              <button onClick={() => setStep(i)} className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${colorClass}`}>
                {i + 1}. {s}
              </button>
              {i < steps.length - 1 && <div className="w-6 h-px bg-slate-300 dark:bg-slate-700"></div>}
            </div>
            );
          })}
        </div>

            <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6">
              {hydrating ? (
                <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-slate-100 dark:bg-slate-700/50 rounded-lg animate-pulse"></div>)}</div>
              ) : (
                <>
                  {step === 0 && (
                    <div className="space-y-4">
                <div>
                  <label className={labelClass}>Company / Business Name <span className="text-red-500">*</span></label>
                  <input value={form.name} onChange={(e) => updateForm('name', e.target.value)} placeholder="e.g. DesignCraft Interiors" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Category <span className="text-red-500">*</span></label>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-2">
                    {VENDOR_CATEGORIES.map((c) => {
                      const Icon = CATEGORY_ICONS[c.id] || CATEGORY_ICONS[c.alias] || Package;
                      const isSelected = isVendorCategoryMatch(form.category, c.id);
                      return (
                        <button 
                          key={c.id} 
                          type="button" 
                          onClick={() => updateForm('category', c.id)} 
                          className={`group relative flex flex-col items-center justify-center p-5 rounded-2xl border transition-all duration-300 ease-out overflow-hidden ${
                            isSelected 
                              ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10 shadow-md shadow-brand-500/10 ring-2 ring-brand-500/20' 
                              : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#14223A] hover:border-brand-300 dark:hover:border-brand-500/30 hover:shadow-lg hover:shadow-brand-500/5 hover:-translate-y-0.5'
                          }`}
                        >
                          {/* Subtle background glow effect on hover/active */}
                          <div className={`absolute inset-0 bg-gradient-to-br from-brand-500/0 via-brand-500/0 to-brand-500/5 opacity-0 group-hover:opacity-100 transition-opacity ${isSelected ? 'opacity-100' : ''}`} />
                          
                          <div className={`relative mb-3 p-3 rounded-xl transition-colors duration-300 ${
                            isSelected 
                              ? 'bg-brand-500 text-white shadow-inner shadow-brand-600/50' 
                              : 'bg-slate-50 dark:bg-[#1A2C4A] text-slate-500 dark:text-[#B4BFBA] group-hover:bg-brand-50 dark:group-hover:bg-brand-500/20 group-hover:text-brand-600 dark:group-hover:text-brand-400'
                          }`}>
                            <Icon size={24} strokeWidth={1.5} />
                          </div>
                          
                          <span className={`relative text-sm font-semibold text-center transition-colors duration-300 ${
                            isSelected 
                              ? 'text-brand-700 dark:text-brand-300' 
                              : 'text-slate-700 dark:text-slate-300 group-hover:text-brand-600 dark:group-hover:text-brand-400'
                          }`}>
                            {c.name}
                          </span>
                          
                          {/* Selection Indicator dot */}
                          <div className={`absolute top-3 right-3 w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                            isSelected ? 'bg-brand-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] scale-100' : 'scale-0'
                          }`} />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Primary Focus (Optional)</label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-[#B4BFBA] cursor-pointer">
                      <input 
                        type="radio" 
                        checked={form.primaryCategory === 'residential'} 
                        onChange={() => updateForm('primaryCategory', form.primaryCategory === 'residential' ? '' : 'residential')} 
                        onClick={() => { if (form.primaryCategory === 'residential') updateForm('primaryCategory', ''); }}
                        className="text-brand-600 border-slate-300 dark:border-white/5 focus:ring-brand-500" 
                        name="primaryCategory" 
                      /> Residential
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-[#B4BFBA] cursor-pointer">
                      <input 
                        type="radio" 
                        checked={form.primaryCategory === 'commercial'} 
                        onChange={() => updateForm('primaryCategory', form.primaryCategory === 'commercial' ? '' : 'commercial')} 
                        onClick={() => { if (form.primaryCategory === 'commercial') updateForm('primaryCategory', ''); }}
                        className="text-brand-600 border-slate-300 dark:border-white/5 focus:ring-brand-500" 
                        name="primaryCategory" 
                      /> Commercial
                    </label>
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Description <span className="text-red-500">*</span></label>
                  <textarea value={form.description} onChange={(e) => updateForm('description', e.target.value)} rows={4} placeholder="Describe your services, specialities, and what sets you apart..." className={inputClass} />
                </div>
              </div>
            )}

                  {step === 1 && (
                    <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div><label className={labelClass}>Years in Operation</label><input type="number" min="0" value={form.yearsInOperation} onChange={(e) => updateForm('yearsInOperation', e.target.value)} className={inputClass} /></div>
                  <div><label className={labelClass}>Team Size</label><input type="number" min="0" value={form.teamSize} onChange={(e) => updateForm('teamSize', e.target.value)} className={inputClass} /></div>
                  <div><label className={labelClass}>Completed Projects</label><input type="number" min="0" value={form.completedProjects} onChange={(e) => updateForm('completedProjects', e.target.value)} className={inputClass} /></div>
                </div>

                <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-[#B4BFBA] cursor-pointer">
                  <input type="checkbox" checked={form.availability} onChange={(e) => updateForm('availability', e.target.checked)} className="rounded border-slate-300 dark:border-white/5" />
                  Currently available for new projects
                </label>
              </div>
            )}

                  {step === 2 && (
                    <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2"><label className={labelClass}>Street / Office Address</label><input value={form.address.street} onChange={(e) => updateForm('address.street', e.target.value)} className={inputClass} /></div>
                  <div>
                    <label className={labelClass}>City <span className="text-red-500">*</span></label>
                    <div className={lockedClass} title="This marketplace operates in Hyderabad only"><Lock size={13} /> {CITY}</div>
                  </div>
                  <div>
                    <label className={labelClass}>State <span className="text-red-500">*</span></label>
                    <div className={lockedClass}><Lock size={13} /> {STATE}</div>
                  </div>
                  <div><label className={labelClass}>Pincode</label><input value={form.address.pincode} onChange={(e) => updateForm('address.pincode', e.target.value)} className={inputClass} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-white/5">
                  <div><label className={labelClass}>Contact Email <span className="text-red-500">*</span></label><input type="email" value={form.contactEmail} onChange={(e) => updateForm('contactEmail', e.target.value)} required placeholder="contact@business.com" className={inputClass} /></div>
                  <div><label className={labelClass}>Contact Phone <span className="text-red-500">*</span></label><PhoneInput value={form.contactPhone} onChange={(value) => updateForm('contactPhone', value)} required className={`[&_.PhoneInputInput]:border-none [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:focus:ring-0 ${inputClass}`} /></div>
                  <div><label className={labelClass}>WhatsApp Number</label><input value={form.whatsappNumber} onChange={(e) => updateForm('whatsappNumber', e.target.value)} placeholder="+91 98765 43210" className={inputClass} /></div>
                </div>
              </div>
            )}

                  {step === 3 && (
                    <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Pricing Type</label>
                    <select value={form.pricing.type} onChange={(e) => updateForm('pricing.type', e.target.value)} className={inputClass}>
                      <option value="" disabled>Select Pricing</option>
                      {VENDOR_PRICING_TYPES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div><label className={labelClass}>Starting Price (INR)</label><input type="number" min="0" value={form.pricing.startingPrice} onChange={(e) => updateForm('pricing.startingPrice', e.target.value)} className={inputClass} /></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Logo Upload Card */}
                  <div>
                    <label className={labelClass}>Company Logo</label>
                    <div className="mt-1">
                      {form.logo ? (
                        <div className="relative flex items-center gap-4 p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33]">
                          <img
                            src={getImageUrl(form.logo)}
                            alt="Company Logo"
                            className="w-16 h-16 object-cover rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A]"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                          <div className="flex-1 min-w-0">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full mb-1">
                              <Check size={12} /> Uploaded
                            </span>
                            <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] truncate">1:1 Square Logo</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="cursor-pointer px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300 rounded-lg text-xs font-semibold transition-colors">
                              Change
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={(e) => handleImageUpload(e, 'logo')} 
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => updateForm('logo', '')}
                              className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                              title="Remove logo"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 dark:border-white/10 hover:border-brand-500 dark:hover:border-brand-500 rounded-xl cursor-pointer bg-slate-50/50 dark:bg-[#101D33]/40 transition-colors group">
                          <Upload className="text-slate-400 group-hover:text-brand-500 mb-2 transition-colors" size={24} />
                          <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">Upload Company Logo</span>
                          <span className="text-[11px] text-slate-400 mt-0.5">1:1 Square • PNG, JPG, WebP</span>
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={(e) => handleImageUpload(e, 'logo')} 
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Cover Image Upload Card */}
                  <div>
                    <label className={labelClass}>Cover Banner Image</label>
                    <div className="mt-1">
                      {form.coverImage ? (
                        <div className="relative flex items-center gap-4 p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101D33]">
                          <img
                            src={getImageUrl(form.coverImage)}
                            alt="Cover Banner"
                            className="w-24 h-16 object-cover rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A]"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                          <div className="flex-1 min-w-0">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full mb-1">
                              <Check size={12} /> Uploaded
                            </span>
                            <p className="text-[11px] text-slate-500 dark:text-[#B4BFBA] truncate">16:9 Banner</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="cursor-pointer px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300 rounded-lg text-xs font-semibold transition-colors">
                              Change
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={(e) => handleImageUpload(e, 'coverImage')} 
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => updateForm('coverImage', '')}
                              className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                              title="Remove cover"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 dark:border-white/10 hover:border-brand-500 dark:hover:border-brand-500 rounded-xl cursor-pointer bg-slate-50/50 dark:bg-[#101D33]/40 transition-colors group">
                          <Upload className="text-slate-400 group-hover:text-brand-500 mb-2 transition-colors" size={24} />
                          <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">Upload Cover Banner</span>
                          <span className="text-[11px] text-slate-400 mt-0.5">16:9 Aspect Ratio • PNG, JPG, WebP</span>
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={(e) => handleImageUpload(e, 'coverImage')} 
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className={labelClass + ' mb-0'}>Projects</label>
                    <button type="button" onClick={addPortfolioItem} className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700"><Plus size={14} /> Add Project</button>
                  </div>
                  {form.portfolio.length === 0 ? (
                    <p className="text-xs text-slate-400">No projects added yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {form.portfolio.map((p, i) => (
                        <div key={i} className="relative grid grid-cols-2 gap-3 p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]/50">
                          <input value={p.title} onChange={(e) => updatePortfolioItem(i, 'title', e.target.value)} placeholder="Project title" className={inputClass} />
                          <input value={p.description} onChange={(e) => updatePortfolioItem(i, 'description', e.target.value)} placeholder="Short description" className={inputClass} />
                          <div className="col-span-2">
                            <input value={p.virtualTourUrl || ''} onChange={(e) => updatePortfolioItem(i, 'virtualTourUrl', e.target.value)} placeholder="Virtual 3D Tour URL (e.g., Matterport, Kuula, YouTube 360)" className={inputClass} type="url" />
                          </div>

                          <div className="col-span-2 grid grid-cols-2 gap-4 mt-2">
                            {/* Images Upload */}
                            <div className="bg-white dark:bg-[#14223A] p-3 rounded-lg border border-slate-200 dark:border-white/5">
                              <div className="flex justify-between items-center mb-2">
                                <label className="text-xs font-semibold block">Images ({p.images?.length || 0})</label>
                              </div>

                              {p.images && p.images.length > 0 && (
                                <div className="grid grid-cols-4 gap-2 mb-3">
                                  {p.images.map((imgUrl, imgIdx) => (
                                    <div key={imgIdx} className="relative group aspect-square rounded-md overflow-hidden bg-slate-100 dark:bg-[#14223A] border border-slate-200 dark:border-white/5">
                                      <img src={getImageUrl(imgUrl)} className="w-full h-full object-cover" alt="Portfolio upload" />
                                      <button 
                                        type="button"
                                        onClick={() => updatePortfolioItem(i, 'images', p.images.filter((_, idx) => idx !== imgIdx))}
                                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                      >
                                        <X size={10} />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300 text-xs font-semibold cursor-pointer transition-colors">
                                <Upload size={12} /> Add Images
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  multiple 
                                  className="hidden" 
                                  onChange={(e) => handlePortfolioUpload(e, 'image', i)} 
                                />
                              </label>
                            </div>

                            {/* Videos Upload */}
                            <div className="bg-white dark:bg-[#14223A] p-3 rounded-lg border border-slate-200 dark:border-white/5">
                              <div className="flex justify-between items-center mb-2">
                                <label className="text-xs font-semibold block">Videos ({p.videoUrls?.length || 0})</label>
                              </div>

                              {p.videoUrls && p.videoUrls.length > 0 && (
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                  {p.videoUrls.map((vidUrl, vidIdx) => (
                                    <div key={vidIdx} className="relative group aspect-video rounded-md overflow-hidden bg-slate-800 border border-slate-200 dark:border-white/5">
                                      <video src={getImageUrl(vidUrl)} className="w-full h-full object-cover opacity-80" />
                                      <button 
                                        type="button"
                                        onClick={() => updatePortfolioItem(i, 'videoUrls', p.videoUrls.filter((_, idx) => idx !== vidIdx))}
                                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                      >
                                        <X size={10} />
                                      </button>
                                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="w-6 h-6 bg-black/50 rounded-full flex items-center justify-center">
                                          <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[6px] border-l-white border-b-[4px] border-b-transparent ml-0.5"></div>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-semibold cursor-pointer transition-colors">
                                <Upload size={12} /> Add Videos
                                <input 
                                  type="file" 
                                  accept="video/*" 
                                  multiple 
                                  className="hidden" 
                                  onChange={(e) => handlePortfolioUpload(e, 'video', i)} 
                                />
                              </label>
                            </div>
                          </div>

                          <button type="button" onClick={() => removePortfolioItem(i)} className="absolute -top-2 -right-2 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-sm transition-colors"><X size={14} /></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

                  {step === 4 && (
                    <div className="space-y-4">
                <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6]">Review Your Listing</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-slate-500 dark:text-[#B4BFBA]">Company:</span> <span className="font-medium text-slate-900 dark:text-[#F5F7F6]">{form.name || '—'}</span></div>
                  <div><span className="text-slate-500 dark:text-[#B4BFBA]">Category:</span> <span className="font-medium">{getCategoryName(form.category) || '—'}</span></div>
                  <div><span className="text-slate-500 dark:text-[#B4BFBA]">Experience:</span> <span className="font-medium">{form.yearsInOperation ? `${form.yearsInOperation} yrs` : '—'}</span></div>
                  <div><span className="text-slate-500 dark:text-[#B4BFBA]">Team Size:</span> <span className="font-medium">{form.teamSize || '—'}</span></div>

                  <div><span className="text-slate-500 dark:text-[#B4BFBA]">Pricing:</span> <span className="font-medium">{form.pricing?.startingPrice ? `₹${Number(form.pricing.startingPrice).toLocaleString('en-IN')} / ${(form.pricing?.type || 'project').replace(/_/g, ' ')}` : '—'}</span></div>
                  <div><span className="text-slate-500 dark:text-[#B4BFBA]">Contact:</span> <span className="font-medium">{form.contactPhone || form.contactEmail || '—'}</span></div>
                  <div><span className="text-slate-500 dark:text-[#B4BFBA]">Projects:</span> <span className="font-medium">{form.portfolio.filter((p) => p.title || (p.images && p.images.length > 0)).length} project(s)</span></div>
                </div>
                <p className="text-xs text-slate-400 pt-2 border-t border-slate-100 dark:border-white/5">New listings are submitted for review and go live once approved.</p>
              </div>
            )}

                  {/* Navigation */}
                  <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-100 dark:border-white/5">
                    <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-white/5 rounded-lg text-sm font-medium text-slate-600 dark:text-[#B4BFBA] disabled:opacity-50">
                      <ArrowLeft size={16} /> Previous
                    </button>
                    <div className="flex items-center gap-3">
                      {(!id || isDraft) && (
                        <button onClick={handleSaveDraft} disabled={loading} className="px-5 py-2 border border-slate-300 dark:border-white/10 rounded-lg text-sm font-medium text-slate-700 dark:text-[#F5F7F6] hover:bg-slate-50 dark:hover:bg-[#101D33] disabled:opacity-50">
                          {loading ? 'Saving...' : (id ? 'Update Draft' : 'Save as Draft')}
                        </button>
                      )}
                      {step < steps.length - 1 ? (
                        <button onClick={() => setStep(step + 1)} className="flex items-center gap-2 px-6 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">
                          Next <ArrowRight size={16} />
                        </button>
                      ) : (
                        <button onClick={handleSubmit} disabled={loading} className="px-8 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 disabled:opacity-50">
                          {loading ? 'Saving...' : (id && !isDraft ? 'Save Changes' : 'Publish Listing')}
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </main>
      </div>

      <ImageCropperModal
        isOpen={cropperState.isOpen}
        onClose={() => setCropperState({ ...cropperState, isOpen: false })}
        imageSrc={cropperState.imageSrc}
        aspectRatio={cropperState.aspectRatio}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
}
