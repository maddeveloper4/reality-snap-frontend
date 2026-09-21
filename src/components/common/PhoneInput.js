import React from 'react';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

export default function CustomPhoneInput({ value, onChange, placeholder, disabled, required, className, id }) {
  return (
    <div className={`rs-phone-input w-full ${className || ''}`}>
      <PhoneInput
        international
        defaultCountry="IN"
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
