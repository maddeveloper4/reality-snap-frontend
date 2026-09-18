import { useState } from 'react';
import Head from 'next/head';
import toast from 'react-hot-toast';
import { FiMapPin, FiMail, FiPhone, FiClock, FiSend } from 'react-icons/fi';

const SUPPORT_EMAIL = 'info@realitysnap.com';

const contactCards = [
  { icon: FiMapPin, title: 'Office', lines: ['Hyderabad, Telangana', 'India'] },
  { icon: FiMail, title: 'Email', lines: [SUPPORT_EMAIL], href: `mailto:${SUPPORT_EMAIL}` },
  { icon: FiPhone, title: 'Phone', lines: ['+91 9550100002'], href: 'tel:+919550100002' },
  { icon: FiClock, title: 'Hours', lines: ['Mon - Sat', '9:00 AM - 7:00 PM IST'] },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }
    const subject = encodeURIComponent(form.subject || `Enquiry from ${form.name}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone || '-'}\n\n${form.message}`
    );
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    toast.success('Opening your email app to send the message…');
  };

  const inputClass = 'w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#112240] text-sm text-slate-900 dark:text-[#F5F7F6] focus:ring-2 focus:ring-brand-500 outline-none';

  return (
    <>
      <Head><title>Contact Us · Realto</title></Head>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-3">Get in Touch</h1>
          <p className="text-slate-500 dark:text-[#B8CDF4] max-w-xl mx-auto">Have a question about a listing, your account, or partnering with us? We&apos;d love to hear from you.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-10">
          {contactCards.map((c) => {
            const inner = (
              <>
                <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mb-3">
                  <c.icon size={20} />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] mb-1">{c.title}</h3>
                {c.lines.map((l) => <p key={l} className="text-sm text-slate-500 dark:text-[#B8CDF4]">{l}</p>)}
              </>
            );
            return c.href ? (
              <a key={c.title} href={c.href} className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-5 hover:shadow-md hover:border-brand-300 transition block">{inner}</a>
            ) : (
              <div key={c.title} className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-5">{inner}</div>
            );
          })}
        </div>

        <div className="max-w-2xl mx-auto bg-white dark:bg-[#112240] rounded-2xl border border-slate-200 dark:border-white/5 p-6 md:p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6">Send us a message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B8CDF4] mb-1">Name *</label>
                <input value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Your full name" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B8CDF4] mb-1">Email *</label>
                <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@email.com" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B8CDF4] mb-1">Phone</label>
                <input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+91 ..." className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-[#B8CDF4] mb-1">Subject</label>
                <input value={form.subject} onChange={(e) => update('subject', e.target.value)} placeholder="How can we help?" className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B8CDF4] mb-1">Message *</label>
              <textarea value={form.message} onChange={(e) => update('message', e.target.value)} rows={5} placeholder="Tell us a bit more…" className={inputClass} />
            </div>
            <button type="submit" className="flex items-center justify-center gap-2 w-full py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition">
              <FiSend size={16} /> Send Message
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
