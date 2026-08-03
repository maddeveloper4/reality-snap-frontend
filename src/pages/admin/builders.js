import EntityAdminPage, { StatusBadge } from '@/components/admin/EntityAdminPage';
import { adminAPI } from '@/services/api';

export default function AdminBuilders() {
  return (
    <EntityAdminPage
      title="Builders"
      description="Developer profiles in the builder directory."
      fetcher={(params) => adminAPI.listEntities('builders', params)}
      viewHref={(b) => `/builders/${b._id}`}
      onDelete={(b) => adminAPI.deleteEntity('builders', b._id)}
      columns={[
        {
          key: 'company',
          header: 'Builder',
          render: (b) => (
            <div className="min-w-[200px]">
              <div className="font-medium text-ink-900 dark:text-white line-clamp-1">
                {b.companyName || b.name}
              </div>
              <div className="text-xs text-ink-400">
                {[b.address?.city, b.address?.state].filter(Boolean).join(', ') || '—'}
              </div>
            </div>
          ),
        },
        {
          key: 'rera',
          header: 'RERA',
          render: (b) => (
            <span className="text-ink-600 dark:text-slate-300">{b.reraNumber || '—'}</span>
          ),
        },
        { key: 'status', header: 'Status', render: (b) => <StatusBadge value={b.status} /> },
        {
          key: 'projects',
          header: 'Projects',
          render: (b) => (
            <span className="text-ink-500">{b.totalProjects ?? b.projects?.length ?? '—'}</span>
          ),
        },
      ]}
    />
  );
}
