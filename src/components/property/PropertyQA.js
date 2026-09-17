import React from 'react';
import { FiMessageCircle } from 'react-icons/fi';

export default function PropertyQA({ propertyId, questions = [] }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-[20px] p-6 shadow-[0_8px_24px_rgba(149,157,165,0.2)] dark:shadow-none dark:border dark:border-slate-800 flex flex-col gap-4 mt-6">
      <div className="flex items-center justify-between">
        <h3 className="text-[22px] font-bold text-[#1D293D] dark:text-white">Questions & Answers</h3>
        {questions && questions.length > 0 && (
          <button className="text-sm font-bold text-[#0E9B00] hover:text-[#0c8a00] transition-colors" onClick={() => alert("Q&A submission feature coming soon!")}>
            Ask a Question
          </button>
        )}
      </div>
      
      {questions && questions.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="py-3 px-4 font-bold text-slate-700 dark:text-slate-300">Question</th>
                <th className="py-3 px-4 font-bold text-slate-700 dark:text-slate-300">Answer</th>
                <th className="py-3 px-4 font-bold text-slate-700 dark:text-slate-300 w-32">Date</th>
              </tr>
            </thead>
            <tbody>
              {questions.map((q, i) => (
                <tr key={i} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-4 px-4 text-sm font-medium text-slate-900 dark:text-white align-top">
                    <div className="flex gap-2">
                      <span className="text-[#0E9B00] font-bold shrink-0">Q:</span>
                      <span>{q.question}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-600 dark:text-slate-400 align-top">
                    {q.answer ? (
                      <div className="flex gap-2">
                        <span className="text-[#344186] font-bold shrink-0">A:</span>
                        <span>{q.answer}</span>
                      </div>
                    ) : (
                      <span className="italic text-slate-400">Waiting for answer...</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-500 whitespace-nowrap align-top">
                    {q.createdAt ? new Date(q.createdAt).toLocaleDateString() : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-12 flex flex-col items-center justify-center text-center bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/50 border-dashed">
          <div className="w-16 h-16 bg-[#ECFCE6] dark:bg-[#0E9B00]/10 rounded-full flex items-center justify-center mb-4">
            <FiMessageCircle size={28} className="text-[#0E9B00]" />
          </div>
          <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Questions Yet</h4>
          <p className="text-sm text-slate-500 max-w-sm mb-6">
            Have a question about this property? Be the first to ask the owner for more details.
          </p>
          <button 
            className="px-6 py-2.5 bg-[#0E9B00] text-white font-bold rounded-xl shadow-[0_4px_14px_rgba(14,155,0,0.25)] hover:bg-[#0c8a00] transition-colors"
            onClick={() => alert("Q&A submission feature coming soon!")}
          >
            Ask a Question
          </button>
        </div>
      )}
    </div>
  );
}
