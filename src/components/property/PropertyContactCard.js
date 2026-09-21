import { Phone, Copy, Eye } from 'lucide-react';
import React, { useState } from 'react';

import toast from 'react-hot-toast';
import PhoneInput from '@/components/common/PhoneInput';

export default function PropertyContactCard({ property, contactForm, setContactForm, onSubmit, sending }) {
  const [showPhone, setShowPhone] = useState(false);

  const maskPhone = (phone) => {
    if (!phone) return '';
    if (phone.length <= 4) return phone;
    return phone.substring(0, 4) + ' •••••••';
  };

  return (
    <div className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5 p-6 md:p-8">
      <h3 className="text-lg font-extrabold text-[#1D293D] dark:text-white mb-6">Contact us</h3>

      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-slate-800 rounded-full text-white flex items-center justify-center font-bold text-xl overflow-hidden shadow-sm">
          {property.owner?.profilePicture ? (
            <img src={property.owner.profilePicture} alt={property.owner?.name} className="w-full h-full object-cover" />
          ) : (
            property.owner?.name?.[0]?.toUpperCase() || 'U'
          )}
        </div>
        <div>
          {property.owner?.name && <p className="font-bold text-[#1D293D] dark:text-white text-[15px]">{property.owner.name}</p>}
          {property.owner?.phone && (
            <div className="mt-1">
              {showPhone ? (
                <div className="flex items-center gap-2">
                  <p className="text-[13px] text-[#344186] dark:text-[#AAB7FF] font-bold flex items-center gap-1.5">
                    <Phone size={14} className="text-[#344186] dark:text-[#AAB7FF]" /> {property.owner.phone}
                  </p>
                  <button
                    onClick={() => { navigator.clipboard.writeText(property.owner.phone); toast.success('Phone number copied!'); }}
                    className="text-slate-400 hover:text-[#344186] dark:hover:text-[#AAB7FF] transition-colors p-1"
                    title="Copy phone number"
                  >
                    <Copy size={12} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowPhone(true)}
                  className="text-[13px] text-[#344186] dark:text-[#AAB7FF] font-bold flex items-center gap-1.5 hover:underline cursor-pointer group"
                >
                  <Phone size={14} className="text-[#344186] dark:text-[#AAB7FF]" /> 
                  <span>{maskPhone(property.owner.phone)}</span>
                  <span className="text-[#0E9B00] ml-1 flex items-center gap-1 text-[11px] opacity-80 group-hover:opacity-100 transition-opacity">
                    <Eye size={12}/> View
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-4 mb-6">
          {Object.entries({ name: 'Name', phone: 'Phone Number', email: 'Email' }).map(([key, label]) => (
            <div key={key}>
              <label className="block text-[11px] font-bold text-[#344186] dark:text-[#AAB7FF] mb-1.5">{label} <span className="text-red-500">*</span></label>
              {key === 'phone' ? (
                <PhoneInput
                  placeholder={`Your ${label.toLowerCase()}`}
                  className="[&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:px-4 [&_.PhoneInputInput]:py-3 [&_.PhoneInputInput]:bg-white dark:[&_.PhoneInputInput]:bg-[#14223A] [&_.PhoneInputInput]:border [&_.PhoneInputInput]:border-slate-200 dark:[&_.PhoneInputInput]:border-white/5 [&_.PhoneInputInput]:rounded-xl [&_.PhoneInputInput]:text-xs [&_.PhoneInputInput]:text-slate-900 dark:[&_.PhoneInputInput]:text-white [&_.PhoneInputInput]:focus:outline-none [&_.PhoneInputInput]:focus:border-[#344186] dark:[&_.PhoneInputInput]:focus:border-[#AAB7FF] [&_.PhoneInputInput]:disabled:opacity-60 [&_.PhoneInputInput]:shadow-sm"
                  value={contactForm[key]}
                  onChange={value => setContactForm(prev => ({ ...prev, [key]: value }))}
                  disabled={property.status !== 'available'}
                />
              ) : (
                <input
                  placeholder={`Your ${label.toLowerCase()}`}
                  className="w-full px-4 py-3 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#344186] dark:focus:border-[#AAB7FF] disabled:opacity-60 shadow-sm"
                  value={contactForm[key]}
                  onChange={e => setContactForm(prev => ({ ...prev, [key]: e.target.value }))}
                  disabled={property.status !== 'available'}
                />
              )}
            </div>
          ))}
          <div>
            <label className="block text-[11px] font-bold text-[#344186] dark:text-[#AAB7FF] mb-1.5">Message</label>
            <textarea
              placeholder="Your message..."
              className="w-full px-4 py-3 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#344186] dark:focus:border-[#AAB7FF] disabled:opacity-60 resize-none shadow-sm"
              value={contactForm.message}
              onChange={e => setContactForm(prev => ({ ...prev, message: e.target.value }))}
              rows={4}
              disabled={property.status !== 'available'}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={sending || property.status !== 'available'}
          className="w-full py-4 bg-white border border-[#0E9B00] text-[#0E9B00] hover:bg-[#ECFCE6] font-bold text-sm rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
        >
          {property.status === 'sold' || property.status === 'rented' ? 'Not Available' : sending ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}
