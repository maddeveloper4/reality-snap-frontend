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
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><FiCheckCircle className="text-green-500" /> Investment Score</h3>
                  {analysis.investment ? (
                    <div>
                      <div className="text-4xl font-bold text-brand-600 mb-2">{analysis.investment.score}/10</div>
                      <p className="text-slate-600 dark:text-slate-300">{analysis.investment.summary}</p>
                    </div>
                  ) : (
                    <p className="text-slate-500">Data unavailable</p>
                  )}
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><FiTrendingUp className="text-blue-500" /> 5-Year Growth</h3>
                  {analysis.growth ? (
                    <div>
                      <div className="text-4xl font-bold text-blue-600 mb-2">+{analysis.growth.fiveYear.percentage}%</div>
                      <p className="text-slate-600 dark:text-slate-300">Projected capital appreciation over 5 years.</p>
                    </div>
                  ) : (
                    <p className="text-slate-500">Data unavailable</p>
                  )}
                </div>
              </div>
            )}
          </main>
      </div>
    </div>
  );
}
