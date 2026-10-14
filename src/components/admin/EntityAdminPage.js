'use client';
import { Search, ExternalLink, Trash2, Inbox } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';

/**
 * Shared shell for the admin entity-management screens (properties, projects,
 * vendors, builders). Each screen supplies a fetcher and a column definition;
 * the guard, chrome, search, loading/empty states and delete flow live here.
 */
const PAGE_SIZE = 25;

export default function EntityAdminPage({
  title,
  description,
  fetcher,          // ({ page, limit, q }) => Promise<axios response>
  columns,          // [{ key, header, render(row), className }]
  viewHref,         // (row) => string  — public page for the row
  onDelete,         // optional: (row) => Promise — omit to hide the delete action
  onVerify,         // optional: (row) => Promise
  extraActions,     // optional: (row) => ReactNode
  headerActions,    // optional: ReactNode — custom buttons (e.g. Add Entity) in the header
}) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });

  // Searching restarts paging — otherwise page 4 of the old result set carries
  // over into a narrower one and looks empty.
  useEffect(() => { setPage(1); }, [searchQuery]);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      router.push('/auth/login');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    const fetchList = async () => {
      try {
        const { data } = await fetcher({ page, limit: PAGE_SIZE, q: searchQuery.trim() || undefined });
        if (cancelled) return;
        setRows(Array.isArray(data?.data) ? data.data : []);
        setMeta({
          total: data?.pagination?.total ?? (data?.data?.length || 0),
          pages: data?.pagination?.pages ?? 1,
        });
      } catch (err) {
        console.error(err);
        if (!cancelled) setError(err?.response?.data?.message || 'Could not load this list.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchList();

    return () => { cancelled = true; };
  }, [user, authLoading, page, searchQuery]);

  const handleDelete = async (row) => {
    if (!confirm(`Delete "${row.title || row.name}"? This cannot be undone.`)) return;
    try {
      await onDelete(row);
      setRows((rs) => rs.filter((r) => r._id !== row._id));
      setMeta((m) => ({ ...m, total: Math.max(m.total - 1, 0) }));
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Delete failed.');
    }
  };

  if (authLoading || !user || user.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-ink-50/60 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />
        <main className="flex-1 min-w-0 p-4 md:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-ink-900 dark:text-white">{title}</h1>
              {description && <p className="text-sm text-ink-400 mt-1">{description}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {headerActions}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" size={15} />
                <input
                  value={q}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQ(val);
                    if (val.trim() === '') setSearchQuery('');
                  }}
                  placeholder="Search…"
                  aria-label={`Search ${title}`}
                  className="pl-9 pr-3 py-2 w-56 rounded-lg border border-ink-200 dark:border-white/15 bg-white dark:bg-[#14223A] text-sm outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <button 
                type="button"
                onClick={() => setSearchQuery(q)}
                className="px-3 py-2 bg-brand-600 text-white dark:bg-white dark:text-brand-900 rounded-lg text-sm font-medium hover:bg-brand-700 dark:hover:bg-ink-100 transition-colors"
              >
                Search
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[var(--card)] overflow-hidden">
            {loading ? (
              <div className="p-4 space-y-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-12 rounded-lg bg-ink-50 dark:bg-white dark:bg-[#101D33] animate-pulse" />
                ))}
              </div>
            ) : error ? (
              <div className="p-10 text-center">
                <p className="text-sm text-orange-600">{error}</p>
              </div>
            ) : rows.length === 0 ? (
              <div className="p-14 text-center">
                <Inbox className="mx-auto text-ink-200 mb-3" size={40} />
                <p className="text-sm text-ink-400">
                  {q ? 'Nothing matches that search.' : `No ${title.toLowerCase()} yet.`}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ink-100 dark:border-white/10 bg-ink-50/70 dark:bg-white dark:bg-[#101D33]">
                      {columns.map((c) => (
                        <th key={c.key} className={`text-left px-4 py-3 font-medium text-ink-400 whitespace-nowrap ${c.className || ''}`}>
                          {c.header}
                        </th>
                      ))}
                      <th className="text-right px-4 py-3 font-medium text-ink-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row._id} className="border-b border-ink-100/70 dark:border-white/5 hover:bg-ink-50/60 dark:hover:bg-white dark:bg-[#101D33]">
                        {columns.map((c) => (
                          <td key={c.key} className={`px-4 py-3 align-middle ${c.className || ''}`}>
                            {c.render(row)}
                          </td>
                        ))}
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            {extraActions && extraActions(row, setRows)}
                            {onVerify && (
                              <button
                                onClick={() => onVerify(row)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${row.isVerified ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-brand-50 text-brand-600 hover:bg-brand-100'}`}
                              >
                                {row.isVerified ? 'Unverify' : 'Verify'}
                              </button>
                            )}
                            {viewHref && (
                              <Link
                                href={viewHref(row)}
                                title="View public page"
                                className="p-2 rounded-lg text-ink-500 hover:bg-ink-100 dark:hover:bg-white dark:bg-[#101D33]"
                              >
                                <ExternalLink size={14} />
                              </Link>
                            )}
                            {onDelete && (
                              <button
                                onClick={() => handleDelete(row)}
                                title="Delete"
                                className="p-2 rounded-lg text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-500/10"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {!loading && !error && meta.total > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-400">
                Page {page} of {meta.pages} · {meta.total.toLocaleString('en-IN')} total
              </p>
              {meta.pages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page <= 1}
                    className="px-3 py-1.5 rounded-lg border border-ink-200 dark:border-white/15 text-sm font-medium text-ink-600 dark:text-[#B4BFBA] disabled:opacity-40 hover:bg-ink-50 dark:hover:bg-white dark:bg-[#101D33]"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(p + 1, meta.pages))}
                    disabled={page >= meta.pages}
                    className="px-3 py-1.5 rounded-lg border border-ink-200 dark:border-white/15 text-sm font-medium text-ink-600 dark:text-[#B4BFBA] disabled:opacity-40 hover:bg-ink-50 dark:hover:bg-white dark:bg-[#101D33]"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/** Small status pill shared by the entity screens. */
export function StatusBadge({ value }) {
  const v = String(value || 'unknown').toLowerCase();
  const tone =
    v === 'active' || v === 'approved' || v === 'published'
      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400'
      : v === 'pending' || v === 'under_review'
      ? 'bg-gold-300/30 text-gold-600'
      : v === 'rejected' || v === 'inactive'
      ? 'bg-orange-50 text-orange-600 dark:bg-orange-500/10'
      : 'bg-ink-100 text-ink-500 dark:bg-white dark:bg-[#101D33] dark:text-[#B4BFBA]';
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${tone}`}>
      {v.replace(/_/g, ' ')}
    </span>
  );
}
