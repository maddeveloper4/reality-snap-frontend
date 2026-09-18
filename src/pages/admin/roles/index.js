import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { adminAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { FiPlus, FiShield, FiEdit2, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminRolesPage() {
  const router = useRouter();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const { data } = await adminAPI.getRoles();
      setRoles(data.data || []);
    } catch (err) {
      toast.error('Failed to load roles');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this role?')) return;
    try {
      await adminAPI.deleteRole(id);
      toast.success('Role deleted successfully');
      fetchRoles();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete role');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />
        
        <main className="flex-1 p-6 lg:p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
                <FiShield className="text-brand-600" /> Admin Roles & Permissions
              </h1>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mt-1">Manage RBAC roles and their specific module permissions.</p>
            </div>
            <Link 
              href="/admin/roles/new" 
              className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors shadow-sm"
            >
              <FiPlus /> Create Role
            </Link>
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-[#14223A] border-b border-slate-200 dark:border-white/5">
                  <tr>
                    <th className="px-6 py-4 font-medium text-slate-600 dark:text-[#B4BFBA]">Role Name</th>
                    <th className="px-6 py-4 font-medium text-slate-600 dark:text-[#B4BFBA]">Description</th>
                    <th className="px-6 py-4 font-medium text-slate-600 dark:text-[#B4BFBA]">Type</th>
                    <th className="px-6 py-4 font-medium text-slate-600 dark:text-[#B4BFBA] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="p-8">
                        <div className="space-y-4">
                          {[1, 2, 3].map(i => <div key={i} className="h-12 bg-slate-100 dark:bg-slate-700 animate-pulse rounded-lg"></div>)}
                        </div>
                      </td>
                    </tr>
                  ) : roles.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-16 text-center text-slate-500 dark:text-[#B4BFBA]">
                        <FiShield className="mx-auto mb-3 text-slate-300" size={32} />
                        <p>No roles configured yet.</p>
                      </td>
                    </tr>
                  ) : (
                    roles.map((role) => (
                      <tr key={role._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors dark:bg-[var(--rt-bg-page)]">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900 dark:text-[#F5F7F6]">{role.name}</div>
                          <div className="text-xs text-slate-400 font-mono mt-0.5">{role.slug}</div>
                        </td>
                        <td className="px-6 py-4 text-slate-600 dark:text-[#B4BFBA]">
                          {role.description || '-'}
                        </td>
                        <td className="px-6 py-4">
                          {role.isSystem ? (
                            <span className="px-2.5 py-1 bg-brand-50 text-brand-700 text-[10px] font-bold uppercase tracking-wider rounded-full border border-brand-200">
                              System Role
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 bg-slate-100 dark:bg-[#14223A] text-slate-600 dark:text-[#B4BFBA] text-[10px] font-bold uppercase tracking-wider rounded-full border border-slate-200 dark:border-white/5">
                              Custom Role
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <Link 
                              href={`/admin/roles/${role._id}`}
                              className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-500 dark:text-[#B4BFBA] hover:text-brand-600 hover:bg-brand-50 hover:border-brand-200 transition-colors"
                              title="Edit Role"
                            >
                              <FiEdit2 size={14} />
                            </Link>
                            <button
                              onClick={() => handleDelete(role._id)}
                              disabled={role.isSystem}
                              className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-500 dark:text-[#B4BFBA] hover:text-red-600 hover:bg-red-50 hover:border-red-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title={role.isSystem ? "System roles cannot be deleted" : "Delete Role"}
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
