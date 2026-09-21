import EntityAdminPage from '@/components/admin/EntityAdminPage';
import { adminAPI, leadAPI } from '@/services/api';
import { format } from 'date-fns';
import { useState } from 'react';
import { Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminLeads() {
  const [selectedLead, setSelectedLead] = useState(null);

  const handleStatusChange = async (leadId, newStatus, setRows) => {
    try {
      toast.loading('Updating status...', { id: 'status' });
      await leadAPI.updateStatus(leadId, newStatus);
      toast.success('Status updated', { id: 'status' });
      setRows(rows => rows.map(r => r._id === leadId ? { ...r, status: newStatus } : r));
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status', { id: 'status' });
    }
  };

  return (
    <>
      <EntityAdminPage
        title="Platform Leads & Inquiries"
        description="Overview of all property and project inquiries across the platform."
        fetcher={(params) => adminAPI.listEntities('leads', params)}
        onDelete={(lead) => adminAPI.deleteEntity('leads', lead._id)}
        extraActions={(lead, setRows) => (
          <>
            <button
              onClick={() => setSelectedLead(lead)}
              title="View Details"
              className="p-2 rounded-lg text-ink-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 hover:text-brand-600 transition-colors"
            >
              <Eye size={14} />
            </button>
            <select
              value={lead.status || 'new'}
              onChange={(e) => handleStatusChange(lead._id, e.target.value, setRows)}
              className="text-xs border border-ink-200 dark:border-white/10 bg-white dark:bg-[#14223A] rounded p-1 text-ink-700 dark:text-ink-300 outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="lost">Lost</option>
              <option value="closed">Closed</option>
            </select>
          </>
        )}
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
            key: 'status',
            header: 'Status',
            render: (lead) => (
              <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                lead.status === 'closed' ? 'bg-green-100 text-green-700' :
                lead.status === 'lost' ? 'bg-red-100 text-red-700' :
                lead.status === 'qualified' ? 'bg-purple-100 text-purple-700' :
                lead.status === 'contacted' ? 'bg-blue-100 text-blue-700' :
                'bg-orange-100 text-orange-700'
              }`}>
                {lead.status || 'new'}
              </span>
            ),
          }
        ]}
      />

      {/* View Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-ink-900/50 backdrop-blur-sm" onClick={() => setSelectedLead(null)}>
          <div className="bg-white dark:bg-[#14223A] rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-ink-100 dark:border-white/5" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-bold text-ink-900 dark:text-[#F5F7F6]">Lead Details</h3>
                <p className="text-sm text-ink-500 mt-1">Submitted on {format(new Date(selectedLead.createdAt), 'MMM dd, yyyy HH:mm')}</p>
              </div>
              <button onClick={() => setSelectedLead(null)} className="p-2 hover:bg-ink-100 dark:hover:bg-ink-800 rounded-full transition-colors">
                <X size={20} className="text-ink-500" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-ink-50 dark:bg-ink-800/50 p-4 rounded-xl space-y-3">
                <div>
                  <p className="text-xs text-ink-500 uppercase font-semibold">Contact Info</p>
                  <p className="font-medium text-ink-900 dark:text-white mt-1">{selectedLead.name}</p>
                  <p className="text-sm text-ink-700 dark:text-ink-300">{selectedLead.email}</p>
                  <p className="text-sm text-ink-700 dark:text-ink-300">{selectedLead.phone}</p>
                </div>
                {selectedLead.property && (
                  <div className="pt-3 border-t border-ink-200 dark:border-ink-700">
                    <p className="text-xs text-ink-500 uppercase font-semibold">Interested In</p>
                    <p className="font-medium text-ink-900 dark:text-white mt-1">{selectedLead.property.title}</p>
                  </div>
                )}
                {selectedLead.message && (
                  <div className="pt-3 border-t border-ink-200 dark:border-ink-700">
                    <p className="text-xs text-ink-500 uppercase font-semibold">Message</p>
                    <p className="text-sm text-ink-700 dark:text-ink-300 mt-1 whitespace-pre-wrap">{selectedLead.message}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
