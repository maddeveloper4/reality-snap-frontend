import { HardDrive, Download, RotateCcw, Trash2, Play, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { backupAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';

import toast from 'react-hot-toast';
import { timeAgo } from '@/utils/cn';
import Skeleton from '@/components/common/Skeleton';
import EmptyState from '@/components/common/EmptyState';
import { isStaffRole } from '@/utils/rbac';

export default function AdminBackups() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  const [confirmModal, setConfirmModal] = useState({ show: false, action: null, backupId: null, message: '' });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user && !isStaffRole(user)) {
      router.push('/dashboard');
    } else if (user && user.role === 'admin') {
      fetchBackups();
    }
  }, [user, authLoading, router]);

  const fetchBackups = async () => {
    try {
      setLoading(true);
      const res = await backupAPI.getAll();
      setBackups(res.data?.data?.backups || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch backups');
    } finally {
      setLoading(false);
    }
  };

  const handleRunBackup = async () => {
    try {
      setRunning(true);
      toast.loading('Running backup...', { id: 'run_backup' });
      await backupAPI.run();
      toast.success('Backup completed successfully', { id: 'run_backup' });
      fetchBackups();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to run backup', { id: 'run_backup' });
    } finally {
      setRunning(false);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const executeConfirmAction = async () => {
    const { action, backupId } = confirmModal;
    setConfirmModal({ show: false, action: null, backupId: null, message: '' });

    if (action === 'restore') {
      try {
        toast.loading('Restoring backup...', { id: 'restore' });
        await backupAPI.restore(backupId);
        toast.success('Database restored successfully', { id: 'restore' });
      } catch (err) {
        toast.error(err?.response?.data?.message || 'Failed to restore backup', { id: 'restore' });
      }
    } else if (action === 'delete') {
      try {
        toast.loading('Deleting backup...', { id: 'delete' });
        await backupAPI.delete(backupId);
        toast.success('Backup deleted successfully', { id: 'delete' });
        setBackups(backups.filter(b => b.filename !== backupId));
      } catch (err) {
        toast.error(err?.response?.data?.message || 'Failed to delete backup', { id: 'delete' });
      }
    }
  };

  const handleDownload = async (backupId) => {
    try {
      toast.loading('Generating download link...', { id: 'download' });
      const res = await backupAPI.getDownloadUrl(backupId);
      const data = res.data?.data;
      if (!data?.downloadUrl) throw new Error('No download URL returned');

      if (data.storageDriver === 's3') {
        toast.success('Download started', { id: 'download' });
        window.open(data.downloadUrl, '_blank');
      } else {
        toast.loading('Downloading file...', { id: 'download' });
        const fileRes = await backupAPI.downloadFile(data.downloadUrl);
        const url = window.URL.createObjectURL(new Blob([fileRes.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', data.filename || backupId);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
        toast.success('Download completed', { id: 'download' });
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || 'Failed to download backup', { id: 'download' });
    }
  };

  if (authLoading || (user && !isStaffRole(user))) {
    return <div className="min-h-screen bg-slate-50 dark:bg-ink-950 flex items-center justify-center"><Skeleton className="h-10 w-32" /></div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-ink-950 flex flex-col">
      <Head>
        <title>Database Backups - Admin | Realto</title>
      </Head>

      <Navbar />

      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        <AdminSidebar />

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-2xl font-bold text-ink-900 dark:text-[#F5F7F6] flex items-center gap-2">
                <HardDrive className="text-brand-600" /> Database Backups
              </h1>
              <p className="text-ink-500 dark:text-ink-400 text-sm mt-1">
                Manage, download, and restore system database backups.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchBackups}
                className="p-2.5 text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800 rounded-lg transition"
                title="Refresh"
              >
                <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
              </button>
              <button
                onClick={handleRunBackup}
                disabled={running}
                className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white font-semibold rounded-lg hover:bg-brand-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {running ? <RefreshCw className="animate-spin" /> : <Play />}
                Run Backup Now
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-sm border border-ink-200 dark:border-ink-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-ink-600 dark:text-ink-300">
                <thead className="bg-ink-50 dark:bg-ink-800/50 text-ink-800 dark:text-ink-200 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4 font-bold">Filename</th>
                    <th className="px-6 py-4 font-bold">Size</th>
                    <th className="px-6 py-4 font-bold">Date Created</th>
                    <th className="px-6 py-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
                  {loading ? (
                    <tr><td colSpan="4" className="px-6 py-10 text-center"><Skeleton className="h-6 w-full max-w-md mx-auto" /></td></tr>
                  ) : backups.length === 0 ? (
                    <tr><td colSpan="4" className="px-6 py-10"><EmptyState icon={HardDrive} title="No backups found" subtitle="Run a backup to create your first snapshot." /></td></tr>
                  ) : (
                    backups.map((backup) => (
                      <tr key={backup.filename} className="hover:bg-ink-50 dark:hover:bg-ink-800/30 transition">
                        <td className="px-6 py-4 font-medium text-ink-900 dark:text-[#F5F7F6] flex items-center gap-2">
                          <HardDrive className="text-brand-500 shrink-0" />
                          <span className="truncate max-w-[200px] md:max-w-[400px]">{backup.filename}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {backup.sizeFormatted || formatSize(backup.sizeBytes)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {new Date(backup.createdAt).toLocaleString()} <span className="text-xs text-ink-400 ml-1">({timeAgo(backup.createdAt)})</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleDownload(backup._id || backup.id)}
                              className="p-2 text-ink-600 dark:text-ink-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-500/10 rounded-lg transition"
                              title="Download"
                            >
                              <Download size={16} />
                            </button>
                            <button
                              onClick={() => setConfirmModal({ show: true, action: 'restore', backupId: backup._id || backup.id, message: `Are you sure you want to restore the database to ${backup.filename}? This will overwrite all current data.` })}
                              className="p-2 text-ink-600 dark:text-ink-400 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-500/10 rounded-lg transition"
                              title="Restore"
                            >
                              <RotateCcw size={16} />
                            </button>
                            <button
                              onClick={() => setConfirmModal({ show: true, action: 'delete', backupId: backup._id || backup.id, message: `Are you sure you want to delete the backup ${backup.filename}? This action cannot be undone.` })}
                              className="p-2 text-ink-600 dark:text-ink-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition"
                              title="Delete"
                            >
                              <Trash2 size={16} />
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

      {/* Confirmation Modal */}
      {confirmModal.show && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-ink-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-2xl p-6 max-w-md w-full shadow-2xl border border-ink-100 dark:border-ink-800">
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-full ${confirmModal.action === 'delete' ? 'bg-red-100 text-red-600 dark:bg-red-500/20' : 'bg-orange-100 text-orange-600 dark:bg-orange-500/20'}`}>
                {confirmModal.action === 'delete' ? <Trash2 size={24} /> : <AlertCircle size={24} />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-ink-900 dark:text-[#F5F7F6] mb-2 capitalize">
                  {confirmModal.action} Backup
                </h3>
                <p className="text-ink-600 dark:text-ink-400 text-sm leading-relaxed mb-6">
                  {confirmModal.message}
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setConfirmModal({ show: false, action: null, backupId: null, message: '' })}
                    className="px-4 py-2 font-semibold text-ink-700 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={executeConfirmAction}
                    className={`px-5 py-2 font-semibold text-white rounded-xl shadow-lg transition ${confirmModal.action === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-orange-600 hover:bg-orange-700'}`}
                  >
                    Yes, {confirmModal.action}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
