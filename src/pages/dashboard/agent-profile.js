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

  // Team Modal State
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [editingTeamMemberId, setEditingTeamMemberId] = useState(null);
  const [teamForm, setTeamForm] = useState({ name: '', role: 'associate', email: '', phone: '', designation: '' });
  const [savingTeam, setSavingTeam] = useState(false);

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

  const handleOpenTeamModal = (member = null) => {
    if (member) {
      setEditingTeamMemberId(member._id);
      setTeamForm({
        name: member.name || '',
        role: member.role || 'associate',
        email: member.email || '',
        phone: member.phone || '',
        designation: member.designation || ''
      });
    } else {
      setEditingTeamMemberId(null);
      setTeamForm({ name: '', role: 'associate', email: '', phone: '', designation: '' });
    }
    setShowTeamModal(true);
  };

  const handleSaveTeamMember = async (e) => {
    e.preventDefault();
    if (!agent?._id || !teamForm.name.trim()) return;
    setSavingTeam(true);
    try {
      const payload = { ...teamForm, role: teamForm.role || 'associate' };
      if (!payload.email) delete payload.email;

      if (editingTeamMemberId) {
        await agentAPI.updateTeamMember(agent._id, editingTeamMemberId, payload);
        toast.success('Team member updated');
      } else {
        await agentAPI.addTeamMember(agent._id, payload);
        toast.success('Team member added');
      }
      setShowTeamModal(false);
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save team member');
    } finally {
      setSavingTeam(false);
    }
  };

  const handleDeleteTeamMember = async (memberId) => {
    if (!window.confirm('Remove this team member?')) return;
    try {
      await agentAPI.removeTeamMember(agent._id, memberId);
      toast.success('Team member removed');
      fetchProfile();
    } catch (err) {
      toast.error('Failed to remove team member');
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
        serviceAreas: (Array.isArray(editForm.serviceAreas) ? editForm.serviceAreas : (editForm.serviceAreas ? String(editForm.serviceAreas).split(',') : [])).map(s => s.trim()).filter(Boolean),
        languages: (Array.isArray(editForm.languages) ? editForm.languages : (editForm.languages ? String(editForm.languages).split(',') : [])).map(s => s.trim()).filter(Boolean),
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
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-8 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
                    <FiUsers className="text-brand-600" /> Team Members
                    <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Add agents that work under your agency</p>
                </div>
                <button 
                  onClick={() => handleOpenTeamModal()}
                  className="bg-brand-50 hover:bg-brand-100 text-brand-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <FiPlus /> Add Member
                </button>
              </div>

          <div className="space-y-4">
            {teamMembers.map((member, idx) => (
              <div key={idx} className="border border-slate-200 dark:border-white/5 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-lg">{member.name}</h4>
                  {member.designation && <p className="text-sm font-semibold text-brand-600">{member.designation}</p>}
                  <div className="flex flex-wrap items-center gap-4 mt-2">
                    {member.email && (
                      <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-[#B4BFBA]">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                        {member.email}
                      </div>
                    )}
                    {member.phone && (
                      <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-[#B4BFBA]">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                        {member.phone}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleOpenTeamModal(member)}
                    className="p-2 text-slate-400 hover:text-brand-600 bg-slate-50 hover:bg-brand-50 dark:bg-white/5 dark:hover:bg-brand-500/10 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button
                    onClick={() => handleDeleteTeamMember(member._id)}
                    className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-red-50 dark:bg-white/5 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}

            {teamMembers.length === 0 && (
              <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl">
                <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">No team members added yet.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>

    {/* Edit Agency Info Modal */ }
  {
    showEditModal && (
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
                    <label className="flex items-center text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                      Agency Logo
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                    </label>
                    <div className="flex items-center gap-3">
                      {typeof editForm.logo === 'string' && editForm.logo.trim() !== '' && (
                        <div className="relative group">
                          <img
                            src={editForm.logo}
                            alt="Logo"
                            className="w-16 h-16 object-contain rounded border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] p-1"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                          <button
                            type="button"
                            onClick={() => setEditForm({ ...editForm, logo: '' })}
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
                    <label className="flex items-center text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                      Cover Image
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                    </label>
                    <div className="flex items-center gap-3">
                      {typeof editForm.coverImage === 'string' && editForm.coverImage.trim() !== '' && (
                        <div className="relative group">
                          <img
                            src={editForm.coverImage}
                            alt="Cover"
                            className="w-24 h-16 object-cover rounded border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A]"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                          <button
                            type="button"
                            onClick={() => setEditForm({ ...editForm, coverImage: '' })}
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
                    <label className="flex items-center text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                      Agency Name <span className="text-red-500 ml-1">*</span>
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                    </label>
                    <input required type="text" value={editForm.agencyName || ''} onChange={(e) => setEditForm({ ...editForm, agencyName: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                      License Number
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                    </label>
                    <input type="text" value={editForm.licenseNumber || ''} onChange={(e) => setEditForm({ ...editForm, licenseNumber: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                      City <span className="text-red-500 ml-1">*</span>
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                    </label>
                    <input required type="text" value={editForm.city || ''} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" placeholder="e.g. Hyderabad" />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                      Experience (Years)
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">5%</span>
                    </label>
                    <input type="number" min="0" value={editForm.experienceYears ?? ''} onChange={(e) => setEditForm({ ...editForm, experienceYears: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" placeholder="e.g. 5" />
                  </div>
                </div>

                <div>
                  <label className="flex items-center text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                    Description
                    <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                  </label>
                  <textarea rows="3" value={editForm.description || ''} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                      Service Areas (comma separated)
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                    </label>
                    <input type="text" value={Array.isArray(editForm.serviceAreas) ? editForm.serviceAreas.join(', ') : editForm.serviceAreas || ''} onChange={(e) => setEditForm({ ...editForm, serviceAreas: e.target.value })} placeholder="e.g. Kondapur, Gachibowli" className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                      Languages (comma separated)
                      <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                    </label>
                    <input type="text" value={Array.isArray(editForm.languages) ? editForm.languages.join(', ') : editForm.languages || ''} onChange={(e) => setEditForm({ ...editForm, languages: e.target.value })} placeholder="e.g. English, Telugu, Hindi" className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]" />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                  <h4 className="flex items-center text-sm font-bold text-slate-900 dark:text-[#F5F7F6] mb-3">
                    Social Links
                    <span className="text-brand-600 dark:text-brand-400 font-bold ml-2 text-[10px] bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">10%</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">LinkedIn</label>
                      <input type="url" value={editForm.socialLinks?.linkedin || ''} onChange={(e) => setEditForm({ ...editForm, socialLinks: { ...editForm.socialLinks, linkedin: e.target.value } })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg text-sm text-slate-900 dark:text-[#F5F7F6]" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Facebook</label>
                      <input type="url" value={editForm.socialLinks?.facebook || ''} onChange={(e) => setEditForm({ ...editForm, socialLinks: { ...editForm.socialLinks, facebook: e.target.value } })} className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg text-sm text-slate-900 dark:text-[#F5F7F6]" />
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
    )
  }

  {/* Team Member Modal */ }
  {
    showTeamModal && (
      <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-white dark:bg-[#14223A] rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col">
          <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-white/5">
            <h3 className="font-bold text-xl text-slate-900 dark:text-[#F5F7F6]">
              {editingTeamMemberId ? 'Edit Team Member' : 'Add Team Member'}
            </h3>
            <button onClick={() => setShowTeamModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <form onSubmit={handleSaveTeamMember} className="p-6">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Name <span className="text-red-500">*</span></label>
                  <input
                    required
                    type="text"
                    value={teamForm.name}
                    onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]"
                    placeholder="Full Name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Designation</label>
                  <input
                    type="text"
                    value={teamForm.designation}
                    onChange={(e) => setTeamForm({ ...teamForm, designation: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]"
                    placeholder="e.g. Senior Broker"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Email</label>
                  <input
                    type="email"
                    value={teamForm.email}
                    onChange={(e) => setTeamForm({ ...teamForm, email: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]"
                    placeholder="Email Address"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Phone</label>
                  <input
                    type="text"
                    value={teamForm.phone}
                    onChange={(e) => setTeamForm({ ...teamForm, phone: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-[#F5F7F6]"
                    placeholder="Phone Number"
                  />
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3 pt-6 border-t border-slate-100 dark:border-white/5">
              <button type="button" onClick={() => setShowTeamModal(false)} className="px-5 py-2.5 text-slate-600 dark:text-[#B4BFBA] font-semibold hover:bg-slate-50 dark:hover:bg-white/5 rounded-xl transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={savingTeam} className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-colors disabled:opacity-50">
                <FiSave /> {savingTeam ? 'Saving...' : 'Save Member'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

      {/* Image Cropper Modal */}
      {cropperState.isOpen && (
        <ImageCropperModal
          isOpen={cropperState.isOpen}
          onClose={() => setCropperState({ isOpen: false, imageSrc: null, type: null, aspectRatio: 1 })}
          imageSrc={cropperState.imageSrc}
          onCropComplete={handleCropComplete}
          aspectRatio={cropperState.aspectRatio}
        />
      )}
    </div>
  );
}
