import React, { useState, useEffect } from 'react';
import { FiX, FiMaximize, FiMinimize, FiDownload } from 'react-icons/fi';

export default function DocumentViewerModal({ documentUrl, documentName, isOpen, onClose }) {
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !documentUrl) return null;

  const isImage = documentUrl.match(/\.(jpeg|jpg|gif|png|webp)$/i) != null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      <div 
        className={`relative flex flex-col bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl transition-all duration-300 ${
          isFullScreen ? 'w-full h-full' : 'w-full max-w-5xl h-[85vh]'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800/50 bg-white dark:bg-slate-900">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 truncate pr-4">{documentName || 'Document Viewer'}</h3>
          <div className="flex items-center gap-2">
            <a 
              href={documentUrl} 
              download 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
              title="Download"
            >
              <FiDownload size={20} />
            </a>
            <button 
              onClick={() => setIsFullScreen(!isFullScreen)}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
              title={isFullScreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullScreen ? <FiMinimize size={20} /> : <FiMaximize size={20} />}
            </button>
            <button 
              onClick={onClose}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-2"
              title="Close"
            >
              <FiX size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 bg-slate-100 dark:bg-slate-800 relative overflow-auto flex items-center justify-center">
          {isImage ? (
            <img 
              src={documentUrl} 
              alt={documentName} 
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <iframe 
              src={`${documentUrl}#toolbar=0`} 
              title={documentName}
              className="w-full h-full border-none"
            />
          )}
        </div>
      </div>
    </div>
  );
}
