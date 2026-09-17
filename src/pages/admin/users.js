import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { FiSearch, FiUsers, FiShield, FiDollarSign, FiTrendingUp, FiBarChart2, FiSettings, FiFileText, FiPackage, FiLogOut, FiCheckCircle, FiXCircle, FiEdit2, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Skeleton from '@/components/common/Skeleton';
import EmptyState from '@/components/common/EmptyState';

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

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'buyer' });
  const [formLoading, setFormLoading] = useState(false);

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
      if (search) params.q = search;
      const { data } = await adminAPI.getUsers(params);
      setUsers(Array.isArray(data.data) ? data.data : data.data.users || []);
      setTotal(data.pagination?.total || data.data.pagination?.total || 0);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleClearSearch = () => {
    setSearch('');
    const params = { page: 1, limit: 20 };
    if (roleFilter) params.role = roleFilter;
    adminAPI.getUsers(params).then(res => {
      setUsers(Array.isArray(res.data.data) ? res.data.data : res.data.data.users || []);
      setTotal(res.data.pagination?.total || res.data.data.pagination?.total || 0);
    });
    setPage(1);
  };

  const toggleStatus = async (userId, currentIsActive) => {
    const previous = [...users];
    setUsers(users.map(u => u._id === userId ? { ...u, isActive: !currentIsActive, isBanned: currentIsActive } : u));
    try {
      if (currentIsActive) {
        await adminAPI.banUser(userId);
        toast.success('User banned successfully');
      } else {
        await adminAPI.unbanUser(userId);
        toast.success('User unbanned successfully');
      }
    } catch (err) { 
      setUsers(previous);
      toast.error('Failed to update status');
    }
  };

  const toggleVerify = async (userId, currentIsVerified) => {
    const previous = [...users];
    setUsers(users.map(u => u._id === userId ? { ...u, isVerified: !currentIsVerified } : u));
    try {
      await adminAPI.verifyUserBadge(userId, !currentIsVerified);
      toast.success(currentIsVerified ? 'User unverified' : 'User verified');
    } catch (err) { 
      setUsers(previous);
      toast.error('Failed to update verification');
    }
  };

  const updateRole = async (userId, role) => {
    const previous = [...users];
    setUsers(users.map(u => u._id === userId ? { ...u, role } : u));
    try {
      await adminAPI.updateUser(userId, { role });
      toast.success('Role updated');
    } catch (err) { 
      setUsers(previous);
      toast.error('Failed to update role');
    }
  };

  const updateAdminRole = async (userId, roleId) => {
    const previous = [...users];
    setUsers(users.map(u => u._id === userId ? { ...u, adminRole: roleId } : u));
    try {
      await adminAPI.assignRole(userId, roleId);
      toast.success('Admin role assigned');
    } catch (err) { 
      setUsers(previous);
      toast.error('Failed to assign admin role');
    }
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      if (editingUser) {
        await adminAPI.updateUser(editingUser._id, userForm);
      } else {
        await adminAPI.createUser(userForm);
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  const openModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setUserForm({ name: user.name, email: user.email, password: '', role: user.role });
    } else {
      setEditingUser(null);
      setUserForm({ name: '', email: '', password: '', role: 'buyer' });
    }
    setShowModal(true);
  };

  if (authLoading || !user || user.role !== 'admin') return null;

  return (
    <div className="h-screen flex flex-col bg-slate-50 dark:bg-[var(--background)] overflow-hidden">
      <Navbar />
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <AdminSidebar />

        <main className="flex-1 p-6 overflow-y-auto relative">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">User Management</h1>
            <button onClick={() => openModal()} className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition">
              + Add New User
            </button>
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <form onSubmit={handleSearch} className="relative flex-1 min-w-[200px]">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                value={search} 
                onChange={(e) => {
                  if (e.target.value === '') {
                    handleClearSearch();
                  } else {
                    setSearch(e.target.value);
                  }
                }} 
                placeholder="Search by name or email..." 
                className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-brand-500" 
              />
              {search && (
                <button 
                  type="button" 
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <FiXCircle size={16} />
                </button>
              )}
            </form>
            <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
              <option value="">All Roles</option><option value="buyer">Buyer</option><option value="agent">Agent</option><option value="owner">Owner</option><option value="vendor">Vendor</option><option value="builder">Builder</option><option value="admin">Admin</option>
            </select>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead><tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                <th className="text-left px-4 py-3 text-slate-500 dark:text-slate-400 font-medium">User</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-slate-400 font-medium">Role</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-slate-400 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-slate-400 font-medium">Joined</th>
                <th className="text-right px-4 py-3 text-slate-500 dark:text-slate-400 font-medium">Actions</th>
              </tr></thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-slate-100 dark:border-slate-700/50">
                      <td className="px-4 py-3"><Skeleton className="h-5 w-32 mb-2 rounded" /><Skeleton className="h-3 w-40 rounded" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-8 w-24 rounded" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-6 w-16 rounded-full" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-4 w-20 rounded" /></td>
                      <td className="px-4 py-3 text-right flex justify-end gap-2"><Skeleton className="h-6 w-16 rounded-lg" /><Skeleton className="h-6 w-16 rounded-lg" /></td>
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-0">
                      <EmptyState 
                        icon={<FiUsers size={40} />}
                        title="No users found"
                        description={search ? `No users match "${search}"` : "There are no users to display right now."}
                      />
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u._id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:bg-slate-800/50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="font-medium text-slate-900 dark:text-white">{u.name}</div>
                          {u.isVerified && <FiCheckCircle className="text-brand-500" size={14} title="Verified" />}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{u.email}</div>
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
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs">{timeAgo(u.createdAt)}</td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button onClick={() => toggleVerify(u._id, u.isVerified)} className={`px-3 py-1 text-xs rounded-lg font-medium ${u.isVerified ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-brand-50 text-brand-600 hover:bg-brand-100'}`}>
                          {u.isVerified ? 'Unverify' : 'Verify'}
                        </button>
                        <button onClick={() => openModal(u)} className="px-3 py-1 text-xs rounded-lg font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:bg-slate-700">
                          Edit
                        </button>
                        <button onClick={() => toggleStatus(u._id, u.isActive !== false && !u.isBanned)} className={`px-3 py-1 text-xs rounded-lg font-medium ${u.isActive !== false && !u.isBanned ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                          {u.isActive !== false && !u.isBanned ? 'Ban' : 'Unban'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">{total} total users</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-50">Previous</button>
              <button onClick={() => setPage(p => p + 1)} disabled={users.length < 20} className="px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-50">Next</button>
            </div>
          </div>

          {showModal && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
              <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-md shadow-2xl animate-slide-up-subtle">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {editingUser ? 'Edit User' : 'Add New User'}
                  </h2>
                  <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                    <FiXCircle size={24} />
                  </button>
                </div>
                <form onSubmit={handleSaveUser} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
                    <input required value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-brand-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                    <input required type="email" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-brand-500" />
                  </div>
                  {!editingUser && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                      <input required type="password" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-brand-500" />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Role</label>
                    <div className="space-y-2">
                      <select value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-brand-500 capitalize">
                        {['buyer', 'agent', 'owner', 'vendor', 'builder', 'admin'].map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                      {userForm.role === 'admin' && (
                        <select 
                          value={userForm.adminRole || ''} 
                          onChange={e => setUserForm({...userForm, adminRole: e.target.value})} 
                          className="w-full px-3 py-2 rounded-lg border border-brand-200 bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300 dark:border-brand-800 text-sm font-medium focus:outline-none"
                        >
                          <option value="">Select Custom Admin Role (Optional)</option>
                          {adminRoles.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
                        </select>
                      )}
                    </div>
                  </div>
                  <button type="submit" disabled={formLoading} className="w-full py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all">
                    {formLoading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Saving...
                      </>
                    ) : 'Save User'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
