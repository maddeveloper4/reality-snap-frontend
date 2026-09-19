import { Loader } from 'lucide-react';
import React from 'react';

/**
 * Standardized loading spinner for buttons and inline states.
 */
export default function Spinner({ size = 16, className = '' }) {
  return (
    <Loader 
      size={size} 
      className={`animate-spin ${className}`} 
      aria-hidden="true" 
    />
  );
}
