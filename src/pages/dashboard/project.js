import { ArrowRight, ArrowLeft, BarChart2, Users, Settings, List, DollarSign, Plus, Edit2, Trash2, Eye, Home, Heart, Phone, Mail, Download, Filter, Check, Star, Zap, Award, Lock, Bell, MoreVertical, MapPin, CheckCircle, Clock, Search, ChevronDown, UploadCloud, X, FileText, ExternalLink } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { projectAPI, uploadAPI } from '@/services/api';
import { getDashboardLinks } from '@/utils/dashboardNav';
import { CITY, STATE, HYDERABAD_LOCALITIES } from '@/utils/locations';

import toast from 'react-hot-toast';
import CompletionIndicator from '@/components/common/CompletionIndicator';

/**
 * Create / edit a development. Builders only — the API derives the owning
 * Builder profile from the session, so this form never asks for it.
 */
const PROPERTY_TYPES = [
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'mixed', label: 'Mixed Use' },
];

const STATUSES = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'under_construction', label: 'Under Construction' },
  { value: 'ready_to_move', label: 'Ready to Move' },
];

const STEPS = ['Basics', 'Location & Pricing', 'Details', 'Advanced Assets'];

const emptyForm = {
  name: '',
  description: '',
  propertyType: '',
  status: '',
  locality: '',
  minPrice: '',
  maxPrice: '',
  totalUnits: '',
  reraNumber: '',
  amenities: '',
  media: [],
};

const inputClass =
  'w-full px-3 py-2.5 rounded-lg border border-ink-200 dark:border-white/15 bg-white dark:bg-[#14223A] text-sm outline-none focus:ring-2 focus:ring-brand-500';
const labelClass = 'block text-sm font-medium text-ink-700 dark:text-[#B4BFBA] mb-1.5';
const lockedClass =
  'w-full px-3 py-2.5 rounded-lg border border-ink-200 dark:border-white/15 bg-ink-50 dark:bg-white dark:bg-[#101D33] text-sm text-ink-400 flex items-center gap-2 cursor-not-allowed';

export default function DashboardProject() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const editId = router.query.id;

  const [form, setForm] = useState(emptyForm);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [milestones, setMilestones] = useState([]);
  const [floorPlans, setFloorPlans] = useState([]);
  const [bankPartners, setBankPartners] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Forms for new advanced assets
  const [newMilestone, setNewMilestone] = useState({ title: '', date: '' });
  const [newFloorPlanName, setNewFloorPlanName] = useState('');
  const [newBankPartner, setNewBankPartner] = useState({ name: '', logo: '' });

  const calculateProgress = () => {
    let totalProgress = 0;
    // Calculate up to step 2 (first 3 steps). Step 3 is advanced assets (doesn't add to completion %)
    for (let i = 0; i < 3; i++) {
      const status = getStepStatus(i);
      if (status === 'complete') {
        totalProgress += 33.33;
      } else if (status === 'partial') {
        totalProgress += 16.66;
      }
    }
    return Math.min(100, Math.round(totalProgress));
  };

  const getStepStatus = (index) => {
    if (index > step) return 'upcoming';

    let reqFields = [];
    let optFields = [];
    if (index === 0) {
      reqFields = [form.name, form.description];
      optFields = [form.category, form.projectType];
    } else if (index === 1) {
      reqFields = [form.locality, form.minPrice, form.maxPrice];
      optFields = [];
    } else if (index === 2) {
      reqFields = [];
      optFields = [form.totalUnits, form.reraNumber, form.possessionStatus];
    } else if (index === 3) {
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

    if (reqFields.length === 0 && isAnyFilled) return 'complete';
    if (reqFields.length === 0 && !isAnyFilled && index < step) return 'skipped';
    if (reqFields.length === 0 && !isAnyFilled && index === step) return 'upcoming';

    if (isReqComplete) return 'complete';
    if (isAnyFilled) return 'partial';
    if (index < step) return 'skipped';
    return 'upcoming';
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (user.role !== 'builder' && user.role !== 'admin') router.replace('/dashboard');
  }, [user]);

  // Edit mode: load from the builder's own projects so we never read a
  // development they don't own.
  useEffect(() => {
    if (!editId || !user) return;
    (async () => {
      try {
        const { data } = await projectAPI.getMyProjects();
        const p = (data?.data || []).find((x) => x._id === editId);
        if (!p) return;
        setForm({
          name: p.name || '',
          description: p.description || '',
          propertyType: p.propertyType || '',
          status: p.status || '',
          locality: p.address?.locality || '',
          minPrice: p.priceRange?.min ?? '',
          maxPrice: p.priceRange?.max ?? '',
          totalUnits: p.totalUnits ?? '',
          reraNumber: p.reraNumber || '',
          amenities: (p.amenities || []).join(', '),
          media: p.media || [],
        });
        setMilestones(p.milestones || []);
        setFloorPlans(p.floorPlans || []);
        setBankPartners(p.bankPartners || []);
        setDocuments(p.documents || []);
      } catch (err) {
        console.error(err);
      }
    })();
  }, [editId, user]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const buildPayload = () => ({
    name: form.name.trim(),
    description: form.description.trim(),
    projectType: form.propertyType,
    propertyType: form.propertyType,
    status: form.status,
    address: {
      locality: form.locality,
      city: CITY,
      state: STATE,
    },
    priceRange: {
      min: Number(form.minPrice) || undefined,
      max: Number(form.maxPrice) || undefined,
    },
    totalUnits: form.totalUnits ? Number(form.totalUnits) : undefined,
    reraNumber: form.reraNumber?.trim() || undefined,
    amenities: form.amenities.split(',').map((a) => a.trim()).filter(Boolean),
    media: form.media,
  });

  const handleNext = () => {
    if (step === 0) {
      if (form.name.trim().length < 2) return toast.error('Name must be at least 2 characters');
      if (form.description.trim().length < 10) return toast.error('Description must be at least 10 characters');
    }
    if (step === 1) {
      if (!form.locality) return toast.error('Locality is required');
      const min = Number(form.minPrice);
      const max = Number(form.maxPrice);
      if (!min || min <= 0) return toast.error('Minimum price must be positive');
      if (!max || max <= 0) return toast.error('Maximum price must be positive');
      if (max < min) return toast.error('Upper price must be at least the lower price');
    }
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    setSaving(true);
    setError('');
    try {
      const payload = buildPayload();
      if (editId) await projectAPI.update(editId, payload);
      else await projectAPI.create(payload);
      router.push('/dashboard/projects');
    } catch (err) {
      if (err.response?.data?.errors?.length > 0) {
        err.response.data.errors.forEach(e => toast.error(`${e.field || 'Validation'}: ${e.message}`));
      } else {
        toast.error(err.response?.data?.message || 'Failed to save project');
      }
      setSaving(false);
    }
  };

  const handleDocumentUpload = async (e) => {
    if (!editId) return; // Can only upload documents for saved projects
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingDoc(true);
      const toastId = toast.loading('Uploading document...');
      const formData = new FormData();
      formData.append('documents', file);

      // 1. Upload to storage
      const uploadRes = await uploadAPI.uploadDocuments(formData);

      // Defensive URL resolution (supporting urls array, data array/object, or url string)
      const fileUrl =
        uploadRes.data?.urls?.[0] ||
        uploadRes.data?.url ||
        uploadRes.data?.data?.[0]?.url ||
        uploadRes.data?.data?.url ||
        (typeof uploadRes.data?.data === 'string' ? uploadRes.data.data : null);

      if (!fileUrl) {
        throw new Error('Upload succeeded but no document URL was returned');
      }

      // 2. Attach to project
      const docRes = await projectAPI.addDocument(editId, {
        name: file.name,
        category: 'brochure',
        url: fileUrl,
      });

      const addedDoc = docRes.data?.data || {
        _id: Date.now().toString(),
        name: file.name,
        category: 'brochure',
        url: fileUrl,
        uploadedAt: new Date(),
      };

      setDocuments((prev) => [...prev, addedDoc]);
      toast.success('Document uploaded successfully!', { id: toastId });
    } catch (err) {
      console.error('Upload failed', err);
      toast.error('Upload failed: ' + (err?.response?.data?.message || err.message));
    } finally {
      setUploadingDoc(false);
      e.target.value = '';
    }
  };

  const handleDeleteDocument = async (docId) => {
    if (!editId || !docId) return;
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      await projectAPI.removeDocument(editId, docId);
      setDocuments((prev) => prev.filter((d) => (d._id || d.id) !== docId));
      toast.success('Document removed successfully');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to remove document');
    }
  };

  const handleMediaUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    try {
      setSaving(true);
      const toastId = toast.loading('Uploading images...');
      const formData = new FormData();
      files.forEach(f => formData.append('images', f));

      const uploadRes = await uploadAPI.propertyImages(formData);

      if (uploadRes.data?.data) {
        const newMedia = uploadRes.data.data.map((d, i) => ({
          url: d.url,
          caption: '',
          order: form.media.length + i
        }));
        setForm(prev => ({ ...prev, media: [...prev.media, ...newMedia] }));
        toast.success('Images uploaded successfully!', { id: toastId });
      }
    } catch (err) {
      console.error('Upload failed', err);
      toast.error('Image upload failed: ' + (err?.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleAddMilestone = async () => {
    if (!editId || !newMilestone.title || !newMilestone.date) return;
    try {
      const res = await projectAPI.addMilestone(editId, {
        title: newMilestone.title,
        targetDate: newMilestone.date
      });
      setMilestones(res.data?.data?.milestones || [...milestones, res.data?.data]); // Fallback if API returns single or array
      setNewMilestone({ title: '', date: '' });
      // Re-fetch project to be safe, or just append. Let's just append for now if the API returns the added item
      alert('Milestone added');
    } catch (err) { alert('Failed to add milestone'); }
  };

  const handleAddFloorPlan = async (e) => {
    if (!editId || !newFloorPlanName) return alert('Enter floor plan name first');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append('documents', file);
      const uploadRes = await uploadAPI.uploadDocuments(formData);
      const imageUrl =
        uploadRes.data?.urls?.[0] ||
        uploadRes.data?.url ||
        uploadRes.data?.data?.[0]?.url;
      if (imageUrl) {
        await projectAPI.addFloorPlan(editId, { 
          configurationName: newFloorPlanName, 
          floorPlanImage: imageUrl 
        });
        setFloorPlans((prev) => [
          ...prev,
          { configurationName: newFloorPlanName, floorPlanImage: imageUrl, name: newFloorPlanName, image: imageUrl },
        ]);
        setNewFloorPlanName('');
        alert('Floor plan added');
      } else {
        alert('Failed to get uploaded floor plan URL');
      }
    } catch (err) { alert('Failed to upload floor plan'); }
  };

  const handleAddBankPartner = async () => {
    if (!editId || !newBankPartner.name) return;
    try {
      await projectAPI.addBankPartner(editId, newBankPartner);
      setNewBankPartner({ name: '', logo: '' });
      alert('Bank Partner added');
    } catch (err) { alert('Failed to add bank partner'); }
  };

  if (authLoading) return null;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#14223A] flex flex-col">
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">

        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-white/5 min-w-0">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl font-bold text-ink-900 dark:text-[#F5F7F6]">
                {editId ? 'Edit Project' : 'Create Project'}
              </h1>
              <div className="scale-90 origin-right">
                <CompletionIndicator percentage={calculateProgress()} />
              </div>
            </div>
            <p className="text-sm text-ink-400 mb-6">
              Step {step + 1} of {STEPS.length} — {STEPS[step]}
            </p>

          <div className="rounded-2xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[var(--card)] p-5 md:p-6">
            {step === 0 && (
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Project name <span className="text-red-500">*</span></label>
                  <input value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Skyline Towers" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Description <span className="text-red-500">*</span></label>
                  <textarea value={form.description} onChange={(e) => update('description', e.target.value)} rows={5} placeholder="What makes this development stand out?" className={inputClass} />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Property type <span className="text-red-500">*</span></label>
                    <select value={form.propertyType} onChange={(e) => update('propertyType', e.target.value)} className={inputClass}>
                      <option value="" disabled hidden>Select an option...</option>
                      {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Construction status <span className="text-red-500">*</span></label>
                    <select value={form.status} onChange={(e) => update('status', e.target.value)} className={inputClass}>
                      <option value="" disabled hidden>Select an option...</option>
                      {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Locality <span className="text-red-500">*</span></label>
                    <select value={form.locality} onChange={(e) => update('locality', e.target.value)} className={inputClass}>
                      <option value="">Select a locality</option>
                      {HYDERABAD_LOCALITIES.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>City</label>
                    <div className={lockedClass} title="This marketplace operates in Hyderabad only">
                      <Lock size={13} /> {CITY}, {STATE}
                    </div>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Price from (₹) <span className="text-red-500">*</span></label>
                    <input type="number" min="0" value={form.minPrice} onChange={(e) => update('minPrice', e.target.value)} placeholder="5000000" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Price up to (₹) <span className="text-red-500">*</span></label>
                    <input type="number" min="0" value={form.maxPrice} onChange={(e) => update('maxPrice', e.target.value)} placeholder="9000000" className={inputClass} />
                  </div>
                </div>
                {form.minPrice && form.maxPrice && Number(form.maxPrice) < Number(form.minPrice) && (
                  <p className="text-sm text-orange-600">The upper price must be at least the lower price.</p>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Total units <span className="text-ink-300">(optional)</span></label>
                    <input type="number" min="0" value={form.totalUnits} onChange={(e) => update('totalUnits', e.target.value)} placeholder="240" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>RERA number <span className="text-ink-300">(optional)</span></label>
                    <input value={form.reraNumber} onChange={(e) => update('reraNumber', e.target.value)} placeholder="P02400001234" className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Amenities <span className="text-ink-300">(comma separated)</span></label>
                  <input value={form.amenities} onChange={(e) => update('amenities', e.target.value)} placeholder="Clubhouse, Gym, Swimming Pool" className={inputClass} />
                </div>
                {editId && (
                  <div className="pt-4 border-t border-ink-100 dark:border-white/10">
                    <label className={labelClass}>Upload Project Document (Brochure / Plans)</label>
                    <div className="mt-2">
                      <label className="inline-flex items-center gap-2 px-4 py-2 bg-ink-50 dark:bg-[#14223A] border border-ink-200 dark:border-white/5 rounded-lg cursor-pointer hover:bg-ink-100 dark:hover:bg-slate-800 transition-colors">
                        <UploadCloud size={16} />
                        <span className="text-sm font-medium">{uploadingDoc ? 'Uploading...' : 'Select File'}</span>
                        <input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg" onChange={handleDocumentUpload} disabled={saving || uploadingDoc} />
                      </label>
                      <p className="mt-1 text-xs text-ink-400">Can only upload after creating the project. Max 10MB.</p>
                    </div>

                    {documents.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <p className="text-xs font-semibold text-ink-500 uppercase tracking-wider">Uploaded Documents ({documents.length})</p>
                        <div className="grid gap-2">
                          {documents.map((doc, idx) => (
                            <div key={doc._id || doc.id || idx} className="flex items-center justify-between p-3 bg-ink-50/60 dark:bg-[#14223A] rounded-xl border border-ink-100 dark:border-white/5 text-sm">
                              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                <FileText size={18} className="text-brand-500 shrink-0" />
                                <div className="min-w-0">
                                  <p className="font-medium text-ink-900 dark:text-[#F5F7F6] truncate">{doc.name}</p>
                                  <p className="text-[11px] text-ink-400 capitalize">{doc.category || 'brochure'}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <a
                                  href={doc.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-500/10 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                                  title="View document"
                                >
                                  <ExternalLink size={13} /> View
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDocument(doc._id || doc.id)}
                                  className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg text-xs transition-colors"
                                  title="Remove document"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                {!editId ? (
                  <div className="p-8 text-center text-ink-500 bg-ink-50 dark:bg-white dark:bg-[#101D33] rounded-xl border border-ink-100 dark:border-white/10">
                    <Lock className="mx-auto mb-3" size={32} />
                    <p className="font-medium">Save Project First</p>
                    <p className="text-sm mt-1">Advanced assets (Milestones, Floor Plans, Bank Partners) can only be added to an existing, saved project.</p>
                  </div>
                ) : (
                  <>
                    <div className="p-5 bg-ink-50 dark:bg-white dark:bg-[#101D33] rounded-xl border border-ink-100 dark:border-white/10 mb-6">
                      <h3 className="font-semibold text-ink-900 dark:text-[#F5F7F6] mb-3">Project Images</h3>
                      <div className="mb-4">
                        <label className="inline-flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-lg cursor-pointer hover:bg-brand-600">
                          <UploadCloud />
                          <span className="text-sm font-medium">Upload Images</span>
                          <input type="file" multiple className="hidden" accept="image/*" onChange={handleMediaUpload} disabled={saving} />
                        </label>
                      </div>
                      {form.media.length > 0 && (
                        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
                          {form.media.map((item, i) => (
                            <div key={i} className="relative rounded-lg overflow-hidden h-20 bg-slate-100 dark:bg-[#14223A] group">
                              <img src={item.url} alt="" className="w-full h-full object-cover" />
                              <button type="button" onClick={() => setForm({ ...form, media: form.media.filter((_, j) => j !== i) })} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full z-10 opacity-0 group-hover:opacity-100 transition-opacity"><X size={12} /></button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="p-5 bg-ink-50 dark:bg-white dark:bg-[#101D33] rounded-xl border border-ink-100 dark:border-white/10 mb-6">
                      <h3 className="font-semibold text-ink-900 dark:text-[#F5F7F6] mb-3">Project Milestones</h3>
                      <div className="flex gap-2 mb-4">
                        <input type="text" placeholder="Title (e.g. Foundation Complete)" className={inputClass} value={newMilestone.title} onChange={e => setNewMilestone({...newMilestone, title: e.target.value})} />
                        <input type="date" className={inputClass} value={newMilestone.date} onChange={e => setNewMilestone({...newMilestone, date: e.target.value})} />
                        <button onClick={handleAddMilestone} className="px-4 py-2 bg-brand-500 text-white rounded-lg whitespace-nowrap">Add</button>
                      </div>
                      <div className="space-y-2">
                        {milestones.length === 0 && <p className="text-xs text-ink-400">No milestones yet.</p>}
                        {milestones.map((m, idx) => (
                          <div key={idx} className="flex justify-between p-2 bg-white dark:bg-[#14223A] rounded border border-ink-100 dark:border-white/5 text-sm">
                            <span>{m.title}</span>
                            <span className="text-ink-400">{new Date(m.date).toLocaleDateString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-5 bg-ink-50 dark:bg-white dark:bg-[#101D33] rounded-xl border border-ink-100 dark:border-white/10">
                      <h3 className="font-semibold text-ink-900 dark:text-[#F5F7F6] mb-3">Floor Plans</h3>
                      <div className="flex gap-2 mb-4">
                        <input type="text" placeholder="Plan Name (e.g. 2BHK Layout)" className={inputClass} value={newFloorPlanName} onChange={e => setNewFloorPlanName(e.target.value)} />
                        <label className="px-4 py-2 bg-brand-500 text-white rounded-lg whitespace-nowrap cursor-pointer hover:bg-brand-600">
                          Upload & Add
                          <input type="file" className="hidden" accept=".jpg,.png" onChange={handleAddFloorPlan} />
                        </label>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {floorPlans.map((fp, idx) => (
                          <div key={idx} className="p-2 bg-white dark:bg-[#14223A] rounded border border-ink-100 dark:border-white/5 text-sm flex justify-between items-center">
                            <span>{fp.name}</span>
                            <a href={fp.image} target="_blank" className="text-brand-500 text-xs">View</a>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-5 bg-ink-50 dark:bg-white dark:bg-[#101D33] rounded-xl border border-ink-100 dark:border-white/10">
                      <h3 className="font-semibold text-ink-900 dark:text-[#F5F7F6] mb-3">Bank Partners</h3>
                      <div className="flex gap-2 mb-4">
                        <input type="text" placeholder="Bank Name (e.g. HDFC)" className={inputClass} value={newBankPartner.name} onChange={e => setNewBankPartner({...newBankPartner, name: e.target.value})} />
                        <button onClick={handleAddBankPartner} className="px-4 py-2 bg-brand-500 text-white rounded-lg whitespace-nowrap">Add</button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {bankPartners.map((bp, idx) => (
                          <span key={idx} className="px-3 py-1 bg-white dark:bg-[#14223A] rounded-full border border-ink-100 dark:border-white/5 text-xs font-medium">
                            {bp.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {error && <p className="mt-4 text-sm text-orange-600">{error}</p>}

            <div className="flex items-center justify-between mt-6 pt-5 border-t border-ink-100 dark:border-white/10">
              <button
                onClick={() => setStep((s) => Math.max(s - 1, 0))}
                disabled={step === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-ink-200 dark:border-white/15 text-sm font-medium text-ink-600 dark:text-[#B4BFBA] disabled:opacity-40"
              >
                <ArrowLeft size={15} /> Back
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-500 text-white text-sm font-semibold hover:bg-brand-600"
                >
                  Next <ArrowRight size={15} />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-500 text-white text-sm font-semibold hover:bg-brand-600 disabled:opacity-60"
                >
                  <Check size={15} /> {saving ? 'Saving…' : editId ? 'Save changes' : 'Create project'}
                </button>
              )}
            </div>
          </div>
          </div>
        </main>
      </div>
    </div>
  );
}
