import EntityAdminPage, { StatusBadge } from '@/components/admin/EntityAdminPage';
import { adminAPI } from '@/services/api';
import { formatDistanceToNow } from 'date-fns';
import { FiPhone, FiMail } from 'react-icons/fi';

export default function AdminLeads() {
  return (
    <EntityAdminPage
      title="Platform Leads"
      description="Overview of all property and project inquiries across the platform."
      fetcher={(params) => adminAPI.listEntities('leads', params)}
      onDelete={(lead) => adminAPI.deleteEntity('leads', lead._id)}
      columns={[
        {
          key: 'user',
          header: 'Lead Details',
          render: (lead) => (
            <div className="min-w-[200px]">
              <div className="font-medium text-ink-900 dark:text-[#F5F7F6]">{lead.name}</div>
              <div className="flex items-center gap-3 mt-1 text-xs text-ink-500">
                <span className="flex items-center gap-1"><FiMail /> {lead.email || '—'}</span>
                <span className="flex items-center gap-1"><FiPhone /> {lead.phone || '—'}</span>
              </div>
            </div>
          ),
        },
        {
          key: 'property',
          header: 'Inquiry Target',
          render: (lead) => (
            <div className="text-ink-600 dark:text-[#B4BFBA] max-w-xs">
              <span className="inline-block px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-xs rounded mb-1 capitalize">
                {lead.property ? 'Property' : 'General'}
              </span>
              <div className="font-medium truncate">{lead.property?.title || lead.message || '—'}</div>
            </div>
          ),
        },
        {
          key: 'assigned',
          header: 'Assigned To',
          render: (lead) => (
            <div className="text-ink-600 dark:text-[#B4BFBA]">
              <div>{lead.assignedTo?.name || 'Unassigned'}</div>
            </div>
          ),
        },
        {
          key: 'status',
          header: 'Status',
          render: (lead) => <StatusBadge value={lead.status} />,
        },
        {
          key: 'date',
          header: 'Date',
          render: (lead) => (
            <div className="text-sm text-ink-500">
              {formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}
            </div>
          ),
        },
      ]}
    />
  );
}
