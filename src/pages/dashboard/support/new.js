import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { supportAPI } from '@/services/api';
import { FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function NewTicketPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    category: 'general',
    priority: 'medium',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await supportAPI.createTicket(form);
      toast.success('Ticket created successfully');
      router.push('/dashboard/support');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors";
  const labelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
                
        <main className="flex-1 p-6 lg:p-8 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-brand-600 mb-6 transition-colors">
            <FiArrowLeft /> Back to Support
          </button>
          
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create New Ticket</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">We're here to help. Please provide details about your issue.</p>
          </div>

          <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Your Name <span className="text-red-500">*</span></label>
                <input type="text" name="name" required minLength={2} value={form.name} onChange={handleChange} className={inputClass} placeholder="John Doe" />
              </div>
              <div>
                <label className={labelClass}>Email Address <span className="text-red-500">*</span></label>
                <input type="email" name="email" required value={form.email} onChange={handleChange} className={inputClass} placeholder="john@example.com" />
              </div>
            </div>

            <div>
              <label className={labelClass}>Subject <span className="text-red-500">*</span></label>
              <input type="text" name="subject" required minLength={3} maxLength={200} value={form.subject} onChange={handleChange} className={inputClass} placeholder="Brief summary of your issue" />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Category</label>
                <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
                  <option value="general">General Inquiry</option>
                  <option value="technical">Technical Support</option>
                  <option value="billing">Billing & Payments</option>
                  <option value="property">Property Listing Issue</option>
                  <option value="auction">Auction Query</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Priority</label>
                <select name="priority" value={form.priority} onChange={handleChange} className={inputClass}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Message <span className="text-red-500">*</span></label>
              <textarea name="message" required minLength={10} maxLength={4000} rows={6} value={form.message} onChange={handleChange} className={inputClass} placeholder="Please describe your issue in detail..."></textarea>
            </div>

            <div className="flex justify-end pt-4">
              <button type="submit" disabled={loading} className="px-8 py-3 bg-brand-600 text-white rounded-xl font-medium hover:bg-brand-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
                {loading ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
