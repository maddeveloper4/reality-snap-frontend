import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, Loader2, Bot, User } from 'lucide-react';
import { aiAPI } from '@/services/api';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';

export const AiChatAssistant = ({ propertyId }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi there! I am Realto AI. Ask me anything about this property, the locality, or market trends.' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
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
    'Is it a good investment?',
    'Expected rental yield',
    'How is the locality?',
    'Any legal risks?',
    'Calculate EMI'
  ];

  return (
    <div className="bg-white dark:bg-[#14223A] border border-gray-200 dark:border-white/5 rounded-xl p-6 flex flex-col w-full h-[500px]">
      <h3 className="text-lg font-bold text-gray-900 dark:text-[#F5F7F6]">AI Chat Assistant</h3>
      <p className="text-sm text-gray-500 dark:text-[#B4BFBA] mb-3">Ask questions about this property, locality or market.</p>
      
      <div className="flex items-center gap-2 mb-4">
        <span className="bg-[#0A2622] text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1">
          <Bot size={12} /> Realto AI
        </span>
      </div>
      
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto mb-4 pr-2 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`text-sm rounded-lg p-3 max-w-[85%] ${
              msg.role === 'user' 
                ? 'bg-brand-600 text-white rounded-br-none' 
                : 'bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-gray-200 rounded-bl-none border border-gray-100 dark:border-slate-700'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-50 dark:bg-slate-800 rounded-lg p-3 rounded-bl-none border border-gray-100 dark:border-slate-700 flex gap-1">
              <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce delay-100"></span>
              <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce delay-200"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {messages.length === 1 && (
        <div className="mb-4">
          <p className="text-xs font-bold text-gray-900 dark:text-[#F5F7F6] mb-2">Quick actions</p>
          <div className="flex flex-wrap gap-2">
            {quickActions.map(action => (
              <button 
                key={action}
                onClick={() => handleSend(action)}
                className="bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 dark:border-slate-700 transition-colors"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      )}
      
      <div className="relative mt-auto">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="Ask a question..." 
          className="w-full border border-gray-200 dark:border-white/10 dark:bg-[#1A2C4A] dark:text-white rounded-lg pl-3 pr-10 py-2.5 text-sm outline-none focus:border-brand-500 disabled:opacity-50"
        />
        <button 
          onClick={() => handleSend()}
          disabled={!input.trim() || isLoading}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-600 hover:text-brand-700 disabled:text-gray-400 disabled:dark:text-gray-600"
        >
          {isLoading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
        </button>
      </div>
    </div>
  );
};

export default AiChatAssistant;

