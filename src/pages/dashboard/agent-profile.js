import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import { agentAPI, uploadAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiUsers, FiSave } from 'react-icons/fi';
import ImageCropperModal from '@/components/common/ImageCropperModal';
import CircularProgress from '@/components/common/CircularProgress';

export default function AgentProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [teamMembers, setTeamMembers] = useState([]);
  const [saving, setSaving] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [completion, setCompletion] = useState(0);
  const [completionData, setCompletionData] = useState(null);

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
      router.replace('/auth/login?redirect=/dashboard/agent-profile');
    } else if (user.role !== 'agent') {
      router.replace('/dashboard');
    } else {
      fetchProfile();
    }
  }, [authLoading, user, router]);

  const fetchProfile = async () => {
    try {
      const res = await agentAPI.getAll({ user: user._id });
      const agents = res.data.data || [];
      const agentData = agents.find(a => (a.user?._id || a.user) === user._id || (a.user?._id || a.user) === user.id) || agents[0];
      if (agentData) {
        setAgent(agentData);
        setEditForm(agentData);
        setTeamMembers(agentData.teamMembers || []);
        
        try {
          const compRes = await agentAPI.getCompletion(agentData._id);
          setCompletion(compRes.data?.data?.percentage || 0);
          setCompletionData(compRes.data?.data || null);
        } catch (e) {
          console.error('Failed to load completion', e);
        }

        
        // Notify sidebar to refresh its own calculation
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('agentProfileUpdated'));
        }
        
      } else {
        router.replace('/dashboard/agent-verification');
      }
    } catch (err) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = () => {
    setTeamMembers([
      ...teamMembers, 
      { name: '', role: '', email: '', phone: '', designation: '' }
    ]);
  };

  const handleUpdateMember = (index, field, value) => {
    const updated = [...teamMembers];
    updated[index] = { ...updated[index], [field]: value };
    setTeamMembers(updated);
  };

  const handleRemoveMember = (index) => {
    const updated = teamMembers.filter((_, i) => i !== index);
    setTeamMembers(updated);
  };

  const handleSaveTeam = async () => {
    if (!agent?._id) return;
    setSaving(true);
    try {
      await agentAPI.update(agent._id, { teamMembers });
      toast.success('Team updated successfully');
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update team');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const imageSrc = URL.createObjectURL(file);
    setCropperState({
      isOpen: true,
      imageSrc,
      type,
      aspectRatio: type === 'logo' ? 1 : 16 / 9
    });
    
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
    if (!agent?._id) return;
    setSaving(true);
    try {
      const payload = {
        agencyName: editForm.agencyName,
        licenseNumber: editForm.licenseNumber,
        city: editForm.city,
        experienceYears: Number(editForm.experienceYears) || 0,
        description: editForm.description,
        serviceAreas: Array.isArray(editForm.serviceAreas) ? editForm.serviceAreas : editForm.serviceAreas?.split(',').map(s => s.trim()) || [],
        languages: Array.isArray(editForm.languages) ? editForm.languages : editForm.languages?.split(',').map(s => s.trim()) || [],
        socialLinks: editForm.socialLinks || {},
        logo: typeof editForm.logo === 'object' ? editForm.logo.url : editForm.logo,
        coverImage: typeof editForm.coverImage === 'object' ? editForm.coverImage.url : editForm.coverImage,
      };
      await agentAPI.update(agent._id, payload);
      toast.success('Agency updated successfully');
      setShowEditModal(false);
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update agency');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 dark:bg-[#14223A]/50 flex items-center justify-center">Loading...</div>;
  if (!agent) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#14223A] flex flex-col">
      
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
                
        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-white/5">
          <div className="max-w-4xl mx-auto">
            {agent.coverImage && (
              <div className="w-full h-48 md:h-64 rounded-2xl bg-slate-200 dark:bg-[#14223A] mb-6 overflow-hidden relative">
                <img src={agent.coverImage} alt="Cover" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="flex items-center justify-between gap-6 mb-8 flex-wrap">
              <div className="flex items-center gap-6">
                {agent.logo && (
                  <div className="w-20 h-20 bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 shadow-sm p-2 flex shrink-0 items-center justify-center overflow-hidden">
                    <img src={agent.logo} alt="Logo" className="w-full h-full object-contain" />
                  </div>
                )}
                <div>
                  <h1 className="text-3xl font-extrabold text-slate-900 dark:text-[#F5F7F6] mb-2">Agent Profile</h1>
                  <p className="text-slate-600 dark:text-[#B4BFBA]">Manage your agency details and team members.</p>
                </div>
              </div>
              
              <div className="flex shrink-0 relative group">
                <CircularProgress percentage={completion} size={64} strokeWidth={5} label="Profile Completion" />
                
                {/* Tooltip for Completion Breakdown */}
                <div className="absolute top-full right-0 mt-2 w-72 bg-white dark:bg-[#1A2C49] border border-slate-200 dark:border-white/5 rounded-xl shadow-xl p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                  <h4 className="font-bold text-slate-900 dark:text-[#F5F7F6] mb-3">Profile Completion</h4>
                  
                  <div className="space-y-3 mb-4 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600 dark:text-[#B4BFBA]">Basic Profile (40%)</span>
                      <span className="font-semibold text-brand-600">{completionData?.breakdown?.basicInfo || 0}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600 dark:text-[#B4BFBA]">Locality & Details (40%)</span>
                      <span className="font-semibold text-brand-600">{completionData?.breakdown?.areasAndDetails || 0}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600 dark:text-[#B4BFBA]">Social & Team (20%)</span>
                      <span className="font-semibold text-brand-600">{completionData?.breakdown?.socialAndTeam || 0}%</span>
                    </div>
                  </div>

                  {completionData?.missingFields?.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 dark:border-white/5">
                      <p className="text-xs font-semibold text-red-500 mb-2">Missing Fields:</p>
                      <ul className="list-disc pl-4 space-y-1">
                        {completionData.missingFields.map((field, i) => (
                          <li key={i} className="text-xs text-slate-500 dark:text-slate-400">{field}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm mb-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6]">Agency Information</h2>
                <button 
                  onClick={() => setShowEditModal(true)}
                  className="text-sm font-bold text-brand-600 hover:text-brand-700"
                >
                  Edit Agency Info
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-[#B4BFBA] mb-1">Agency Name</label>
                  <p className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{agent.agencyName || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-[#B4BFBA] mb-1">License No.</label>
                  <p className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{agent.licenseNumber || 'N/A'}</p>
                </div>
                {agent.city && (
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-[#B4BFBA] mb-1">City</label>
                    <p className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{agent.city}</p>
                  </div>
                )}
                {(agent.experienceYears !== undefined && agent.experienceYears !== null) && (
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-[#B4BFBA] mb-1">Experience</label>
                    <p className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{agent.experienceYears} Years</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
                    <FiUsers className="text-brand-600" /> Team Members
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Add agents that work under your agency</p>
                </div>
                <button 
                  onClick={handleAddMember}
                  className="bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <FiPlus /> Add Member
                </button>
              </div>

              <div className="space-y-4 mb-6">
                {teamMembers.map((member, idx) => (
                  <div key={idx} className="border border-slate-200 dark:border-white/5 rounded-xl p-5 relative">
                    <button 
                      onClick={() => handleRemoveMember(idx)} 
                      className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <FiTrash2 />
                    </button>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Name</label>
                        <input 
                          type="text" 
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                          value={member.name}
                          onChange={e => handleUpdateMember(idx, 'name', e.target.value)}
                          placeholder="Full Name"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Designation</label>
                        <input 
                          type="text" 
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                          value={member.designation}
                          onChange={e => handleUpdateMember(idx, 'designation', e.target.value)}
                          placeholder="e.g. Senior Broker"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Email</label>
                        <input 
                          type="email" 
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                          value={member.email}
                          onChange={e => handleUpdateMember(idx, 'email', e.target.value)}
                          placeholder="Email Address"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-[#B4BFBA] mb-1.5">Phone</label>
                        <input 
                          type="text" 
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-[#F5F7F6]"
                          value={member.phone}
                          onChange={e => handleUpdateMember(idx, 'phone', e.target.value)}
                          placeholder="Phone Number"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                
                {teamMembers.length === 0 && (
                  <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl">
                    <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">No team members added yet.</p>
                  </div>
                )}
              </div>

              {teamMembers.length > 0 && (
                <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-white/5">
                  <button 
                    onClick={handleSaveTeam}
                    disabled={saving}
                    className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <FiSave /> {saving ? 'Saving...' : 'Save Team Members'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Edit Agency Info Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-white/5">
              <h3 className="font-bold text-xl text-slate-900 dark:text-[#F5F7F6]">Edit Agency Info</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <form onSubmit={handleUpdateProfile} className="flex flex-col flex-1 overflow-hidden">
              <div className="overflow-y-auto p-6 flex-1">
                <div className="space-y-6">
                  
                  {/* Image Uploads */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Agency Logo</label>
                      <div className="flex items-center gap-3">
                        {typeof editForm.logo === 'string' && editForm.logo.trim() !== '' && (
                          <div className="relative group">
                            <img 
                              src={editForm.logo} 
                              alt="Logo" 
                              className="w-16 h-16 object-contain rounded border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] p-1"
                              onError={(e) => { e.target.style.display='none'; }}
                            />
                            <button 
                              type="button"
                              onClick={() => setEditForm({...editForm, logo: ''})}
                              className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                            >
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                          </div>
                        )}
                        <label className="cursor-pointer bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center transition-colors">
                          {uploadingLogo ? 'Uploading...' : 'Choose File'}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'logo')} disabled={uploadingLogo} />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Cover Image</label>
                      <div className="flex items-center gap-3">
                        {typeof editForm.coverImage === 'string' && editForm.coverImage.trim() !== '' && (
                          <div className="relative group">
                            <img 
                              src={editForm.coverImage} 
                              alt="Cover" 
                              className="w-24 h-16 object-cover rounded border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A]"
                              onError={(e) => { e.target.style.display='none'; }}
                            />
                            <button 
                              type="button"
                              onClick={() => setEditForm({...editForm, coverImage: ''})}
                              className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                            >
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                          </div>
                        )}
                        <label className="cursor-pointer bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center transition-colors">
                          {uploadingCover ? 'Uploading...' : 'Choose File'}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'coverImage')} disabled={uploadingCover} />
                        </label>
                      </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Agency Name <span className="text-red-500">*</span></label>
                    <input required type="text" value={editForm.agencyName || ''} onChange={(e) => setEditForm({...editForm, agencyName: e.target.value})} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">License Number</label>
                    <input type="text" value={editForm.licenseNumber || ''} onChange={(e) => setEditForm({...editForm, licenseNumber: e.target.value})} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">City <span className="text-red-500">*</span></label>
                    <input required type="text" value={editForm.city || ''} onChange={(e) => setEditForm({...editForm, city: e.target.value})} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" placeholder="e.g. Hyderabad" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Experience (Years)</label>
                    <input type="number" min="0" value={editForm.experienceYears ?? ''} onChange={(e) => setEditForm({...editForm, experienceYears: e.target.value})} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" placeholder="e.g. 5" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Description</label>
                  <textarea rows="3" value={editForm.description || ''} onChange={(e) => setEditForm({...editForm, description: e.target.value})} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Service Areas (comma separated)</label>
                    <input type="text" value={Array.isArray(editForm.serviceAreas) ? editForm.serviceAreas.join(', ') : editForm.serviceAreas || ''} onChange={(e) => setEditForm({...editForm, serviceAreas: e.target.value})} placeholder="e.g. Kondapur, Gachibowli" className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Languages (comma separated)</label>
                    <input type="text" value={Array.isArray(editForm.languages) ? editForm.languages.join(', ') : editForm.languages || ''} onChange={(e) => setEditForm({...editForm, languages: e.target.value})} placeholder="e.g. English, Telugu, Hindi" className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-[#F5F7F6] mb-3">Social Links</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">LinkedIn</label>
                      <input type="url" value={editForm.socialLinks?.linkedin || ''} onChange={(e) => setEditForm({...editForm, socialLinks: {...editForm.socialLinks, linkedin: e.target.value}})} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg text-sm text-slate-900 dark:text-[#F5F7F6]" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Facebook</label>
                      <input type="url" value={editForm.socialLinks?.facebook || ''} onChange={(e) => setEditForm({...editForm, socialLinks: {...editForm.socialLinks, facebook: e.target.value}})} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg text-sm text-slate-900 dark:text-[#F5F7F6]" />
                    </div>
                  </div>
                </div>
              </div>
              </div>
              <div className="p-6 border-t border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]/50 flex justify-end gap-3">
                <button type="button" onClick={() => setShowEditModal(false)} className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-[#B4BFBA] bg-white dark:bg-[#14223A] hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-white/5 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-colors disabled:opacity-50">{saving ? 'Saving...' : 'Save Agency Info'}</button>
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
