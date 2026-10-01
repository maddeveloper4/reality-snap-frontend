import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, Loader2, Maximize2, Minimize2 } from 'lucide-react';
import { aiAPI } from '@/services/api';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { createPortal } from 'react-dom';

export const AiChatAssistant = ({ propertyId }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi there! I am Realto AI. Ask me anything about this property, the locality, or market trends.' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    scrollToBottom();
  }, [messages]);

  const handleSend = async (messageText) => {
    const textToSend = messageText || input;
    if (!textToSend.trim()) return;

    const userMsg = { role: 'user', content: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await aiAPI.chat({
        message: textToSend,
        history: messages.map(m => ({ role: m.role, content: m.content })),
        propertyId
      });
      
      const reply = res.data?.data?.reply || res.data?.reply || 'I am sorry, I could not process that.';
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Failed to get a response from AI');
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Oops! Something went wrong. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    'Ask about property',
    'Expected rent',
    'How is locality?',
    'Risks',
    'Calculate EMI'
  ];

  const contentClasses = isFullScreen
    ? "bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full h-full shadow-[0_8px_30px_rgba(0,0,0,0.04)] relative z-10"
    : "bg-white dark:bg-[#14223A] border border-slate-100 dark:border-white/5 rounded-2xl p-5 md:p-6 flex flex-col w-full h-[500px] shadow-[0_8px_30px_rgba(0,0,0,0.04)]";

  const content = (
    <div className={contentClasses}>
      <div className="flex justify-between items-start mb-1">
        <div>
          <h3 className="text-[20px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">AI Chat Assistant</h3>
          <p className="text-[13px] text-slate-500 dark:text-[#B4BFBA] mt-1 mb-4 font-medium">Ask questions about this property, locality or market.</p>
        </div>
        <button 
          onClick={() => setIsFullScreen(!isFullScreen)} 
          className="text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 p-1"
        >
          {isFullScreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>
      
      <div className="flex items-center gap-2 mb-4">
        <span className="bg-[#092B20] text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1">
          REALTO AI
        </span>
      </div>
      
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto mb-4 pr-2 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`text-sm rounded-xl p-4 max-w-[85%] ${
              msg.role === 'user' 
                ? 'bg-[#0E9B00] text-white rounded-br-none shadow-sm' 
                : 'bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-white/5 text-[#1D293D] dark:text-gray-200 rounded-bl-none shadow-sm [&>p]:mb-3 [&>p:last-child]:mb-0 [&>ul]:list-disc [&>ul]:ml-5 [&>ul]:mb-3 [&>ol]:list-decimal [&>ol]:ml-5 [&>ol]:mb-3 [&>h1]:text-lg [&>h1]:font-bold [&>h2]:font-bold [&>h2]:mt-2 [&>h3]:font-bold [&>table]:w-full [&>table]:mb-3 [&_th]:border-b [&_td]:py-1 [&_td]:border-b [&_td]:border-gray-200 dark:[&_td]:border-gray-700'
            }`}>
              {msg.role === 'user' ? (
                msg.content
              ) : (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 rounded-bl-none border border-slate-100 dark:border-slate-700 flex gap-1">
              <span className="w-2 h-2 rounded-full bg-[#0E9B00] animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-[#0E9B00] animate-bounce delay-100"></span>
              <span className="w-2 h-2 rounded-full bg-[#0E9B00] animate-bounce delay-200"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="mb-4">
        <p className="text-[12px] font-bold text-slate-500 dark:text-[#F5F7F6] mb-2 uppercase tracking-wide">Quick actions</p>
        <div className="flex flex-wrap gap-2">
          {quickActions.map(action => (
            <button 
              key={action}
              onClick={() => handleSend(action)}
              className="bg-slate-50 border border-slate-100 dark:border-white/5 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[#1D293D] dark:text-gray-300 text-[12px] font-bold px-3 py-1.5 rounded-full transition-colors shadow-sm"
            >
              {action}
            </button>
          ))}
        </div>
      </div>
      
      <div className="relative mt-auto pt-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="Ask a question..." 
          className="w-full border border-slate-200 shadow-sm dark:border-white/10 dark:bg-[#1A2C4A] dark:text-white rounded-xl pl-4 pr-10 py-3 text-[14px] font-medium outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00] disabled:opacity-50 transition-all"
        />
        <button 
          onClick={() => handleSend()}
          disabled={!input.trim() || isLoading}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0E9B00] hover:text-green-700 disabled:text-gray-400 disabled:dark:text-gray-600 p-2"
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />}
        </button>
      </div>
    </div>
  );

  if (isFullScreen && isMounted) {
    return (
      <>
        <div className="w-full h-[500px]" />
        {createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 p-4 sm:p-8 backdrop-blur-sm">
            <div className="w-full max-w-3xl h-[85vh] relative z-0 flex flex-col">
              {content}
            </div>
          </div>,
          document.body
        )}
      </>
    );
  }

  return content;
};

export default AiChatAssistant;

