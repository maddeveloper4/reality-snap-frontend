import { BarChart2, Users, Settings, List, DollarSign, Plus, Edit2, Trash2, Eye, Home, Heart, Phone, Mail, Download, Filter, Check, Star, Zap, Award, Lock, Bell, MoreVertical, MapPin, CheckCircle, Clock, Search, ChevronDown, UploadCloud, Layers, ExternalLink } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { projectAPI } from '@/services/api';
import { getDashboardLinks } from '@/utils/dashboardNav';
import { formatPrice } from '@/utils/cn';

/** A builder's own developments. Mirrors the vendor listings dashboard. */
export default function DashboardProjects() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (user.role !== 'builder' && user.role !== 'admin') {
      router.replace('/dashboard');
      return;
    }
    (async () => {
      try {
        const { data } = await projectAPI.getMyProjects();
        setProjects(Array.isArray(data?.data) ? data.data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (!user) return null;

  const priceRange = (p) => {
    const min = p.priceRange?.min;
    const max = p.priceRange?.max;
    if (min && max) return `${formatPrice(min)} – ${formatPrice(max)}`;
    return formatPrice(min || max || 0);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      await projectAPI.delete(id);
      setProjects(projects.filter(p => p._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete project');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <main className="min-w-0">
          <h1 className="text-2xl font-bold text-ink-900 dark:text-[#F5F7F6] mb-6">My Projects</h1>

          <div className="rounded-2xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[var(--card)] overflow-hidden">
            {loading ? (
              <div className="p-4 space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-12 rounded-lg bg-ink-50 dark:bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : projects.length === 0 ? (
              <div className="p-14 text-center">
                <Layers className="mx-auto text-ink-200 mb-3" size={40} />
                <p className="text-sm text-ink-400">
                  No projects yet. Contact an administrator to have your development listed.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ink-100 dark:border-white/10 bg-ink-50/70 dark:bg-[#101D33]">
                      <th className="text-left px-4 py-3 font-semibold text-ink-500 dark:text-[#B4BFBA]">Project</th>
                      <th className="text-left px-4 py-3 font-semibold text-ink-500 dark:text-[#B4BFBA]">Status</th>
                      <th className="text-left px-4 py-3 font-semibold text-ink-500 dark:text-[#B4BFBA]">Price</th>
                      <th className="text-left px-4 py-3 font-semibold text-ink-500 dark:text-[#B4BFBA]">Units</th>
                      <th className="text-right px-4 py-3 font-semibold text-ink-500 dark:text-[#B4BFBA]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p) => (
                      <tr key={p._id} className="border-b border-ink-100/70 dark:border-white/5 hover:bg-ink-50/60 dark:hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-medium text-ink-900 dark:text-[#F5F7F6] line-clamp-1">{p.name}</div>
                          <div className="text-xs text-ink-400">
                            {[p.address?.locality, p.address?.city].filter(Boolean).join(', ') || '—'}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block rounded-full bg-ink-100 dark:bg-white/10 px-2.5 py-1 text-[11px] font-semibold capitalize text-ink-600 dark:text-[#B4BFBA]">
                            {String(p.constructionStatus || p.status || 'unknown').replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-ink-900 dark:text-[#F5F7F6]">{priceRange(p)}</td>
                        <td className="px-4 py-3 text-ink-500 dark:text-[#B4BFBA]">{p.totalUnits ?? '—'}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end">
                            <Link
                              href={`/dashboard/project?id=${p._id}`}
                              title="Edit project"
                              className="p-2 rounded-lg text-ink-500 hover:bg-ink-100 dark:text-[#B4BFBA] dark:hover:bg-white/5 dark:hover:text-white mr-1"
                            >
                              <Edit2 size={14} />
                            </Link>
                            <button
                              onClick={() => handleDelete(p._id)}
                              title="Delete project"
                              className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 mr-1"
                            >
                              <Trash2 size={14} />
                            </button>
                            <Link
                              href={`/projects/${p.slug || p._id}`}
                              title="View public page"
                              className="p-2 rounded-lg text-ink-500 hover:bg-ink-100 dark:text-[#B4BFBA] dark:hover:bg-white/5 dark:hover:text-white"
                            >
                              <ExternalLink size={14} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
    </div>
  );
}
