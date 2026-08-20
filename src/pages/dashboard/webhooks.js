import { useState, useEffect } from 'react';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/context/AuthContext';
import { leadWebhookAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiGlobe, FiPlus, FiTrash2, FiPlayCircle, FiCheckCircle } from 'react-icons/fi';

export default function DashboardWebhooks() {
  const { user, loading: authLoading } = useAuth();
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [newWebhook, setNewWebhook] = useState({ targetUrl: '', provider: 'custom', events: ['lead.created'] });

  useEffect(() => {
    if (user) fetchWebhooks();
  }, [user]);

  const fetchWebhooks = async () => {
    try {
      const { data } = await leadWebhookAPI.getAll();
      setWebhooks(data.data || []);
    } catch (err) {
      // Backend might return 404 or empty if no webhooks exist for the user, gracefully handle
      setWebhooks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await leadWebhookAPI.create(newWebhook);
      toast.success('Webhook created successfully');
      setFormOpen(false);
      setNewWebhook({ targetUrl: '', provider: 'custom', events: ['lead.created'] });
      fetchWebhooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create webhook');
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Delete this webhook?')) return;
    try {
      await leadWebhookAPI.delete(id);
      toast.success('Webhook deleted');
      setWebhooks(webhooks.filter(w => w._id !== id));
    } catch (err) {
      toast.error('Failed to delete webhook');
    }
  };

  const handleTest = async (id) => {
    try {
      await leadWebhookAPI.test(id);
      toast.success('Test ping dispatched successfully');
    } catch (err) {
      toast.error('Failed to send test ping');
    }
  };

  if (authLoading) return;
    if (!user) return null;

  const isAdmin = user.role === 'admin' || user.role === 'superadmin';

  const webhooksContent = (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2"><FiGlobe className="text-brand-600" /> Webhook Integrations</h2>
          <p className="text-sm text-slate-500 mt-1">Stream lead data in real-time to your CRM (Zapier, HubSpot, Salesforce).</p>
        </div>
        <button onClick={() => setFormOpen(!formOpen)} className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors">
          <FiPlus /> Add Webhook
        </button>
      </div>

      {formOpen && (
        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 animate-slide-up">
          <form onSubmit={handleCreate} className="space-y-4 max-w-2xl">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Target Webhook URL</label>
              <input type="url" required placeholder="https://hooks.zapier.com/..." value={newWebhook.targetUrl} onChange={e => setNewWebhook({...newWebhook, targetUrl: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Provider / CRM</label>
                <select value={newWebhook.provider} onChange={e => setNewWebhook({...newWebhook, provider: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-brand-500 transition-all">
                  <option value="custom">Custom Endpoint</option>
                  <option value="zapier">Zapier</option>
                  <option value="hubspot">HubSpot</option>
                  <option value="salesforce">Salesforce</option>
                  <option value="zoho">Zoho CRM</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="px-6 py-2.5 bg-brand-600 text-white rounded-xl text-sm font-medium hover:bg-brand-700 transition-colors shadow-sm">Save Webhook</button>
              <button type="button" onClick={() => setFormOpen(false)} className="px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="p-0">
        {loading ? (
          <div className="p-12 text-center text-slate-500 animate-pulse">Loading configured webhooks...</div>
        ) : webhooks.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
             <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 mb-4">
                <FiGlobe size={24} />
             </div>
             <p className="text-slate-500 dark:text-slate-400 max-w-sm">No webhooks configured yet. Click "Add Webhook" to start pushing leads directly to your CRM.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {webhooks.map(w => (
              <div key={w._id} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-bold text-slate-900 dark:text-white capitalize text-lg">{w.provider} Integration</span>
                    {w.isActive && <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-2.5 py-1 rounded-full"><FiCheckCircle size={10}/> Active</span>}
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 truncate max-w-xl font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded inline-block mt-1" title={w.targetUrl}>{w.targetUrl}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {w.events?.map(ev => <span key={ev} className="text-xs font-medium bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300 border border-brand-100 dark:border-brand-800/30 px-2 py-1 rounded-md">{ev}</span>)}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => handleTest(w._id)} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-brand-600 bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/20 dark:hover:bg-brand-900/40 rounded-lg transition-colors border border-transparent hover:border-brand-200" title="Send Test Ping">
                     <FiPlayCircle size={16} /> Test
                  </button>
                  <button onClick={() => handleDelete(w._id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete Webhook">
                     <FiTrash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      {isAdmin ? <Navbar /> : null}
      <div className={`flex flex-col lg:flex-row ${isAdmin ? '' : 'gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto h-[calc(100vh-2rem)]'}`}>
        {isAdmin ? <AdminSidebar /> : <DashboardSidebar />}
        <main className={`flex-1 ${isAdmin ? 'p-6 max-w-5xl mx-auto w-full' : 'max-w-5xl overflow-y-auto pr-2 pb-20'}`}>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Integrations & Webhooks</h1>
          {webhooksContent}
        </main>
      </div>
    </div>
  );
}
