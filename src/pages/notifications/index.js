import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { notificationAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import { FiBell, FiCheck, FiCheckCircle, FiTrash2 } from 'react-icons/fi';

export default function NotificationsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (!user) router.push('/auth/login'); else fetchNotifications(); }, [user]);

  const fetchNotifications = async () => {
    try {
      const { data } = await notificationAPI.getAll({ limit: 50 });
      setNotifications(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const markAsRead = async (id, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    await notificationAPI.markRead(id);
    setNotifications(notifications.map((n) => n._id === id ? { ...n, isRead: true } : n));
  };

  const markAllRead = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    await notificationAPI.markAllRead();
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
  };

  const clearAll = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      await notificationAPI.clearAll();
      setNotifications([]);
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications</h1>
        <div className="flex gap-4">
          <button onClick={markAllRead} className="flex items-center gap-2 text-sm text-brand-600 hover:underline"><FiCheckCircle size={16} /> Mark all as read</button>
          <button onClick={clearAll} className="flex items-center gap-2 text-sm text-red-500 hover:underline"><FiTrash2 size={16} /> Clear all</button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-20"><FiBell className="mx-auto text-slate-300 mb-4" size={48} /><p className="text-slate-500 dark:text-slate-400">No notifications yet</p></div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <div key={notification._id} onClick={() => markAsRead(notification._id)} className={`p-4 rounded-xl border cursor-pointer transition ${notification.isRead ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700' : 'bg-brand-50 dark:bg-brand-900/10 border-brand-200 dark:border-brand-800'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-medium text-slate-900 dark:text-white">{notification.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{notification.message}</p>
                  <span className="text-xs text-slate-400 mt-2 block">{timeAgo(notification.createdAt)}</span>
                </div>
                {!notification.isRead && <div className="w-2 h-2 rounded-full bg-brand-500 mt-2"></div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
