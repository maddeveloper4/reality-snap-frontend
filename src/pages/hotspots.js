import { useState, useEffect } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { analyticsAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import { FiMap, FiActivity, FiFilter } from 'react-icons/fi';

const HotspotsMap = dynamic(() => import('@/components/map/HotspotsMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-slate-900 animate-pulse flex items-center justify-center text-slate-500 dark:text-slate-400">
      Loading map...
    </div>
  )
});

export default function HotspotsPage() {
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('Hyderabad');

  useEffect(() => {
    const fetchHotspots = async () => {
      setLoading(true);
      try {
        const { data } = await analyticsAPI.getHotspots({ city });
        if (data?.data?.hotspots) {
          setHotspots(data.data.hotspots);
        }
      } catch (error) {
        console.error('Failed to fetch hotspots:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHotspots();
  }, [city]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[var(--background)]">
      <Head>
        <title>Market Heatmap - Reality Snap</title>
      </Head>

      <Navbar />

      <main className="flex-1 flex flex-col pt-20">
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FiMap className="text-brand-500" /> Market Heatmap
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Discover high-demand localities based on buyer activity and listings.</p>
          </div>
          
          <div className="flex items-center gap-3 z-10">
            <div className="relative">
              <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <select 
                value={city} 
                onChange={(e) => setCity(e.target.value)}
                className="pl-9 pr-8 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none"
              >
                <option value="Hyderabad">Hyderabad</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Mumbai">Mumbai</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 relative bg-slate-900">
          <HotspotsMap hotspots={hotspots} />
          
          {loading && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[400] bg-white dark:bg-slate-900/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm font-semibold text-brand-600">
              <FiActivity className="animate-pulse" /> Analyzing Market Data...
            </div>
          )}
          
          {/* Legend */}
          <div className="absolute bottom-6 right-6 z-[400] bg-white dark:bg-slate-900/95 backdrop-blur-sm p-4 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 w-48">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Demand Heat Level</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-red-500 opacity-60 border border-red-500"></div>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">High (Hot)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-orange-500 opacity-60 border border-orange-500"></div>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Medium</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-yellow-500 opacity-60 border border-yellow-500"></div>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Low (Cool)</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
