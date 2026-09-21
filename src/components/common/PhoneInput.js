import React from 'react';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

export default function CustomPhoneInput({ value, onChange, placeholder, disabled, required, className, id }) {
  return (
    <div className={`rs-phone-input w-full [&_.PhoneInputCountry]:border-r [&_.PhoneInputCountry]:border-slate-200 dark:[&_.PhoneInputCountry]:border-white/10 [&_.PhoneInputCountry]:pr-3 [&_.PhoneInputCountry]:mr-2 [&_.PhoneInputCountry]:flex-shrink-0 ${className || ''}`}>
      <PhoneInput
        international
        defaultCountry="IN"
        countryCallingCodeEditable={false}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        placeholder={placeholder || 'Phone Number'}
        id={id}
      />
    </div>
  );
}
