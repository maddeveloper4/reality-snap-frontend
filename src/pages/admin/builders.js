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
      onVerify={(b) => adminAPI.moderateEntity('builders', b._id, { isVerified: !b.isVerified }).then(() => window.location.reload())}
      columns={[
        {
          key: 'company',
          header: 'Builder Info',
          render: (b) => (
            <div className="min-w-[200px]">
              <div className="font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-1.5">
                <span className="line-clamp-1">{b.name}</span>
                {b.isVerified && <span title="Verified Builder" className="w-4 h-4 bg-blue-100 text-blue-600 rounded-full inline-flex items-center justify-center text-[10px] shrink-0">✓</span>}
              </div>
              <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">
                Est. {b.establishedYear || '—'} • {b.city || [b.address?.city, b.address?.state].filter(Boolean).join(', ') || '—'}
              </div>
            </div>
          ),
        },
        {
          key: 'contact',
          header: 'Contact',
          render: (b) => (
            <div className="text-sm">
              <div className="text-slate-900 dark:text-[#F5F7F6]">{b.contactEmail || '—'}</div>
              <div className="text-slate-500 dark:text-[#B4BFBA] text-xs">{b.contactPhone || '—'}</div>
            </div>
          ),
        },
        {
          key: 'projects',
          header: 'Projects',
          render: (b) => (
            <div className="text-sm text-slate-700 dark:text-[#B4BFBA]">
              <span className="font-medium text-slate-900 dark:text-[#F5F7F6]">{b.totalProjects ?? '—'}</span> Total
              <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">
                {b.completedProjects ?? '0'} comp • {b.ongoingProjects ?? '0'} on-g
              </div>
            </div>
          ),
        },
        {
          key: 'reputation',
          header: 'Reputation',
          render: (b) => (
            <div className="text-sm">
              <div className="flex items-center gap-1 font-medium text-slate-900 dark:text-[#F5F7F6]">
                ⭐ {b.rating ? Number(b.rating).toFixed(1) : '—'}
              </div>
              <div className="text-xs text-slate-500 dark:text-[#B4BFBA] flex gap-2">
                <span>🏆 {b.awards?.length || 0}</span>
                <span>📜 {b.accreditations?.length || 0}</span>
              </div>
            </div>
          ),
        },
      ]}
    />
  );
}
