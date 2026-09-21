import { Download, Search, Filter, Activity, Server, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';

import toast from 'react-hot-toast';
import { timeAgo } from '@/utils/cn';
import { isStaffRole } from '@/utils/rbac';

export default function AdminAuditLogs() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [filter, setFilter] = useState({ action: '', target: '' });
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    if (!authLoading && (!user || !isStaffRole(user))) {
      router.push('/auth/login');
    } else if (user?.role === 'admin') {
      fetchLogs();
    }
  }, [user, authLoading]);

  const fetchLogs = async () => {
    try {
      const { data } = await adminAPI.getAuditLogs({ ...filter });
      setLogs(data.data || []);
    } catch (err) {
      toast.error('Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      // Assuming exportData returns a download link or blob
      const res = await adminAPI.exportData({ type: 'audit_logs' });
      toast.success('Export started. Check your email for the link.');
    } catch (err) {
      toast.error('Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  if (authLoading || !user || !isStaffRole(user)) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />

        <main className="flex-1 p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
                <Server className="text-brand-600" /> System Audit Logs
              </h1>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Track and monitor all administrative actions</p>
            </div>
            <button 
              onClick={handleExport}
              disabled={exporting}
              className="px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 dark:text-[#F5F7F6] rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-slate-800 disabled:opacity-70 transition-colors"
            >
              <Download /> {exporting ? 'Exporting...' : 'Export Logs'}
            </button>
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden">

            {/* Filters */}
            <div className="p-4 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] flex gap-4">
              <div className="relative flex-1 max-w-xs">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select 
                  className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg text-sm"
                  value={filter.action}
                  onChange={(e) => setFilter({...filter, action: e.target.value})}
                >
                  <option value="">All Actions</option>
                  <option value="create">Create</option>
                  <option value="update">Update</option>
                  <option value="delete">Delete</option>
                  <option value="moderate">Moderate</option>
                </select>
              </div>
              <button onClick={fetchLogs} className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-[#F5F7F6] text-sm rounded-lg hover:bg-slate-300 transition-colors">Apply Filter</button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-[#14223A]/50 text-slate-500 dark:text-[#B4BFBA] font-medium border-b border-slate-200 dark:border-white/5">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Admin User</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Target Entity</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-4 py-8 text-center text-slate-500 dark:text-[#B4BFBA]">
                        <div className="flex justify-center mb-2"><Activity className="animate-pulse" size={24} /></div>
                        Loading logs...
                      </td>
                    </tr>
                  ) : logs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-4 py-8 text-center text-slate-500 dark:text-[#B4BFBA]">
                        No logs found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr 
                        key={log._id} 
                        onClick={() => setSelectedLog(log)}
                        className="hover:bg-slate-50 dark:hover:bg-slate-700/20 dark:bg-[var(--rt-bg-page)] cursor-pointer transition-colors"
                      >
                        <td className="px-4 py-3 text-slate-500 dark:text-[#B4BFBA] whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-[#F5F7F6]">
                          {log.admin?.name || 'System'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                            log.action === 'delete' ? 'bg-red-100 text-red-700' : 
                            log.action === 'create' ? 'bg-green-100 text-green-700' : 
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-[#B4BFBA] truncate max-w-[200px]">
                          {(() => {
                            if (!log.details) return '-';
                            const idKey = Object.keys(log.details).find(k => k.toLowerCase().endsWith('id'));
                            if (idKey) {
                              const modelName = idKey.charAt(0).toUpperCase() + idKey.slice(1).replace(/id$/i, '');
                              return <span title={log.details[idKey]}>{modelName} ({log.details[idKey]})</span>;
                            }
                            return '-';
                          })()}
                        </td>
                        <td className="px-4 py-3 text-slate-500 dark:text-[#B4BFBA] truncate max-w-[200px]" title={JSON.stringify(log.details)}>
                          {JSON.stringify(log.details)}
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

      {/* Event Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSelectedLog(null)}>
          <div className="bg-white dark:bg-[#14223A] rounded-2xl p-6 max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-white/5 max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-6 shrink-0">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6]">Event Details</h3>
                <p className="text-sm text-slate-500 mt-1 break-all">Audit log ID: {selectedLog._id}</p>
              </div>
              <button onClick={() => setSelectedLog(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors shrink-0">
                <X size={20} className="text-slate-500" />
              </button>
            </div>
            
            <div className="space-y-4 overflow-y-auto pr-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                  <p className="text-xs text-slate-500 uppercase font-semibold">Action</p>
                  <p className="font-medium text-slate-900 dark:text-white mt-1 break-all uppercase">{selectedLog.action}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                  <p className="text-xs text-slate-500 uppercase font-semibold">Timestamp</p>
                  <p className="font-medium text-slate-900 dark:text-white mt-1">{new Date(selectedLog.createdAt).toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                  <p className="text-xs text-slate-500 uppercase font-semibold">Admin User</p>
                  <p className="font-medium text-slate-900 dark:text-white mt-1">{selectedLog.admin?.name || 'System'}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                  <p className="text-xs text-slate-500 uppercase font-semibold">Target Entity</p>
                  <p className="font-medium text-slate-900 dark:text-white mt-1 break-all">
                    {(() => {
                      if (!selectedLog.details) return '-';
                      const idKey = Object.keys(selectedLog.details).find(k => k.toLowerCase().endsWith('id'));
                      if (idKey) {
                        const modelName = idKey.charAt(0).toUpperCase() + idKey.slice(1).replace(/id$/i, '');
                        return `${modelName} (${selectedLog.details[idKey]})`;
                      }
                      return '-';
                    })()}
                  </p>
                </div>
              </div>
              
              <div className="mt-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Event Payload / Details</p>
                <div className="bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
                  <pre className="text-slate-300 p-4 overflow-x-auto text-xs sm:text-sm font-mono whitespace-pre-wrap word-break">
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
