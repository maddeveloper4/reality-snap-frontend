import React from 'react';
import { FiLoader } from 'react-icons/fi';

/**
 * Standardized loading spinner for buttons and inline states.
 */
export default function Spinner({ size = 16, className = '' }) {
  return (
    <FiLoader 
      size={size} 
      className={`animate-spin ${className}`} 
      aria-hidden="true" 
    />
  );
}
