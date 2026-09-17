import React, { useState } from 'react';
import { FiPhone, FiCopy, FiEye } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function PropertyContactCard({ property, contactForm, setContactForm, onSubmit, sending }) {
  const [showPhone, setShowPhone] = useState(false);

  const maskPhone = (phone) => {
    if (!phone) return '';
    if (phone.length <= 4) return phone;
    return phone.substring(0, 4) + ' •••••••';
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50 p-6 md:p-8">
      <h3 className="text-lg font-extrabold text-[#1D293D] mb-6">Contact us</h3>

      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-slate-800 rounded-full text-white flex items-center justify-center font-bold text-xl overflow-hidden shadow-sm">
          {property.owner?.profilePicture ? (
            <img src={property.owner.profilePicture} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            property.owner?.name?.[0]?.toUpperCase() || 'H'
          )}
        </div>
        <div>
          {property.owner?.name && <p className="font-bold text-[#1D293D] text-[15px]">{property.owner.name}</p>}
          {property.owner?.phone && (
            <div className="flex items-center gap-2 mt-0.5">
              {showPhone ? (
                <>
                  <p className="text-[13px] text-[#344186] font-bold flex items-center gap-1.5">
                    <FiPhone size={14} className="text-[#344186]" /> {property.owner.phone}
                  </p>
                  <button
                    onClick={() => { navigator.clipboard.writeText(property.owner.phone); toast.success('Phone number copied!'); }}
                    className="text-slate-400 hover:text-[#344186] transition-colors p-1"
                    title="Copy phone number"
                  >
                    <FiCopy size={14} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPhone(true)}
                  className="text-[13px] text-[#344186] font-bold flex items-center gap-1.5 hover:underline cursor-pointer group"
                >
                  <FiPhone size={14} className="text-[#344186]" /> 
                  <span>{maskPhone(property.owner.phone)}</span>
                  <span className="text-[#0E9B00] ml-1 flex items-center gap-1 text-[11px] opacity-80 group-hover:opacity-100 transition-opacity">
                    <FiEye size={12}/> View
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {[
          { label: 'Name', key: 'name', type: 'text', placeholder: 'Your full name', minLength: 2, maxLength: 120 },
          { label: 'Email', key: 'email', type: 'email', placeholder: 'Your email' },
          { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: 'Your phone number', minLength: 5, maxLength: 20 },
        ].map(({ label, key, type, placeholder, minLength, maxLength }) => (
          <div key={key}>
            <label className="block text-[11px] font-bold text-[#344186] mb-1.5">{label} <span className="text-red-500">*</span></label>
            <input
              type={type}
              required
              minLength={minLength}
              maxLength={maxLength}
              disabled={property.status !== 'available'}
              placeholder={placeholder}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-[#344186] disabled:opacity-60 shadow-sm"
              value={contactForm[key]}
              onChange={e => setContactForm({ ...contactForm, [key]: e.target.value })}
            />
          </div>
        ))}
        <div>
          <label className="block text-[11px] font-bold text-[#344186] mb-1.5">Message</label>
          <textarea
            disabled={property.status !== 'available'}
            maxLength={2000}
            rows={4}
            placeholder="Your message..."
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-[#344186] disabled:opacity-60 resize-none shadow-sm"
            value={contactForm.message}
            onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
          />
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
