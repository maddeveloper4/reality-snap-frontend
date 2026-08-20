import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import Navbar from '@/components/layout/Navbar';
import { agentAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiUsers, FiSave } from 'react-icons/fi';

export default function AgentProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [teamMembers, setTeamMembers] = useState([]);
  const [saving, setSaving] = useState(false);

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
      if (res.data.data && res.data.data.length > 0) {
        const agentData = res.data.data[0];
        setAgent(agentData);
        setTeamMembers(agentData.teamMembers || []);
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

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>;
  if (!agent) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
        <DashboardSidebar />
        
        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-slate-800">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Agent Profile</h1>
            <p className="text-slate-600 dark:text-slate-400 mb-8">Manage your agency details and team members.</p>
            
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm mb-8">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Agency Information</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Agency Name</label>
                  <p className="font-semibold text-slate-900 dark:text-white">{agent.agencyName}</p>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">License No.</label>
                  <p className="font-semibold text-slate-900 dark:text-white">{agent.licenseNumber}</p>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">City</label>
                  <p className="font-semibold text-slate-900 dark:text-white">{agent.city || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Experience</label>
                  <p className="font-semibold text-slate-900 dark:text-white">{agent.experienceYears} Years</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FiUsers className="text-brand-600" /> Team Members
                  </h2>
                  <p className="text-sm text-slate-500">Add agents that work under your agency</p>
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
                  <div key={idx} className="border border-slate-200 dark:border-slate-700 rounded-xl p-5 relative">
                    <button 
                      onClick={() => handleRemoveMember(idx)} 
                      className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <FiTrash2 />
                    </button>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Name</label>
                        <input 
                          type="text" 
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-white"
                          value={member.name}
                          onChange={e => handleUpdateMember(idx, 'name', e.target.value)}
                          placeholder="Full Name"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Designation</label>
                        <input 
                          type="text" 
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-white"
                          value={member.designation}
                          onChange={e => handleUpdateMember(idx, 'designation', e.target.value)}
                          placeholder="e.g. Senior Broker"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
                        <input 
                          type="email" 
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-white"
                          value={member.email}
                          onChange={e => handleUpdateMember(idx, 'email', e.target.value)}
                          placeholder="Email Address"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Phone</label>
                        <input 
                          type="text" 
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-white"
                          value={member.phone}
                          onChange={e => handleUpdateMember(idx, 'phone', e.target.value)}
                          placeholder="Phone Number"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                
                {teamMembers.length === 0 && (
                  <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                    <p className="text-sm text-slate-500">No team members added yet.</p>
                  </div>
                )}
              </div>

              {teamMembers.length > 0 && (
                <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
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
    </div>
  );
}
