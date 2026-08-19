import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { FiSearch, FiUsers, FiShield, FiDollarSign, FiTrendingUp, FiBarChart2, FiSettings, FiFileText, FiPackage, FiLogOut, FiCheckCircle, FiXCircle, FiEdit2 } from 'react-icons/fi';

export default function AdminUsers() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [adminRoles, setAdminRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) router.push('/auth/login');
    if (user?.role === 'admin') {
      fetchUsers();
      fetchAdminRoles();
    }
  }, [user, authLoading, page, roleFilter]);

  const fetchAdminRoles = async () => {
    try {
      const { data } = await adminAPI.getRoles();
      setAdminRoles(data.data || []);
    } catch (err) {}
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (roleFilter) params.role = roleFilter;
      if (search) params.search = search;
      const { data } = await adminAPI.getUsers(params);
      setUsers(data.data.users || []);
      setTotal(data.data.pagination?.total || 0);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const toggleStatus = async (userId, currentIsActive) => {
    try {
      await adminAPI.toggleUserStatus(userId, !currentIsActive);
      setUsers(users.map(u => u._id === userId ? { ...u, isActive: !currentIsActive } : u));
    } catch (err) { console.error(err); }
  };

  const updateRole = async (userId, role) => {
    try {
      await adminAPI.updateUser(userId, { role });
      setUsers(users.map(u => u._id === userId ? { ...u, role } : u));
    } catch (err) { console.error(err); }
  };

  const updateAdminRole = async (userId, roleId) => {
    try {
      await adminAPI.assignRole(userId, roleId);
      setUsers(users.map(u => u._id === userId ? { ...u, adminRole: roleId } : u));
    } catch (err) { console.error(err); }
  };

  if (authLoading || !user || user.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />

        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">User Management</h1>

          <div className="flex flex-wrap gap-3 mb-6">
            <form onSubmit={handleSearch} className="relative flex-1 min-w-[200px]">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            </form>
            <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
              <option value="">All Roles</option><option value="buyer">Buyer</option><option value="agent">Agent</option><option value="owner">Owner</option><option value="vendor">Vendor</option><option value="builder">Builder</option><option value="admin">Admin</option>
            </select>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                <th className="text-left px-4 py-3 text-slate-500 font-medium">User</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Role</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Joined</th>
                <th className="text-right px-4 py-3 text-slate-500 font-medium">Actions</th>
              </tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-slate-100 dark:border-slate-700/50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-white">{u.name}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-2">
                        <select value={u.role} onChange={(e) => updateRole(u._id, e.target.value)} className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 capitalize w-full">
                          {['buyer', 'agent', 'owner', 'vendor', 'builder', 'admin'].map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                        {u.role === 'admin' && (
                          <select 
                            value={u.adminRole?._id || u.adminRole || ''} 
                            onChange={(e) => updateAdminRole(u._id, e.target.value)} 
                            className="px-2 py-1 text-xs rounded border border-brand-200 bg-brand-50 text-brand-700 font-medium capitalize w-full"
                          >
                            <option value="">No Custom Role</option>
                            {adminRoles.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
                          </select>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${u.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.isActive !== false ? 'Active' : 'Suspended'}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{timeAgo(u.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => toggleStatus(u._id, u.isActive !== false)} className={`px-3 py-1 text-xs rounded-lg font-medium ${u.isActive !== false ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                        {u.isActive !== false ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-slate-500">{total} total users</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-50">Previous</button>
              <button onClick={() => setPage(p => p + 1)} disabled={users.length < 20} className="px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-50">Next</button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
