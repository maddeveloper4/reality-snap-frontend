import { Map, Activity, Filter, Maximize, Minimize } from 'lucide-react';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { analyticsAPI, contentAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';

const HotspotsMap = dynamic(() => import('@/components/map/HotspotsMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-slate-900 animate-pulse flex items-center justify-center text-slate-500 dark:text-[#B4BFBA]">
      Loading map...
    </div>
  )
});

export default function HotspotsPage() {
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('Hyderabad');
  const [cities, setCities] = useState(['Hyderabad', 'Bangalore', 'Mumbai']);

  useEffect(() => {
    contentAPI.getCities()
      .then(res => {
        if (res.data?.data?.length > 0) {
          setCities(res.data.data);
        }
      })
      .catch(console.error);
  }, []);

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

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    const el = document.getElementById('heatmap-page');
    if (!el) return;
    
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(console.error);
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <>
      <Head>
        <title>Hotspots - Realto</title>
      </Head>

      <div id="heatmap-page" className={`flex flex-col bg-white dark:bg-[#14223A] ${isFullscreen ? 'h-screen' : 'h-[calc(100vh-72px)]'}`}>
        <div className="bg-white dark:bg-[#14223A] border-b border-slate-200 dark:border-white/5 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
              <Map className="text-brand-500" /> Hotspots
            </h1>
            <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mt-1">Discover high-demand localities based on buyer activity and listings.</p>
          </div>

          <div className="flex items-center gap-3 z-10">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <select 
                value={city} 
                onChange={(e) => setCity(e.target.value)}
                className="pl-9 pr-8 py-2 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none"
              >
                {cities.map((c, idx) => (
                  <option key={idx} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <button
              onClick={toggleFullscreen}
              className="p-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
            </button>
          </div>
        </div>

        <div className="flex-1 relative bg-slate-900">
          <HotspotsMap hotspots={hotspots} />

          {loading && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[400] bg-white dark:bg-[#101D33] backdrop-blur-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm font-semibold text-brand-600">
              <Activity className="animate-pulse" /> Analyzing Market Data...
            </div>
          )}

          {/* Legend */}
          <div className="absolute bottom-6 right-6 z-[400] bg-white dark:bg-[#101D33] backdrop-blur-sm p-4 rounded-xl shadow-xl border border-slate-200 dark:border-white/5 w-48">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Demand Heat Level</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-red-500 opacity-60 border border-red-500"></div>
                <span className="text-sm font-medium text-slate-700 dark:text-[#B4BFBA]">High (Hot)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-orange-500 opacity-60 border border-orange-500"></div>
                <span className="text-sm font-medium text-slate-700 dark:text-[#B4BFBA]">Medium</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-yellow-500 opacity-60 border border-yellow-500"></div>
                <span className="text-sm font-medium text-slate-700 dark:text-[#B4BFBA]">Low (Cool)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
