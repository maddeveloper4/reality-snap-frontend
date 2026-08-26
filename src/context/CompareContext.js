'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CompareContext = createContext();

export function CompareProvider({ children }) {
  const [compareIds, setCompareIds] = useState([]);

  useEffect(() => {
    // Load from local storage on mount
    try {
      const stored = localStorage.getItem('rs_compare_ids');
      if (stored) {
        setCompareIds(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load compare ids', e);
    }
  }, []);

  useEffect(() => {
    // Save to local storage on change
    try {
      localStorage.setItem('rs_compare_ids', JSON.stringify(compareIds));
    } catch (e) {
      console.error('Failed to save compare ids', e);
    }
  }, [compareIds]);

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((pid) => pid !== id);
      }
      if (prev.length >= 3) {
        toast.error('You can only compare up to 3 properties');
        return prev;
      }
      toast.success('Property added to compare');
      return [...prev, id];
    });
  };

  const removeFromCompare = (id) => {
    setCompareIds((prev) => prev.filter((pid) => pid !== id));
  };

  const clearCompare = () => {
    setCompareIds([]);
  };

  return (
    <CompareContext.Provider
      value={{
        compareIds,
        toggleCompare,
        removeFromCompare,
        clearCompare,
        setCompareIds,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}
