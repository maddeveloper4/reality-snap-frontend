import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { agentAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiUsers, FiPlus, FiTrash2, FiEdit2, FiMail, FiUser, FiX } from 'react-icons/fi';

export default function DashboardTeam() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [agent, setAgent] = useState(null);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'associate' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (user.role !== 'agent') {
      router.push('/dashboard');
      return;
    }
    fetchAgentAndTeam();
  }, [user, router, authLoading]);

  const fetchAgentAndTeam = async () => {
    try {
      setLoading(true);
      const res = await agentAPI.getAll({ user: user._id });
      const agents = res.data.data || [];
      const agentData = agents.find(a => (a.user?._id || a.user) === user._id || (a.user?._id || a.user) === user.id) || agents[0];
      if (agentData) {
        setAgent(agentData);
        
        // Fetch team using the new dedicated team API
        const teamRes = await agentAPI.getTeam(agentData._id);
        setTeam(teamRes.data.data || []);
      } else {
        toast.error('Agent profile not found. Please complete verification.');
        router.push('/dashboard/agent-verification');
      }
    } catch (err) {
      console.error('Failed to load team', err);
      toast.error('Failed to load team members');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!agent) return;
    
    try {
      setSaving(true);
      const res = await agentAPI.addTeamMember(agent._id, form);
      setTeam([...team, res.data.data]);
      toast.success('Team member added successfully!');
      setIsModalOpen(false);
      setForm({ name: '', email: '', role: 'member' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add team member');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!confirm('Are you sure you want to remove this team member?')) return;
    
    try {
      await agentAPI.removeTeamMember(agent._id, memberId);
      setTeam(team.filter(m => m._id !== memberId));
      toast.success('Team member removed');
    } catch (err) {
      toast.error('Failed to remove team member');
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120]">
      <div className="flex flex-col gap-8 px-4 lg:px-8 py-8 max-w-[1400px] mx-auto">
        
        <main className="flex-1 p-0">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Team Management</h1>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <FiPlus size={16} /> Add Member
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-[#112240] h-32 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : team.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#112240] rounded-xl border border-dashed border-slate-300 dark:border-white/5">
              <FiUsers className="mx-auto text-slate-300 dark:text-slate-700 mb-4" size={48} />
              <h3 className="text-lg font-bold text-slate-900 dark:text-[#F5F7F6] mb-2">Build Your Team</h3>
              <p className="text-slate-500 dark:text-[#B8CDF4] max-w-sm mx-auto mb-6">
                You haven't added any team members yet. Invite agents and assistants to help manage your properties and leads.
              </p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-brand-600 dark:hover:bg-brand-500 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Add Your First Member
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {team.map(member => (
                <div key={member._id} className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-6 shadow-sm flex flex-col relative group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center border border-brand-200 dark:border-brand-800/50">
                        <FiUser className="text-brand-600 dark:text-brand-400" size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-base">{member.name || member.user?.name}</h4>
                        <p className="text-xs font-medium text-slate-500 dark:text-[#B8CDF4] capitalize">{member.role || 'Member'}</p>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => handleRemoveMember(member._id)}
                      className="w-8 h-8 rounded-full bg-slate-50 dark:bg-[#112240] flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                  
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-[#B8CDF4]">
                      <FiMail size={14} className="shrink-0" />
                      <span className="truncate">{member.email || member.user?.email}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Add Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#112240] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200 dark:border-white/5">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-white/5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-[#F5F7F6]">Add Team Member</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#112240] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <FiX size={18} />
              </button>
            </div>
            
            <form onSubmit={handleAddMember} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-[#B8CDF4] mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112240] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    placeholder="Enter full name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-[#B8CDF4] mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112240] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    placeholder="member@example.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-[#B8CDF4] mb-1.5">Role</label>
                  <select
                    value={form.role}
                    onChange={e => setForm({...form, role: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112240] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none"
                  >
                    <option value="associate">Associate Agent</option>
                    <option value="specialist">Property Specialist</option>
                    <option value="junior_agent">Junior Agent</option>
                    <option value="team_lead">Team Lead</option>
                    <option value="coordinator">Listing Coordinator</option>
                  </select>
                </div>
              </div>
              
              <div className="mt-8">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  ) : (
                    'Add Member'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
