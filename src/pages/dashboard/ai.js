import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { aiAPI, propertyAPI } from '@/services/api';
import { FiCpu, FiSearch, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';
import { useEffect } from 'react';

export default function DashboardAI() {
  const { user, loading: authLoading } = useAuth();
  const [propertyId, setPropertyId] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [myProperties, setMyProperties] = useState([]);
  const [fetchingProps, setFetchingProps] = useState(true);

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
              <h1 className="text-2xl font-bold text-ink-900 dark:text-white flex items-center gap-2">
                <FiCpu className="text-brand-600" /> AI Property Analytics
              </h1>
              <p className="text-slate-500 mt-1">Get instant valuations, growth predictions, and investment scores.</p>
            </div>
            
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
              <div className="flex gap-4">
                {fetchingProps ? (
                  <div className="flex-1 px-4 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-700 text-slate-500">Loading properties...</div>
                ) : myProperties.length > 0 ? (
                  <select
                    className="flex-1 px-4 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-700 bg-white"
                    value={propertyId}
                    onChange={e => setPropertyId(e.target.value)}
                  >
                    <option value="">Select a property to analyze...</option>
                    {myProperties.map(p => (
                      <option key={p._id || p.id} value={p._id || p.id}>
                        {p.title} - {p.address?.city || p.city || 'Location unavailable'}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input 
                    type="text" 
                    placeholder="Enter Property ID to analyze..." 
                    className="flex-1 px-4 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-700"
                    value={propertyId}
                    onChange={e => setPropertyId(e.target.value)}
                  />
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
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 flex flex-col">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <FiCheckCircle className="text-green-500" /> Investment Score
                  </h3>
                  {analysis.investment ? (
                    <div className="flex flex-col flex-1">
                      <div className="flex items-end gap-3 mb-4">
                        <div className="text-5xl font-bold text-brand-600">{analysis.investment.overall || analysis.investment.score}</div>
                        <div className="text-slate-500 mb-1 font-medium">/ 10</div>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                        {analysis.investment.details || analysis.investment.summary}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-3 mt-auto">
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600/50">
                          <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 font-medium">Rental Yield</div>
                          <div className="font-semibold text-slate-900 dark:text-white">{analysis.investment.rentalYield}/10</div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600/50">
                          <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 font-medium">Appreciation</div>
                          <div className="font-semibold text-slate-900 dark:text-white">{analysis.investment.capitalAppreciation}/10</div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600/50">
                          <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 font-medium">Proximity</div>
                          <div className="font-semibold text-slate-900 dark:text-white">{analysis.investment.proximityScore}/10</div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600/50">
                          <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 font-medium">Infrastructure</div>
                          <div className="font-semibold text-slate-900 dark:text-white">{analysis.investment.infrastructureScore}/10</div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border border-slate-100 dark:border-slate-600/50 col-span-2">
                          <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 font-medium">Demand & Supply</div>
                          <div className="font-semibold text-slate-900 dark:text-white">{analysis.investment.demandSupplyScore}/10</div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-500 flex-1 flex items-center justify-center">Data unavailable</p>
                  )}
                </div>
                
                {/* Growth Predictions Detailed Card */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 flex flex-col">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <FiTrendingUp className="text-blue-500" /> Growth Predictions
                  </h3>
                  {analysis.growth ? (
                    <div className="flex flex-col flex-1">
                      <div className="grid grid-cols-3 gap-3 mb-6">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800/50 text-center">
                          <div className="text-sm text-blue-600 dark:text-blue-400 font-semibold mb-1">1 Year</div>
                          <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">+{analysis.growth.oneYear?.percentage}%</div>
                          <div className="text-[10px] text-slate-500 uppercase tracking-wider">{(analysis.growth.oneYear?.confidence * 100).toFixed(0)}% conf</div>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800/50 text-center">
                          <div className="text-sm text-blue-600 dark:text-blue-400 font-semibold mb-1">3 Years</div>
                          <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">+{analysis.growth.threeYear?.percentage}%</div>
                          <div className="text-[10px] text-slate-500 uppercase tracking-wider">{(analysis.growth.threeYear?.confidence * 100).toFixed(0)}% conf</div>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800/50 text-center">
                          <div className="text-sm text-blue-600 dark:text-blue-400 font-semibold mb-1">5 Years</div>
                          <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">+{analysis.growth.fiveYear?.percentage}%</div>
                          <div className="text-[10px] text-slate-500 uppercase tracking-wider">{(analysis.growth.fiveYear?.confidence * 100).toFixed(0)}% conf</div>
                        </div>
                      </div>
                      
                      {analysis.growth.drivers && analysis.growth.drivers.length > 0 && (
                        <div className="mt-auto bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700/50">
                          <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Key Growth Drivers</h4>
                          <ul className="space-y-2">
                            {analysis.growth.drivers.map((driver, idx) => (
                              <li key={idx} className="flex gap-2.5 text-sm text-slate-700 dark:text-slate-300 items-start">
                                <span className="text-brand-500 mt-1 font-bold text-lg leading-none">•</span>
                                <span className="leading-snug">{driver}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-slate-500 flex-1 flex items-center justify-center">Data unavailable</p>
                  )}
                </div>
              </div>
            )}
          </main>
      </div>
    </div>
  );
}
