import EntityAdminPage, { StatusBadge } from '@/components/admin/EntityAdminPage';
import { adminAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';

export default function AdminProperties() {
  return (
    <EntityAdminPage
      title="Properties"
      description="Every listing on the marketplace — review, open or remove."
      fetcher={(params) => adminAPI.listEntities('properties', params)}
      viewHref={(p) => `/properties/${p.slug || p._id}`}
      onDelete={(p) => adminAPI.deleteEntity('properties', p._id)}
      columns={[
        {
          key: 'title',
          header: 'Property',
          render: (p) => (
            <div className="min-w-[220px]">
              <div className="font-medium text-ink-900 dark:text-[#F5F7F6] line-clamp-1">{p.title}</div>
              <div className="text-xs text-ink-400">
                {[p.address?.locality, p.address?.city].filter(Boolean).join(', ')}
              </div>
            </div>
          ),
        },
        {
          key: 'type',
          header: 'Type',
          render: (p) => (
            <span className="capitalize text-ink-600 dark:text-[#B4BFBA]">
              {p.listingType || '—'} · {p.propertyType || '—'}
            </span>
          ),
        },
        {
          key: 'price',
          header: 'Price',
          render: (p) => (
            <span className="font-medium text-ink-900 dark:text-[#F5F7F6]">{formatPrice(p.price)}</span>
          ),
        },
        { key: 'status', header: 'Status', render: (p) => <StatusBadge value={p.status} /> },
        {
          key: 'views',
          header: 'Views',
          render: (p) => <span className="text-ink-500">{p.analytics?.views ?? 0}</span>,
        },
      ]}
    />
  );
}
