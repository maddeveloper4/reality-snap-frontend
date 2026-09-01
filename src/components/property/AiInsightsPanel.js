import React from 'react';
import { FiTrendingUp, FiShield, FiCompass, FiPieChart } from 'react-icons/fi';

export default function AiInsightsPanel({ investmentScore, growthPrediction, legalAnalysis, vastuAnalysis }) {
  // Gracefully handle missing data
  if (!investmentScore && !growthPrediction && !legalAnalysis && !vastuAnalysis) return null;

  return (
    <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-indigo-900 rounded-[20px] p-1 shadow-lg mt-8">
      <div className="bg-white dark:bg-slate-900 rounded-[18px] p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-[#1D293D] dark:text-white">AI Property Insights</h3>
            <p className="text-xs text-slate-500 font-medium">Powered by Reality Snap AI Models</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Investment Score */}
          {investmentScore && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                  <FiPieChart size={18} />
                  <span className="font-bold text-sm">Investment Score</span>
                </div>
                <div className="bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-bold">
                  {investmentScore.score}/100
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {investmentScore.summary}
              </p>
              <p className="text-xs font-semibold text-slate-500 mt-3 uppercase tracking-wider">
                Risk Level: <span className={investmentScore.risk === 'Low' ? 'text-green-600' : 'text-amber-600'}>{investmentScore.risk}</span>
              </p>
            </div>
          )}

          {/* Growth Prediction */}
          {growthPrediction && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <FiTrendingUp size={18} />
                  <span className="font-bold text-sm">Appreciation Forecast</span>
                </div>
                <div className="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-3 py-1 rounded-full text-xs font-bold">
                  {growthPrediction.trend}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">1-Year Est.</p>
                  <p className="font-bold text-lg text-[#1D293D] dark:text-white">{growthPrediction.nextYear}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">5-Year Est.</p>
                  <p className="font-bold text-lg text-[#1D293D] dark:text-white">{growthPrediction.fiveYears}</p>
                </div>
              </div>
            </div>
          )}

          {/* Legal Analysis */}
          {legalAnalysis && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <FiShield size={18} />
                  <span className="font-bold text-sm">Legal & Compliance Check</span>
                </div>
                {legalAnalysis.verified ? (
                  <div className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    Verified
                  </div>
                ) : null}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                {legalAnalysis.riskLevel} - Initial title deed and encumbrance scan completed.
              </p>
              {legalAnalysis.issues?.length > 0 && (
                <ul className="text-xs text-amber-600 space-y-1 list-disc pl-4">
                  {legalAnalysis.issues.map((issue, idx) => (
                    <li key={idx}>{issue}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Vastu Analysis */}
          {vastuAnalysis && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
                  <FiCompass size={18} />
                  <span className="font-bold text-sm">Vastu Shastra Score</span>
                </div>
                <div className="bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300 px-3 py-1 rounded-full text-xs font-bold">
                  {vastuAnalysis.vastuScore}/100
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-2">
                <strong>Primary Facing:</strong> {vastuAnalysis.primaryFacing} - {vastuAnalysis.complianceStatus}
              </p>
              {vastuAnalysis.remedies?.length > 0 && (
                <div className="mt-3 border-t border-orange-100 dark:border-orange-900/30 pt-3">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Suggested Remedies:</p>
                  <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-disc pl-4">
                    {vastuAnalysis.remedies.map((remedy, idx) => (
                      <li key={idx}>{remedy}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
