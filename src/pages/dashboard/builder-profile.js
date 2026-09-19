import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';

import { builderAPI, uploadAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiAward, FiCheckCircle, FiEdit2, FiX, FiImage, FiUploadCloud, FiMapPin, FiCalendar, FiGrid } from 'react-icons/fi';
import ImageCropperModal from '@/components/common/ImageCropperModal';
import CircularProgress from '@/components/common/CircularProgress';


export default function BuilderProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [builder, setBuilder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAwardModal, setShowAwardModal] = useState(false);
  const [newAward, setNewAward] = useState({ title: '', issuedBy: '', year: new Date().getFullYear(), category: 'architecture', certificateUrl: '' });

  const [showAccreditationModal, setShowAccreditationModal] = useState(false);
  const [newAccreditation, setNewAccreditation] = useState({ name: '', body: '', certificateUrl: '', validUntil: '' });

  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [completion, setCompletion] = useState(0);

  // Services state
  const [services, setServices] = useState([]);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [serviceForm, setServiceForm] = useState({ name: '', description: '' });
  const [editingServiceIdx, setEditingServiceIdx] = useState(null);
  const [savingService, setSavingService] = useState(false);

  // Portfolio state
  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  const [portfolioForm, setPortfolioForm] = useState({ title: '', description: '', completionYear: '', location: '' });
  const [portfolioImages, setPortfolioImages] = useState([]);
  const [uploadingPortfolioImages, setUploadingPortfolioImages] = useState(false);
  const [savingPortfolio, setSavingPortfolio] = useState(false);
  const [editingPortfolioId, setEditingPortfolioId] = useState(null);

  // Cropper State
  const [cropperState, setCropperState] = useState({
    isOpen: false,
    imageSrc: null,
    type: null,
    aspectRatio: 1
  });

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
      const builderData = res.data.data;
      if (builderData) {
        setBuilder(builderData);
        setEditForm(builderData);
        setServices(builderData.services || []);
          try {
            const compRes = await builderAPI.getCompletion(builderData._id);
            setCompletion(compRes.data?.data?.percentage || 0);
            window.dispatchEvent(new Event('builderProfileUpdated'));
          } catch (e) {
            console.error('Failed to load completion', e);
          }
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
      const payload = { ...newAward, year: Number(newAward.year) };
      if (!payload.certificateUrl) delete payload.certificateUrl;

      await builderAPI.addAward(builder._id, payload);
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
      if (err.response?.status === 404) fetchProfile();
      else toast.error('Failed to remove award');
    }
  };

  const handleAddAccreditation = async (e) => {
    e.preventDefault();
    if (!builder?._id) return;
    try {
      const payload = { ...newAccreditation };
      if (!payload.certificateUrl) delete payload.certificateUrl;
      if (!payload.validUntil) delete payload.validUntil;

      await builderAPI.addAccreditation(builder._id, payload);
      toast.success('Accreditation added successfully');
      setShowAccreditationModal(false);
      setNewAccreditation({ name: '', body: '', certificateUrl: '', validUntil: '' });
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add accreditation');
    }
  };

  const handleRemoveAccreditation = async (accreditationId) => {
    if (!window.confirm('Are you sure you want to remove this accreditation?')) return;
    try {
      await builderAPI.removeAccreditation(builder._id, accreditationId);
      toast.success('Accreditation removed');
      fetchProfile();
    } catch (err) {
      if (err.response?.status === 404) fetchProfile();
      else toast.error('Failed to remove accreditation');
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!builder?._id) return;
    setSavingService(true);
    try {
      let updatedServices;
      const serviceString = serviceForm.description.trim()
        ? `${serviceForm.name.trim()} || ${serviceForm.description.trim()}`
        : serviceForm.name.trim();
      if (editingServiceIdx !== null) {
        updatedServices = services.map((s, i) => i === editingServiceIdx ? serviceString : s);
      } else {
        updatedServices = [...services, serviceString];
      }
      await builderAPI.update(builder._id, { services: updatedServices });
      setServices(updatedServices);
      toast.success(`Service ${editingServiceIdx !== null ? 'updated' : 'added'} successfully!`);
      setShowServiceModal(false);
      setServiceForm({ name: '', description: '' });
      setEditingServiceIdx(null);
    } catch (err) {
      toast.error('Failed to save service');
    } finally {
      setSavingService(false);
    }
  };

  const handleDeleteService = async (idx) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      const updatedServices = services.filter((_, i) => i !== idx);
      await builderAPI.update(builder._id, { services: updatedServices });
      setServices(updatedServices);
      toast.success('Service removed');
    } catch (err) {
      toast.error('Failed to remove service');
    }
  };

  const handlePortfolioImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploadingPortfolioImages(true);
    try {
      const formData = new FormData();
      files.forEach(f => formData.append('images', f));
      const res = await uploadAPI.uploadPropertyImages(formData);
      const urls = (res.data.data || []).map(f => f.url || f);
      setPortfolioImages(prev => [...prev, ...urls]);
      toast.success(`${urls.length} image(s) uploaded`);
    } catch (err) {
      toast.error('Failed to upload images');
    } finally {
      setUploadingPortfolioImages(false);
      e.target.value = '';
    }
  };

  const handleSavePortfolioItem = async (e) => {
    e.preventDefault();
    if (!builder?._id || !portfolioForm.title.trim()) return;
    setSavingPortfolio(true);
    try {
      const payload = {
        title: portfolioForm.title.trim(),
        description: portfolioForm.description.trim() || undefined,
        completionYear: portfolioForm.completionYear ? Number(portfolioForm.completionYear) : undefined,
        location: portfolioForm.location.trim() || undefined,
        images: portfolioImages,
      };
      if (editingPortfolioId) {
        await builderAPI.updatePortfolioItem(builder._id, editingPortfolioId, payload);
        toast.success('Portfolio item updated!');
      } else {
        await builderAPI.addPortfolioItem(builder._id, payload);
        toast.success('Portfolio item added!');
      }
      setShowPortfolioModal(false);
      setPortfolioForm({ title: '', description: '', completionYear: '', location: '' });
      setPortfolioImages([]);
      setEditingPortfolioId(null);
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save portfolio item');
    } finally {
      setSavingPortfolio(false);
    }
  };

  const handleDeletePortfolioItem = async (portfolioId) => {
    if (!window.confirm('Remove this portfolio project?')) return;
    try {
      await builderAPI.deletePortfolioItem(builder._id, portfolioId);
      toast.success('Portfolio item removed');
      fetchProfile();
    } catch (err) {
      if (err.response?.status === 404) fetchProfile();
      else toast.error('Failed to remove portfolio item');
    }
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create a local object URL for the cropper
    const imageSrc = URL.createObjectURL(file);
    setCropperState({
      isOpen: true,
      imageSrc,
      type,
      aspectRatio: type === 'logo' ? 1 : 16 / 9
    });
    
    // Reset file input
    e.target.value = '';
  };

  const handleCropComplete = async (croppedFile) => {
    const { type } = cropperState;
    setCropperState({ isOpen: false, imageSrc: null, type: null, aspectRatio: 1 });

    const formData = new FormData();
    formData.append('image', croppedFile);

    if (type === 'logo') setUploadingLogo(true);
    else setUploadingCover(true);

    try {
      const res = await uploadAPI.uploadProfileImage(formData);
      if (res.data.data?.[0]) {
        const imageUrl = res.data.data[0].url || res.data.data[0];
        setEditForm(prev => ({ ...prev, [type]: imageUrl }));
        toast.success(`${type === 'logo' ? 'Logo' : 'Cover image'} uploaded`);
      }
    } catch (err) {
      toast.error(`Failed to upload ${type}`);
    } finally {
      if (type === 'logo') setUploadingLogo(false);
      else setUploadingCover(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!builder?._id) return;
    setSaving(true);
    try {
      const payload = {
        name: editForm.name,
        description: editForm.description,
        establishedYear: Number(editForm.establishedYear),
        contactEmail: editForm.contactEmail,
        contactPhone: editForm.contactPhone,
        website: editForm.website,
        city: editForm.city,
        logo: editForm.logo ? (typeof editForm.logo === 'object' ? editForm.logo.url : editForm.logo) : undefined,
        coverImage: editForm.coverImage ? (typeof editForm.coverImage === 'object' ? editForm.coverImage.url : editForm.coverImage) : undefined,
      };
      await builderAPI.update(builder._id, payload);
      toast.success('Profile updated successfully');
      setShowEditModal(false);
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 dark:bg-[#14223A]/50 flex items-center justify-center">Loading...</div>;
  if (!builder) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#14223A] flex flex-col">
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">

        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-white/5">
          <div className="max-w-4xl mx-auto">
            {/* Hero Section */}
            <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm mb-8">
              <div className="h-48 bg-slate-200 dark:bg-slate-700 relative rounded-t-2xl overflow-hidden">
                {builder.coverImage ? (
                  <img src={builder.coverImage} alt="Cover" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-brand-500 to-brand-700 opacity-20"></div>
                )}
              </div>
              <div className="px-8 pb-8 relative z-10 pt-6">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-4 items-start">
                    <div className="flex gap-6 items-center">
                      <div className="w-24 h-24 rounded-xl bg-white dark:bg-[#14223A] p-1 border-4 border-slate-100 dark:border-white/5 shadow-lg shrink-0 overflow-hidden">
                        {builder.logo ? (
                          <img src={builder.logo} alt="Logo" className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <div className="w-full h-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center rounded-lg text-2xl font-bold">
                            {builder.name?.charAt(0)}
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
                        {builder.name} 
                        {builder.isVerified && <FiCheckCircle className="text-brand-500 size-5" />}
                      </h1>
                      <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">{builder.city} • Est. {builder.establishedYear}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-col items-end gap-6">
                    <button
                      onClick={() => router.push('/dashboard/builder-verification')}
                      className="px-4 py-2 bg-slate-100 dark:bg-[#14223A] hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-[#F5F7F6] text-sm font-bold rounded-lg transition-colors"
                    >
                      Edit Profile
                    </button>
                    <div className="hidden md:block relative group cursor-help">
                      <CircularProgress percentage={completion} size={64} strokeWidth={5} label="PROFILE COMPLETION" />
                      <div className="absolute top-full mt-2 right-0 w-64 p-4 bg-slate-900 dark:bg-slate-800 text-white text-xs rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none">
                        <p className="font-bold mb-2 text-white text-[13px]">Completion Breakdown:</p>
                        <ul className="space-y-1.5 text-slate-300">
                          <li><span className="font-semibold text-white">Basic Info (40%):</span> Name, Est. Year, Description, Logo, Cover</li>
                          <li><span className="font-semibold text-white">Contact (30%):</span> City, Email, Phone, Website</li>
                          <li><span className="font-semibold text-white">Showcase (30%):</span> Portfolio (3+ items), Awards, Accreditations</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {builder.description && (
              <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm mb-8">
                <h3 className="text-[15px] font-bold text-slate-900 dark:text-[#F5F7F6] mb-2">About Company</h3>
                <p className="text-slate-600 dark:text-[#B4BFBA] text-[14px] leading-relaxed whitespace-pre-wrap">{builder.description}</p>
              </div>
            )}

            <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm mb-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center">
                  Basic Information
                  <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">70%</span>
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">
                    Company Name <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                  </label>
                  <p className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{builder.name}</p>
                </div>
                <div>
                  <label className="block text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">
                    Established Year <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                  </label>
                  <p className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{builder.establishedYear || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">
                    City <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                  </label>
                  <p className="font-semibold text-slate-900 dark:text-[#F5F7F6] capitalize">{builder.city || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">
                    Contact Email <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                  </label>
                  <p className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{builder.contactEmail || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">
                    Contact Phone <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                  </label>
                  <p className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{builder.contactPhone || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">
                    Website <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                  </label>
                  <p className="font-semibold text-slate-900 dark:text-[#F5F7F6] truncate">
                    {builder.website ? <a href={builder.website} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">{builder.website}</a> : '-'}
                  </p>
                </div>
              </div>
            </div>

            {/* Services Section */}
            <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm mt-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
                    <FiCheckCircle className="text-brand-600" /> Our Services
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Services you offer, shown on your public profile</p>
                </div>
              <button
                  onClick={() => { setServiceForm({ name: '' }); setEditingServiceIdx(null); setShowServiceModal(true); }}
                  className="bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <FiPlus /> Add Service
                </button>
              </div>

              {services.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {services.map((service, idx) => (
                    <div key={idx} className="border border-slate-200 dark:border-white/5 rounded-xl p-5 flex flex-col justify-between group">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-sm">{service.split(' || ')[0] || service}</h3>
                        {service.split(' || ')[1] && <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mt-1 leading-relaxed">{service.split(' || ')[1]}</p>}
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex justify-end gap-3">
                        <button
                          onClick={() => { setServiceForm({ name: service.split(' || ')[0] || service, description: service.split(' || ')[1] || '' }); setEditingServiceIdx(idx); setShowServiceModal(true); }}
                          className="text-brand-600 hover:text-brand-700 text-xs font-bold flex items-center gap-1 transition-colors"
                        >
                          <FiEdit2 size={12} /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteService(idx)}
                          className="text-red-500 hover:text-red-700 text-xs font-bold flex items-center gap-1 transition-colors"
                        >
                          <FiTrash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl">
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">No services added yet. Add services to showcase what you offer.</p>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
                    <FiAward className="text-brand-600" /> Awards & Accreditations
                    <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Highlight your achievements on your public profile</p>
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
                    <div key={award._id} className="border border-slate-200 dark:border-white/5 rounded-xl p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-sm pr-4 leading-tight">{award.title}</h3>
                          {award.isVerified ? (
                            <span className="flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded shrink-0"><FiCheckCircle className="mr-1 size-3" /> Verified</span>
                          ) : (
                            <span className="text-[10px] font-bold text-yellow-700 bg-yellow-50 px-2 py-0.5 rounded shrink-0">Pending Review</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mb-1">Issued by: <span className="font-medium text-slate-700 dark:text-[#B4BFBA]">{award.issuedBy}</span></p>
                        <p className="text-xs text-slate-500 dark:text-[#B4BFBA]">Year: {award.year} • Category: <span className="capitalize">{award.category?.replace('_', ' ')}</span></p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex justify-end">
                        <button onClick={() => handleRemoveAward(award._id)} className="text-red-500 hover:text-red-700 text-xs font-bold flex items-center gap-1 transition-colors">
                          <FiTrash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl">
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">No awards added yet.</p>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm mt-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
                    <FiCheckCircle className="text-brand-600" /> Accreditations
                    <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Add licenses, ISO certs, RERA registrations, etc.</p>
                </div>
                <button
                  onClick={() => setShowAccreditationModal(true)}
                  className="bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <FiPlus /> Add Accreditation
                </button>
              </div>

              {builder.accreditations?.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {builder.accreditations.map((acc) => (
                    <div key={acc._id} className="border border-slate-200 dark:border-white/5 rounded-xl p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-sm pr-4 leading-tight">{acc.name}</h3>
                          {acc.isVerified ? (
                            <span className="flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded shrink-0"><FiCheckCircle className="mr-1 size-3" /> Verified</span>
                          ) : (
                            <span className="text-[10px] font-bold text-yellow-700 bg-yellow-50 px-2 py-0.5 rounded shrink-0">Pending Review</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mb-1">Body: <span className="font-medium text-slate-700 dark:text-[#B4BFBA]">{acc.body}</span></p>
                        {acc.validUntil && <p className="text-xs text-slate-500 dark:text-[#B4BFBA]">Valid Until: {new Date(acc.validUntil).toLocaleDateString()}</p>}
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex justify-end">
                        <button onClick={() => handleRemoveAccreditation(acc._id)} className="text-red-500 hover:text-red-700 text-xs font-bold flex items-center gap-1 transition-colors">
                          <FiTrash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl">
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">No accreditations added yet.</p>
                </div>
              )}
            </div>
            {/* Portfolio Section */}
            <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm mt-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
                    <FiImage className="text-brand-600" /> Portfolio
                    <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">20%</span>
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Showcase your completed projects with images. Add 3 projects to complete.</p>
                </div>
                <button
                  onClick={() => { setPortfolioForm({ title: '', description: '', completionYear: '', location: '' }); setPortfolioImages([]); setEditingPortfolioId(null); setShowPortfolioModal(true); }}
                  className="bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <FiPlus /> Add Project
                </button>
              </div>

              {builder.portfolio?.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-6">
                  {builder.portfolio.map((item) => (
                    <div key={item._id} className="border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden bg-white dark:bg-[#14223A] shadow-sm hover:shadow-md transition-shadow group flex flex-col">
                      {item.images?.length > 0 ? (
                        <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
                          <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          {item.images.length > 1 && (
                            <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold rounded-lg flex items-center gap-1">
                              <FiImage size={12} /> +{item.images.length - 1}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="h-48 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center border-b border-slate-100 dark:border-white/5">
                          <FiGrid size={32} className="text-slate-300 dark:text-slate-600" />
                        </div>
                      )}
                      <div className="p-5 flex flex-col flex-1">
                        <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-lg mb-1.5 leading-snug">{item.title}</h3>
                        {item.description && <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-4 line-clamp-2 leading-relaxed">{item.description}</p>}
                        
                        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                          <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-[#B4BFBA]">
                            {item.location && <span className="flex items-center gap-1 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-md"><FiMapPin className="text-brand-500" /> {item.location}</span>}
                            {item.completionYear && <span className="flex items-center gap-1 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-md"><FiCalendar className="text-brand-500" /> {item.completionYear}</span>}
                          </div>
                          <div className="flex justify-end gap-2 shrink-0">
                            <button
                              onClick={() => { setPortfolioForm({ title: item.title, description: item.description || '', completionYear: item.completionYear || '', location: item.location || '' }); setPortfolioImages(item.images || []); setEditingPortfolioId(item._id); setShowPortfolioModal(true); }}
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800 text-brand-600 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                              title="Edit Project"
                            >
                              <FiEdit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeletePortfolioItem(item._id)}
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800 text-red-500 hover:bg-red-50 transition-colors"
                              title="Remove Project"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl">
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">No portfolio projects added yet. Showcase your best work!</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-white/5">
              <h3 className="font-bold text-xl text-slate-900 dark:text-[#F5F7F6]">Edit Profile</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <FiTrash2 className="hidden" /> {/* just to import icon correctly if needed */}
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="p-6 overflow-y-auto flex-1">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Company Logo <span className="text-red-500">*</span></label>
                    <div className="flex items-center gap-3">
                      {typeof editForm.logo === 'string' && editForm.logo.trim() !== '' && (
                        <img 
                          src={editForm.logo} 
                          alt="Logo" 
                          onError={(e) => e.target.style.display = 'none'}
                          className="w-12 h-12 object-contain rounded border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A]" 
                        />
                      )}
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'logo')} disabled={uploadingLogo} className="w-full text-sm text-slate-500 dark:text-[#B4BFBA] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Cover Image <span className="text-red-500">*</span></label>
                    <div className="flex items-center gap-3">
                      {typeof editForm.coverImage === 'string' && editForm.coverImage.trim() !== '' && (
                        <img 
                          src={editForm.coverImage} 
                          alt="Cover" 
                          onError={(e) => e.target.style.display = 'none'}
                          className="w-16 h-12 object-cover rounded border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A]" 
                        />
                      )}
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'coverImage')} disabled={uploadingCover} className="w-full text-sm text-slate-500 dark:text-[#B4BFBA] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Company Name <span className="text-red-500">*</span></label>
                    <input required minLength={2} type="text" value={editForm.name || ''} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Established Year</label>
                    <input type="number" value={editForm.establishedYear || ''} onChange={(e) => setEditForm({ ...editForm, establishedYear: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">City <span className="text-red-500">*</span></label>
                    <input required minLength={1} type="text" value={editForm.city || ''} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Website</label>
                    <input type="url" value={editForm.website || ''} onChange={(e) => setEditForm({ ...editForm, website: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Contact Email</label>
                    <input type="email" value={editForm.contactEmail || ''} onChange={(e) => setEditForm({ ...editForm, contactEmail: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Contact Phone</label>
                    <input type="tel" value={editForm.contactPhone || ''} onChange={(e) => setEditForm({ ...editForm, contactPhone: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Description</label>
                  <textarea rows="4" value={editForm.description || ''} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                </div>
              </div>
              <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-slate-100 dark:border-white/5">
                <button type="button" onClick={() => setShowEditModal(false)} className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-[#B4BFBA] bg-slate-100 dark:bg-[#14223A] hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-colors disabled:opacity-50">{saving ? 'Saving...' : 'Save Profile'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAwardModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-white/5">
              <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-lg">Add New Award</h3>
            </div>

            <form onSubmit={handleAddAward} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Award Title</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                  value={newAward.title}
                  onChange={e => setNewAward({ ...newAward, title: e.target.value })}
                  placeholder="e.g. Excellence Award"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Issued By</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                  value={newAward.issuedBy}
                  onChange={e => setNewAward({ ...newAward, issuedBy: e.target.value })}
                  placeholder="e.g. Industry Association"
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Year</label>
                  <input
                    type="number"
                    required
                    min="1900"
                    max={new Date().getFullYear()}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                    value={newAward.year}
                    onChange={e => setNewAward({ ...newAward, year: e.target.value })}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Category</label>
                  <select
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                    value={newAward.category}
                    onChange={e => setNewAward({ ...newAward, category: e.target.value })}
                  >
                    <option value="architecture">Architecture</option>
                    <option value="sustainability">Sustainability</option>
                    <option value="delivery_excellence">Delivery Excellence</option>
                    <option value="luxury">Luxury</option>
                    <option value="affordable_housing">Affordable Housing</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowAwardModal(false)} className="flex-1 py-3 text-slate-600 dark:text-[#B4BFBA] font-bold text-sm bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl transition-colors">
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

      {showAccreditationModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-white/5">
              <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-lg">Add New Accreditation</h3>
            </div>

            <form onSubmit={handleAddAccreditation} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Accreditation Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                  value={newAccreditation.name}
                  onChange={e => setNewAccreditation({ ...newAccreditation, name: e.target.value })}
                  placeholder="e.g. RERA Registered Builder"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Issuing Body</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                  value={newAccreditation.body}
                  onChange={e => setNewAccreditation({ ...newAccreditation, body: e.target.value })}
                  placeholder="e.g. TS RERA Authority"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Valid Until (Optional)</label>
                <input
                  type="date"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                  value={newAccreditation.validUntil}
                  onChange={e => setNewAccreditation({ ...newAccreditation, validUntil: e.target.value })}
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowAccreditationModal(false)} className="flex-1 py-3 text-slate-600 dark:text-[#B4BFBA] font-bold text-sm bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-3 bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 rounded-xl transition-colors">
                  Add Accreditation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Service Modal */}
      {showServiceModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
              <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-lg">{editingServiceIdx !== null ? 'Edit Service' : 'Add New Service'}</h3>
              <button onClick={() => setShowServiceModal(false)} className="text-slate-400 hover:text-slate-600">
                <FiX size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveService} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Service Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                  placeholder="e.g. Residential Projects"
                  value={serviceForm.name}
                  onChange={e => setServiceForm({ ...serviceForm, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Description <span className="font-normal text-slate-400">(optional)</span></label>
                <textarea
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6] resize-none"
                  placeholder="e.g. Modern homes for family living..."
                  value={serviceForm.description}
                  onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })}
                />
              </div>
              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setShowServiceModal(false)} className="flex-1 py-3 text-slate-600 dark:text-[#B4BFBA] font-bold text-sm bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={savingService} className="flex-1 py-3 bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 rounded-xl transition-colors disabled:opacity-50">
                  {savingService ? 'Saving...' : editingServiceIdx !== null ? 'Update Service' : 'Add Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Portfolio Add/Edit Modal */}
      {showPortfolioModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-white/5">
              <h3 className="font-bold text-xl text-slate-900 dark:text-[#F5F7F6]">{editingPortfolioId ? 'Edit Project' : 'Add Portfolio Project'}</h3>
              <button onClick={() => setShowPortfolioModal(false)} className="text-slate-400 hover:text-slate-600"><FiX size={22} /></button>
            </div>
            <form onSubmit={handleSavePortfolioItem} className="p-6 overflow-y-auto flex-1 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Project Title <span className="text-red-500">*</span></label>
                <input required type="text" value={portfolioForm.title} onChange={(e) => setPortfolioForm({ ...portfolioForm, title: e.target.value })} placeholder="e.g. Prestige Lake Ridge" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6] text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Description</label>
                <textarea rows="3" value={portfolioForm.description} onChange={(e) => setPortfolioForm({ ...portfolioForm, description: e.target.value })} placeholder="Brief about the project..." className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6] text-sm resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Location</label>
                  <input type="text" value={portfolioForm.location} onChange={(e) => setPortfolioForm({ ...portfolioForm, location: e.target.value })} placeholder="e.g. Bangalore" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6] text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Completion Year</label>
                  <input type="number" value={portfolioForm.completionYear} onChange={(e) => setPortfolioForm({ ...portfolioForm, completionYear: e.target.value })} placeholder="e.g. 2023" min="1990" max={new Date().getFullYear() + 5} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6] text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2">Project Images</label>
                {portfolioImages.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {portfolioImages.map((img, i) => (
                      <div key={i} className="relative group aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-white/5">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => setPortfolioImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <FiX size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <label className="flex items-center gap-2 cursor-pointer px-4 py-2.5 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl hover:border-brand-400 transition-colors text-sm text-slate-500 dark:text-[#B4BFBA]">
                  <FiUploadCloud size={18} />
                  {uploadingPortfolioImages ? 'Uploading...' : 'Upload Images (multiple)'}
                  <input type="file" accept="image/*" multiple onChange={handlePortfolioImageUpload} disabled={uploadingPortfolioImages} className="hidden" />
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-white/5">
                <button type="button" onClick={() => setShowPortfolioModal(false)} className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-[#B4BFBA] bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={savingPortfolio || uploadingPortfolioImages} className="px-5 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-colors disabled:opacity-50">{savingPortfolio ? 'Saving...' : editingPortfolioId ? 'Update Project' : 'Add Project'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Cropper Modal */}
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
