import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { searchAPI } from '@/services/api';
import { FiSearch, FiHome, FiBriefcase, FiUser } from 'react-icons/fi';
import { formatPrice } from '@/utils/cn';

export default function GlobalSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ properties: [], projects: [], builders: [] });
  const [loading, setLoading] = useState(false);

  // Initialize query from URL on load
  useEffect(() => {
    if (router.isReady && router.query.q) {
      setQuery(router.query.q);
      performSearch(router.query.q);
    }
  }, [router.isReady, router.query.q]);

  const performSearch = async (searchQuery) => {
    if (!searchQuery?.trim()) return;
    setLoading(true);
    try {
      // searchAPI.globalSearch should return unified results
      const res = await searchAPI.globalSearch({ q: searchQuery, limit: 10 });
      // Depending on backend structure, res.data may contain separate arrays or a mixed array.
      // Assuming it returns { properties: [], projects: [], builders: [] } or similar structure
      const data = res.data?.data || res.data;
      setResults({
        properties: data.properties || [],
        projects: data.projects || [],
        builders: data.builders || data.users || []
      });
    } catch (err) {
      console.error('Search failed', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    // Update URL query string
    router.push({ pathname: '/search', query: { q: query } }, undefined, { shallow: true });
    performSearch(query);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="bg-brand-600 dark:bg-brand-900 py-10 md:py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-6">Global Search</h1>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search properties, projects, builders..."
                className="w-full pl-12 pr-4 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand-400 text-slate-900 dark:text-white"
              />
            </div>
            <button 
              type="submit"
              className="px-8 py-4 bg-ink-900 hover:bg-ink-800 text-white font-medium rounded-xl transition"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {loading ? (
          <div className="text-center py-20 text-slate-500 dark:text-slate-400">Searching...</div>
        ) : (!results.properties?.length && !results.projects?.length && !results.builders?.length) && query ? (
          <div className="text-center py-20 text-slate-500 dark:text-slate-400">
            <FiSearch className="mx-auto text-5xl mb-4 opacity-20" />
            <h3 className="text-xl font-medium text-slate-700 dark:text-slate-200">No results found for "{query}"</h3>
            <p className="mt-2">Try adjusting your search keywords.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Properties */}
            {results.properties?.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">
                  <FiHome className="text-brand-600" size={20} />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Properties</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.properties.map(p => (
                    <Link key={p._id} href={`/properties/${p._id}`} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:shadow-lg transition">
                      <div className="h-48 bg-slate-200 dark:bg-slate-700">
                        {p.images?.[0] && <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />}
                      </div>
                      <div className="p-4">
                        <div className="text-brand-600 font-bold mb-1">{formatPrice(p.price)}</div>
                        <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-1">{p.title}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">{p.address?.locality || p.address?.city}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Projects */}
            {results.projects?.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">
                  <FiBriefcase className="text-brand-600" size={20} />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Projects</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.projects.map(p => (
                    <Link key={p._id} href={`/projects/${p.slug || p._id}`} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:shadow-lg transition">
                      <div className="p-4">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white line-clamp-1">{p.name}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{p.address?.locality || p.address?.city}</p>
                        <span className="inline-block mt-3 text-xs bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded capitalize">
                          {p.status?.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Builders/Agents */}
            {results.builders?.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">
                  <FiUser className="text-brand-600" size={20} />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Builders & Agents</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {results.builders.map(b => (
                    <Link key={b._id} href={`/${b.role === 'builder' ? 'builders' : 'brokers'}/${b._id}`} className="flex items-center gap-3 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:shadow transition">
                      <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-xl overflow-hidden">
                        {b.avatar ? <img src={b.avatar} className="w-full h-full object-cover" /> : b.name?.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white line-clamp-1">{b.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">{b.role}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
