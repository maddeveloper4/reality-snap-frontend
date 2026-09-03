import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { qaAPI, builderAPI, vendorAPI, agentAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiMessageCircle, FiCheck, FiX, FiAlertCircle, FiSend } from 'react-icons/fi';
import Head from 'next/head';

export default function DashboardQA() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [replyForm, setReplyForm] = useState({ isOpen: false, question: null, content: '' });

  const isBusiness = user?.role === 'vendor' || user?.role === 'builder' || user?.role === 'agent';
  const pageTitle = isBusiness ? 'Customer Q&A' : 'My Questions';

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/auth/login');
    } else {
      fetchQuestions();
    }
  }, [authLoading, user, router]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      if (isBusiness) {
        const { data } = await qaAPI.getMyAssigned();
        setQuestions(data.data || []);
      } else {
        const { data } = await qaAPI.getMyQuestions();
        setQuestions(data.data || []);
      }
    } catch (err) {
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyForm.content.trim()) return toast.error('Reply cannot be empty');

    try {
      await qaAPI.postAnswer(replyForm.question._id, { content: replyForm.content });
      toast.success('Reply submitted successfully');
      setReplyForm({ isOpen: false, question: null, content: '' });
      fetchQuestions(); // Refresh list to show new reply
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit reply');
    }
  };

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      <Head>
        <title>{pageTitle} · Reality Snap Dashboard</title>
      </Head>
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
                
        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-slate-800">
          <div className="max-w-5xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">{pageTitle}</h1>
              <p className="text-slate-600 dark:text-slate-400">
                {isBusiness ? 'Answer questions from potential buyers to build trust.' : 'View questions you have asked and the answers you received.'}
              </p>
            </div>

            <div className="space-y-4">
              {questions.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-10 text-center shadow-sm">
                  <FiMessageCircle size={40} className="mx-auto text-slate-300 mb-4" />
                  <p className="text-slate-500 dark:text-slate-400 font-medium">No questions found.</p>
                </div>
              ) : (
                questions.map(question => (
                  <div key={question._id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-bold text-slate-900 dark:text-white">{question.author?.name || 'User'}</span>
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-md">
                            {new Date(question.createdAt).toLocaleDateString()}
                          </span>
                          {question.status === 'answered' ? (
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Answered</span>
                          ) : (
                            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md">Pending</span>
                          )}
                        </div>
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">{question.title || 'Question'}</h3>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mt-1">{question.content}</p>
                      </div>
                    </div>
                    
                    {/* Display existing answers */}
                    {question.answers && question.answers.length > 0 && (
                      <div className="mt-2 space-y-3 pl-4 border-l-2 border-brand-200 dark:border-brand-900/30">
                        {question.answers.map(ans => (
                          <div key={ans._id} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-sm text-brand-700 dark:text-brand-400">{ans.author?.name || 'You'} (Agent/Builder)</span>
                              <span className="text-xs text-slate-500">{new Date(ans.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-300">{ans.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action buttons */}
                    {isBusiness && (!question.answers || question.answers.length === 0) && (
                      <div className="mt-2">
                        {replyForm.isOpen && replyForm.question?._id === question._id ? (
                          <form onSubmit={handleReplySubmit} className="mt-3">
                            <textarea
                              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                              rows="3"
                              placeholder="Type your answer here..."
                              value={replyForm.content}
                              onChange={(e) => setReplyForm({ ...replyForm, content: e.target.value })}
                              required
                            />
                            <div className="flex justify-end gap-2 mt-2">
                              <button
                                type="button"
                                onClick={() => setReplyForm({ isOpen: false, question: null, content: '' })}
                                className="px-4 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="px-4 py-2 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-colors flex items-center gap-2"
                              >
                                <FiSend size={14} /> Submit Reply
                              </button>
                            </div>
                          </form>
                        ) : (
                          <button 
                            onClick={() => setReplyForm({ isOpen: true, question, content: '' })}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-bold transition-colors"
                          >
                            Reply to Question
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
