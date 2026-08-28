import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { adminAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { FiArrowLeft, FiSave, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';

const DEFAULT_PERMISSIONS = {
  properties: { view: true, create: false, edit: false, delete: false, verify: false },
  users: { view: true, edit: false, ban: false, verifyBadge: false },
  kyc: { view: false, approve: false, reject: false },
  finance: { viewRevenue: false, manageSubscriptions: false },
  moderation: { reviewQueue: false, bulkApprove: false },
  content: { manageBanners: false, manageSEO: false, manageArticles: false },
  support: { viewTickets: false, replyTickets: false, escalateTickets: false },
  auditLogs: { view: false }
};

export default function AdminRoleEditor() {
  const router = useRouter();
  const { id } = router.query;
  const isNew = id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    permissions: JSON.parse(JSON.stringify(DEFAULT_PERMISSIONS)),
    isSystem: false
  });

  useEffect(() => {
    if (id && !isNew) fetchRole();
  }, [id]);

  const fetchRole = async () => {
    try {
      const { data } = await adminAPI.getRole(id);
      setFormData(data.data);
    } catch (err) {
      toast.error('Failed to load role details');
      router.push('/admin/roles');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePermission = (moduleName, action) => {
    if (formData.isSystem) return; // System roles are read-only
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [moduleName]: {
          ...prev.permissions[moduleName],
          [action]: !prev.permissions[moduleName][action]
        }
      }
    }));
  };

  const handleSelectAllModule = (moduleName) => {
    if (formData.isSystem) return;
    setFormData(prev => {
      const modulePerms = prev.permissions[moduleName];
      const allSelected = Object.values(modulePerms).every(val => val === true);
      const newModulePerms = {};
      Object.keys(modulePerms).forEach(key => {
        newModulePerms[key] = !allSelected;
      });
      return {
        ...prev,
        permissions: {
          ...prev.permissions,
          [moduleName]: newModulePerms
        }
      };
    });
  };

  const handleGlobalSelectAll = () => {
    if (formData.isSystem) return;
    setFormData(prev => {
      let allSelected = true;
      Object.values(prev.permissions).forEach(mod => {
        Object.values(mod).forEach(val => {
          if (!val) allSelected = false;
        });
      });
      const newPermissions = {};
      Object.entries(prev.permissions).forEach(([modName, modPerms]) => {
        newPermissions[modName] = {};
        Object.keys(modPerms).forEach(act => {
          newPermissions[modName][act] = !allSelected;
        });
      });
      return { ...prev, permissions: newPermissions };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.isSystem) return toast.error('System roles cannot be modified');
    
    setSaving(true);
    try {
      if (isNew) {
        await adminAPI.createRole(formData);
        toast.success('Role created successfully');
      } else {
        await adminAPI.updateRole(id, formData);
        toast.success('Role updated successfully');
      }
      router.push('/admin/roles');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save role');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />
        <main className="flex-1 p-6 lg:p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
        </main>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />
        
        <main className="flex-1 p-6 lg:p-8 max-w-5xl mx-auto w-full">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/admin/roles" className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-brand-600 hover:border-brand-200 transition-colors">
              <FiArrowLeft />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FiShield className="text-brand-600" /> {isNew ? 'Create New Role' : 'Edit Role'}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{isNew ? 'Define a new RBAC role and its permissions.' : 'Modify role details and access capabilities.'}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* General Info */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Role Information</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Role Name</label>
                  <input
                    type="text"
                    required
                    disabled={formData.isSystem}
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')})}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:border-brand-500 disabled:bg-slate-50 dark:bg-slate-800/50 disabled:text-slate-500 dark:text-slate-400"
                    placeholder="e.g. Content Moderator"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Slug Identifier</label>
                  <input
                    type="text"
                    required
                    disabled={formData.isSystem || !isNew}
                    value={formData.slug}
                    onChange={(e) => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '')})}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 focus:outline-none disabled:cursor-not-allowed"
                    placeholder="e.g. content-moderator"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                  <input
                    type="text"
                    disabled={formData.isSystem}
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:border-brand-500 disabled:bg-slate-50 dark:bg-slate-800/50 disabled:text-slate-500 dark:text-slate-400"
                    placeholder="Brief description of what users with this role can do..."
                  />
                </div>
              </div>
            </div>

            {/* Permissions Matrix */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Permissions Matrix</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Toggle the capabilities this role should possess across different platform modules.</p>
                </div>
                {!formData.isSystem && (
                  <button type="button" onClick={handleGlobalSelectAll} className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition">
                    Toggle All Permissions
                  </button>
                )}
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.entries(formData.permissions).map(([moduleName, actions]) => (
                    <div key={moduleName} className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 bg-slate-50 dark:bg-slate-900/50">
                      <div className="flex justify-between items-center mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">
                        <h4 className="font-bold text-slate-800 dark:text-slate-200 capitalize">{moduleName.replace(/([A-Z])/g, ' $1').trim()}</h4>
                        {!formData.isSystem && (
                          <button 
                            type="button" 
                            onClick={() => handleSelectAllModule(moduleName)}
                            className="text-xs text-brand-600 dark:text-brand-400 hover:text-brand-700 font-medium"
                          >
                            Select All
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                        {Object.entries(actions).map(([action, isEnabled]) => (
                          <label key={action} className={`flex items-center gap-2 text-sm cursor-pointer ${formData.isSystem ? 'opacity-60 cursor-not-allowed' : 'hover:text-brand-600'}`}>
                            <input
                              type="checkbox"
                              disabled={formData.isSystem}
                              checked={isEnabled}
                              onChange={() => handleTogglePermission(moduleName, action)}
                              className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-brand-500 disabled:cursor-not-allowed"
                            />
                            <span className="capitalize text-slate-600 dark:text-slate-400">{action.replace(/([A-Z])/g, ' $1').trim()}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4">
              <Link
                href="/admin/roles"
                className="px-6 py-2.5 rounded-xl font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:bg-slate-800 transition-colors"
              >
                Cancel
              </Link>
              {!formData.isSystem && (
                <button
                  type="submit"
                  disabled={saving || !formData.name.trim() || !formData.slug.trim()}
                  className="flex items-center gap-2 px-8 py-2.5 bg-brand-600 text-white rounded-xl font-medium hover:bg-brand-700 transition-colors disabled:opacity-50 shadow-sm"
                >
                  <FiSave /> {saving ? 'Saving...' : 'Save Role'}
                </button>
              )}
            </div>

          </form>
        </main>
      </div>
    </div>
  );
}
