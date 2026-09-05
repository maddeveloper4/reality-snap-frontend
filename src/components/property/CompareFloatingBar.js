'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCompare } from '@/context/CompareContext';
import { FiX, FiGitMerge } from 'react-icons/fi';

export default function CompareFloatingBar() {
  const { compareIds, clearCompare, removeFromCompare } = useCompare();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || compareIds.length === 0) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-4 left-1/2 -translate-x-1/2 z-[100] animate-fade-in-up">
      <div className="bg-white dark:bg-slate-800 rounded-full shadow-2xl border border-slate-200 dark:border-slate-700 p-2 pr-4 flex items-center gap-4 text-sm font-medium">
        <div className="flex -space-x-2 pl-2">
          {compareIds.map((id, index) => (
            <div
              key={id}
              className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 border-2 border-white dark:border-slate-800 flex items-center justify-center relative group"
            >
              <span className="text-xs font-bold">{index + 1}</span>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  removeFromCompare(id);
                }}
                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <FiX size={10} />
              </button>
            </div>
          ))}
        </div>
        
        <div className="text-slate-700 dark:text-slate-300">
          {compareIds.length} / 3 selected
        </div>
        
        <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
        
        <div className="flex gap-2">
          <Link
            href={`/compare?ids=${compareIds.join(',')}`}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-full transition-colors"
          >
            <FiGitMerge />
            Compare
          </Link>
          <button
            onClick={clearCompare}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            title="Clear all"
          >
            <FiX size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
