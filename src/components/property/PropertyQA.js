import React, { useState } from 'react';
import { FiMessageCircle, FiX } from 'react-icons/fi';
import { qaAPI } from '@/services/api';
import toast from 'react-hot-toast';

export default function PropertyQA({ propertyId, questions = [], onQuestionAdded }) {
  const [showModal, setShowModal] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    
    try {
      setSubmitting(true);
      await qaAPI.askQuestion({ 
        targetType: 'property', 
        targetId: propertyId, 
        title: questionText,
        content: questionText 
      });
      toast.success('Question submitted successfully! It will be visible once answered.');
      setQuestionText('');
      setShowModal(false);
      if (onQuestionAdded) onQuestionAdded();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit question');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-[#112240] rounded-[20px] p-6 shadow-[0_8px_24px_rgba(149,157,165,0.2)] dark:shadow-none dark:border dark:border-white/5 flex flex-col gap-4 mt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[22px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">Questions & Answers</h3>
          {questions && questions.length > 0 && (
            <button className="text-sm font-bold text-[#0E9B00] hover:text-[#0c8a00] transition-colors" onClick={() => setShowModal(true)}>
              Ask a Question
            </button>
          )}
        </div>
        
        {questions && questions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/5">
                  <th className="py-3 px-4 font-bold text-slate-700 dark:text-[#B8CDF4]">Question</th>
                  <th className="py-3 px-4 font-bold text-slate-700 dark:text-[#B8CDF4]">Answer</th>
                  <th className="py-3 px-4 font-bold text-slate-700 dark:text-[#B8CDF4] w-32">Date</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((q, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-white/5 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-4 px-4 text-sm font-medium text-slate-900 dark:text-[#F5F7F6] align-top">
                      <div className="flex gap-2">
                        <span className="text-[#0E9B00] font-bold shrink-0">Q:</span>
                        <span>{q.question || q.title}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600 dark:text-[#B8CDF4] align-top">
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
          <div className="py-12 flex flex-col items-center justify-center text-center bg-slate-50 dark:bg-[#112240]/50 rounded-xl border border-slate-100 dark:border-white/5/50 border-dashed">
            <div className="w-16 h-16 bg-[#ECFCE6] dark:bg-[#0E9B00]/10 rounded-full flex items-center justify-center mb-4">
              <FiMessageCircle size={28} className="text-[#0E9B00]" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-[#F5F7F6] mb-2">No Questions Yet</h4>
            <p className="text-sm text-slate-500 max-w-sm mb-6">
              Have a question about this property? Be the first to ask the owner for more details.
            </p>
            <button 
              className="px-6 py-2.5 bg-[#0E9B00] text-white font-bold rounded-xl shadow-[0_4px_14px_rgba(14,155,0,0.25)] hover:bg-[#0c8a00] transition-colors"
              onClick={() => setShowModal(true)}
            >
              Ask a Question
            </button>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#112240] rounded-[24px] w-full max-w-md p-8 relative shadow-2xl animate-fade-in-up">
            <button onClick={() => setShowModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-[#1D293D] dark:hover:text-white transition-colors">
              <FiX size={24} />
            </button>
            
            <h3 className="text-2xl font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">Ask a Question</h3>
            <p className="text-slate-500 mb-6 text-sm">Have a question about this property? Ask below and the owner will respond.</p>
            
            <form onSubmit={handleSubmit}>
              <div className="mb-6">
                <label className="block text-sm font-bold text-slate-700 dark:text-[#B8CDF4] mb-2">Your Question</label>
                <textarea 
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="e.g. Is parking included in the rent?"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#112240] text-slate-900 dark:text-[#F5F7F6] focus:outline-none focus:ring-2 focus:ring-[#0E9B00]"
                  rows="4"
                  required
                />
              </div>
              
              <button 
                type="submit" 
                disabled={submitting || !questionText.trim()}
                className="w-full py-3.5 bg-[#0E9B00] text-white font-bold rounded-xl shadow-[0_4px_14px_rgba(14,155,0,0.25)] hover:bg-[#0c8a00] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {submitting ? 'Submitting...' : 'Submit Question'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
