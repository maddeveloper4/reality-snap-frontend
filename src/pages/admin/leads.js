import EntityAdminPage, { StatusBadge } from '@/components/admin/EntityAdminPage';
import { adminAPI } from '@/services/api';
import { format } from 'date-fns';

export default function AdminLeads() {
  return (
    <EntityAdminPage
      title="Platform Leads & Inquiries"
      description="Overview of all property and project inquiries across the platform."
      fetcher={(params) => adminAPI.listEntities('leads', params)}
      onDelete={(lead) => adminAPI.deleteEntity('leads', lead._id)}
      columns={[
        {
          key: 'name',
          header: 'Name',
          render: (lead) => (
            <div className="font-medium text-ink-900 dark:text-[#F5F7F6]">{lead.name || '—'}</div>
          ),
        },
        {
          key: 'date',
          header: 'Date & Time',
          render: (lead) => (
            <div className="text-sm text-ink-500 dark:text-[#B4BFBA]">
              {lead.createdAt ? format(new Date(lead.createdAt), 'MMM dd, yyyy HH:mm') : '—'}
            </div>
          ),
        },
        {
          key: 'property',
          header: 'Property Name',
          render: (lead) => (
            <div className="text-sm font-medium text-ink-900 dark:text-[#F5F7F6] truncate max-w-[200px]">
              {lead.property?.title || 'General Inquiry'}
            </div>
          ),
        },
        {
          key: 'entity',
          header: 'Entity Name',
          render: (lead) => (
            <div className="text-sm text-ink-600 dark:text-[#B4BFBA]">
              {lead.assignedTo?.name || 'Unassigned'}
            </div>
          ),
        },
        {
          key: 'mobile',
          header: 'Mobile Number',
          render: (lead) => (
            <div className="text-sm text-ink-600 dark:text-[#B4BFBA]">{lead.phone || '—'}</div>
          ),
        },
        {
          key: 'email',
          header: 'Email ID',
          render: (lead) => (
            <div className="text-sm text-ink-600 dark:text-[#B4BFBA]">{lead.email || '—'}</div>
          ),
        }
      ]}
    />
  );
}
