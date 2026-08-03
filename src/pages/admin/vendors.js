import EntityAdminPage, { StatusBadge } from '@/components/admin/EntityAdminPage';
import { adminAPI } from '@/services/api';

export default function AdminVendors() {
  return (
    <EntityAdminPage
      title="Vendors"
      description="Service-provider listings — interiors, vastu, furniture and more."
      fetcher={(params) => adminAPI.listEntities('vendors', params)}
      viewHref={(v) => `/vendors/${v._id}`}
      onDelete={(v) => adminAPI.deleteEntity('vendors', v._id)}
      columns={[
        {
          key: 'company',
          header: 'Business',
          render: (v) => (
            <div className="min-w-[200px]">
              <div className="font-medium text-ink-900 dark:text-white line-clamp-1">{v.companyName}</div>
              <div className="text-xs text-ink-400">{v.contactEmail || v.contactPhone || '—'}</div>
            </div>
          ),
        },
        {
          key: 'category',
          header: 'Category',
          render: (v) => (
            <span className="capitalize text-ink-600 dark:text-slate-300">
              {String(v.category || '—').replace(/_/g, ' ')}
            </span>
          ),
        },
        { key: 'status', header: 'Status', render: (v) => <StatusBadge value={v.status} /> },
        {
          key: 'rating',
          header: 'Rating',
          render: (v) => (
            <span className="text-ink-500">{v.rating ? `${v.rating.toFixed(1)} (${v.totalReviews || 0})` : '—'}</span>
          ),
        },
        {
          key: 'views',
          header: 'Views',
          render: (v) => <span className="text-ink-500">{v.views ?? 0}</span>,
        },
      ]}
    />
  );
}
