import EntityAdminPage, { StatusBadge } from '@/components/admin/EntityAdminPage';
import { adminAPI } from '@/services/api';

export default function AdminProjects() {
  return (
    <EntityAdminPage
      title="Projects"
      description="Builder developments listed on the marketplace."
      fetcher={(params) => adminAPI.listEntities('projects', params)}
      viewHref={(p) => `/projects/${p.slug || p._id}`}
      onDelete={(p) => adminAPI.deleteEntity('projects', p._id)}
      columns={[
        {
          key: 'name',
          header: 'Project',
          render: (p) => (
            <div className="min-w-[220px]">
              <div className="font-medium text-ink-900 dark:text-white line-clamp-1">{p.name || p.title}</div>
              <div className="text-xs text-ink-400">
                {[p.address?.locality, p.address?.city].filter(Boolean).join(', ') || '—'}
              </div>
            </div>
          ),
        },
        {
          key: 'builder',
          header: 'Builder',
          render: (p) => (
            <span className="text-ink-600 dark:text-slate-300">
              {p.builder?.companyName || p.builderName || '—'}
            </span>
          ),
        },
        {
          key: 'status',
          header: 'Status',
          render: (p) => <StatusBadge value={p.constructionStatus || p.status} />,
        },
        {
          key: 'units',
          header: 'Units',
          render: (p) => <span className="text-ink-500">{p.totalUnits ?? '—'}</span>,
        },
      ]}
    />
  );
}
