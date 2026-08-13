import { useState, useCallback, useRef } from 'react';
import { searchAPI } from '@/services/api';

/**
 * Custom hook for performing a global search with pagination defaults and abort support.
 * Returns a `performSearch` function and state values.
 */
export const useSearch = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  const performSearch = useCallback(
    async (query, extraParams = {}) => {
      // Cancel any in‑flight request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();
      setLoading(true);
      setError(null);
      try {
        const params = { q: query, page: 1, limit: 20, ...extraParams };
        const response = await searchAPI.globalSearch(params, abortControllerRef.current.signal);
        setResults(response.data);
      } catch (err) {
        if (!abortControllerRef.current?.signal?.aborted) {
          setError(err);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { results, loading, error, performSearch };
};
