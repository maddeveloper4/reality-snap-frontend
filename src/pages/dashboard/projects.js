import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { projectAPI } from '@/services/api';
import { getDashboardLinks } from '@/utils/dashboardNav';
import { formatPrice } from '@/utils/cn';
import { FiExternalLink, FiLayers } from 'react-icons/fi';

/** A builder's own developments. Mirrors the vendor listings dashboard. */
export default function DashboardProjects() {
  const { user } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid lg:grid-cols-[16rem_1fr] gap-6">
        <aside className="hidden lg:block">
          <div className="rounded-2xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[var(--card)] p-3">
            <nav className="space-y-1">
              {getDashboardLinks(user.role).map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    router.pathname === href
                      ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-600'
                      : 'text-ink-600 dark:text-slate-300 hover:bg-ink-50 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon size={18} /> {label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        <main className="min-w-0">
          <h1 className="text-2xl font-bold text-ink-900 dark:text-white mb-6">My Projects</h1>

          <div className="rounded-2xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[var(--card)] overflow-hidden">
            {loading ? (
              <div className="p-4 space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-12 rounded-lg bg-ink-50 dark:bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : projects.length === 0 ? (
              <div className="p-14 text-center">
                <FiLayers className="mx-auto text-ink-200 mb-3" size={40} />
                <p className="text-sm text-ink-400">
                  No projects yet. Contact an administrator to have your development listed.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ink-100 dark:border-white/10 bg-ink-50/70 dark:bg-white/5">
                      <th className="text-left px-4 py-3 font-medium text-ink-400">Project</th>
                      <th className="text-left px-4 py-3 font-medium text-ink-400">Status</th>
                      <th className="text-left px-4 py-3 font-medium text-ink-400">Price</th>
                      <th className="text-left px-4 py-3 font-medium text-ink-400">Units</th>
                      <th className="text-right px-4 py-3 font-medium text-ink-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p) => (
                      <tr key={p._id} className="border-b border-ink-100/70 dark:border-white/5 hover:bg-ink-50/60 dark:hover:bg-white/5">
                        <td className="px-4 py-3">
                          <div className="font-medium text-ink-900 dark:text-white line-clamp-1">{p.name}</div>
                          <div className="text-xs text-ink-400">
                            {[p.address?.locality, p.address?.city].filter(Boolean).join(', ') || '—'}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block rounded-full bg-ink-100 dark:bg-white/10 px-2.5 py-1 text-[11px] font-semibold capitalize text-ink-600 dark:text-slate-300">
                            {String(p.constructionStatus || p.status || 'unknown').replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-ink-900 dark:text-white">{priceRange(p)}</td>
                        <td className="px-4 py-3 text-ink-500">{p.totalUnits ?? '—'}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end">
                            <Link
                              href={`/projects/${p.slug || p._id}`}
                              title="View public page"
                              className="p-2 rounded-lg text-ink-500 hover:bg-ink-100 dark:hover:bg-white/10"
                            >
                              <FiExternalLink size={14} />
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
    </div>
  );
}
