import React from 'react';

/**
 * Standardized Empty State component.
 * 
 * @param {Object} props
 * @param {string} props.title - The primary message indicating what is empty.
 * @param {string} props.description - A brief explanation of why it's empty or what to do.
 * @param {React.ReactNode} [props.icon] - Optional icon to display above the title.
 * @param {React.ReactNode} [props.action] - Optional call-to-action button or element.
 * @param {string} [props.className] - Additional wrapper classes.
 */
export default function EmptyState({ title, description, icon, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center p-10 text-center animate-fade-in ${className}`}>
      {icon && (
        <div className="mb-4 text-slate-400 dark:text-slate-500 dark:text-[#B4BFBA]">
          {React.isValidElement(icon) ? icon : React.createElement(icon, { size: 40 })}
        </div>
      )}
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-slate-500 dark:text-[#B4BFBA] max-w-md mb-6">
          {description}
        </p>
      )}
      {action && (
        <div className="mt-2">
          {action}
        </div>
      )}
    </div>
  );
}
