import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { aiAPI, propertyAPI } from '@/services/api';
import { FiCpu, FiSearch, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';

export default function DashboardAI() {
  const { user, loading: authLoading } = useAuth();
  const [propertyId, setPropertyId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [myProperties, setMyProperties] = useState([]);
  const [fetchingProps, setFetchingProps] = useState(true);

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredProperties = myProperties.filter(p => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const title = p.title?.toLowerCase() || '';
    const city = p.address?.city?.toLowerCase() || p.city?.toLowerCase() || '';
    const id = p._id?.toLowerCase() || p.id?.toLowerCase() || '';
    return title.includes(q) || city.includes(q) || id.includes(q);
  });

  const handleSelectProperty = (prop) => {
    setPropertyId(prop._id || prop.id);
    setSearchQuery(`${prop.title} - ${prop.address?.city || prop.city || 'Location unavailable'}`);
    setShowSuggestions(false);
  };

  useEffect(() => {
    if (user && user._id) {
      propertyAPI.getAll({ owner: user._id, limit: 100 })
        .then(res => {
          setMyProperties(res.data?.data || []);
        })
        .catch(err => {
          console.error("Failed to fetch user properties", err);
        })
        .finally(() => setFetchingProps(false));
    } else {
      setFetchingProps(false);
    }
  }, [user]);

  const analyzeProperty = async () => {
    if (!propertyId) return;
    setLoading(true);
    setError('');
    try {
      const [invRes, growthRes] = await Promise.all([
        aiAPI.getInvestmentScore(propertyId).catch(() => ({ data: null })),
        aiAPI.getGrowthPrediction(propertyId).catch(() => ({ data: null }))
      ]);
      setAnalysis({
        investment: invRes.data?.data,
        growth: growthRes.data?.data
      });
    } catch (err) {
      setError('Analysis failed. Please check the Property ID.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <main className="min-w-0">
          <div className="mb-6">
              <h1 className="text-2xl font-bold text-ink-900 dark:text-[#F5F7F6] flex items-center gap-2">
                <FiCpu className="text-brand-600" /> AI Property Analytics
              </h1>
              <p className="text-slate-500 dark:text-[#B4BFBA] mt-1">Get instant valuations, growth predictions, and investment scores.</p>
            </div>
            
            <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
              <div className="flex gap-4">
                {fetchingProps ? (
                  <div className="flex-1 px-4 py-2 border rounded-lg dark:bg-[#14223A] dark:border-white/5 text-slate-500 dark:text-[#B4BFBA]">Loading properties...</div>
                ) : (
                  <div className="relative flex-1" ref={searchRef}>
                    <input
                      type="text"
                      className="w-full px-4 py-2 border rounded-lg dark:bg-[#14223A] dark:border-white/5 bg-white dark:bg-[#14223A]"
                      placeholder="Search property by name, location or ID..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowSuggestions(true);
                        // If they clear the text, clear the selected ID
                        if (!e.target.value) setPropertyId('');
                        // If they are typing a custom ID that doesn't match a property, we still want to allow it just in case
                        else setPropertyId(e.target.value);
                      }}
                      onFocus={() => setShowSuggestions(true)}
                    />
                    
                    {showSuggestions && filteredProperties.length > 0 && myProperties.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {filteredProperties.map(p => (
                          <div 
                            key={p._id || p.id}
                            className="px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer border-b border-slate-100 dark:border-white/5/50 last:border-0 dark:bg-[var(--rt-bg-page)]"
                            onClick={() => handleSelectProperty(p)}
                          >
                            <div className="font-medium text-slate-900 dark:text-[#F5F7F6]">{p.title}</div>
                            <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">{p.address?.city || p.city || 'Location unavailable'} • ID: {p._id || p.id}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    {showSuggestions && searchQuery && filteredProperties.length === 0 && myProperties.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg shadow-lg px-4 py-3 text-sm text-slate-500 dark:text-[#B4BFBA] text-center">
                        No properties found matching "{searchQuery}"
                      </div>
                    )}
                  </div>
                )}
                <button 
                  onClick={analyzeProperty}
                  disabled={loading || !propertyId}
                  className="flex items-center gap-2 px-6 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50"
                >
                  {loading ? 'Analyzing...' : <><FiSearch /> Analyze</>}
                </button>
              </div>
              {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}
            </div>

            {analysis && (
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Investment Score Detailed Card */}
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 flex flex-col">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <FiCheckCircle className="text-green-500" /> Investment Score
                  </h3>
                  {analysis.investment ? (
                    <div className="flex flex-col flex-1">
                      <div className="flex items-end gap-3 mb-4">
                        <div className="text-5xl font-bold text-brand-600">{analysis.investment.overall || analysis.investment.score}</div>
                        <div className="text-slate-500 dark:text-[#B4BFBA] mb-1 font-medium">/ 10</div>
                      </div>
                      <p className="text-slate-600 dark:text-[#B4BFBA] mb-6 leading-relaxed">
                        {analysis.investment.details || analysis.investment.summary}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-3 mt-auto">
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600/50">
                          <div className="text-xs text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider mb-1 font-medium">Rental Yield</div>
                          <div className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{analysis.investment.rentalYield}/10</div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600/50">
                          <div className="text-xs text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider mb-1 font-medium">Appreciation</div>
                          <div className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{analysis.investment.capitalAppreciation}/10</div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600/50">
                          <div className="text-xs text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider mb-1 font-medium">Proximity</div>
                          <div className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{analysis.investment.proximityScore}/10</div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600/50">
                          <div className="text-xs text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider mb-1 font-medium">Infrastructure</div>
                          <div className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{analysis.investment.infrastructureScore}/10</div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600/50 col-span-2">
                          <div className="text-xs text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider mb-1 font-medium">Demand & Supply</div>
                          <div className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{analysis.investment.demandSupplyScore}/10</div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-500 dark:text-[#B4BFBA] flex-1 flex items-center justify-center">Data unavailable</p>
                  )}
                </div>
                
                {/* Growth Predictions Detailed Card */}
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 flex flex-col">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <FiTrendingUp className="text-blue-500" /> Growth Predictions
                  </h3>
                  {analysis.growth ? (
                    <div className="flex flex-col flex-1">
                      <div className="grid grid-cols-3 gap-3 mb-6">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800/50 text-center">
                          <div className="text-sm text-blue-600 dark:text-blue-400 font-semibold mb-1">1 Year</div>
                          <div className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-1">+{analysis.growth.oneYear?.percentage}%</div>
                          <div className="text-[10px] text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">{(analysis.growth.oneYear?.confidence * 100).toFixed(0)}% conf</div>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800/50 text-center">
                          <div className="text-sm text-blue-600 dark:text-blue-400 font-semibold mb-1">3 Years</div>
                          <div className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-1">+{analysis.growth.threeYear?.percentage}%</div>
                          <div className="text-[10px] text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">{(analysis.growth.threeYear?.confidence * 100).toFixed(0)}% conf</div>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800/50 text-center">
                          <div className="text-sm text-blue-600 dark:text-blue-400 font-semibold mb-1">5 Years</div>
                          <div className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-1">+{analysis.growth.fiveYear?.percentage}%</div>
                          <div className="text-[10px] text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">{(analysis.growth.fiveYear?.confidence * 100).toFixed(0)}% conf</div>
                        </div>
                      </div>
                      
                      {analysis.growth.drivers && analysis.growth.drivers.length > 0 && (
                        <div className="mt-auto bg-slate-50 dark:bg-[#101D33] rounded-xl p-4 border border-slate-100 dark:border-white/5/50">
                          <h4 className="text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider mb-3">Key Growth Drivers</h4>
                          <ul className="space-y-2">
                            {analysis.growth.drivers.map((driver, idx) => (
                              <li key={idx} className="flex gap-2.5 text-sm text-slate-700 dark:text-[#B4BFBA] items-start">
                                <span className="text-brand-500 mt-1 font-bold text-lg leading-none">•</span>
                                <span className="leading-snug">{driver}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-slate-500 dark:text-[#B4BFBA] flex-1 flex items-center justify-center">Data unavailable</p>
                  )}
                </div>
              </div>
            )}
          </main>
      </div>
    </div>
  );
}
