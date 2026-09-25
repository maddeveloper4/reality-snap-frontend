import React from 'react';
import { ArrowRight } from 'lucide-react';

export const AiChatAssistant = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Chat Assistant</h3>
    <p className="text-sm text-gray-500 mb-3">Ask questions about this property, locality or market.</p>
    
    <div className="flex items-center gap-2 mb-4">
      <span className="bg-[#0A2622] text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">Realto AI</span>
    </div>
    
    <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-800 mb-5">
      Is this property a good investment for rental income?
    </div>
    
    <div className="mb-6">
      <p className="text-xs font-bold text-gray-900 mb-2">Quick actions</p>
      <div className="flex flex-wrap gap-2">
        <button className="bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 transition-colors">Ask about property</button>
        <button className="bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 transition-colors">Expected rent</button>
        <button className="bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 transition-colors">How is locality?</button>
        <button className="bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 transition-colors">Risks</button>
        <button className="bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 transition-colors">Calculate EMI</button>
      </div>
    </div>
    
    <div className="relative mt-auto">
      <input 
        type="text" 
        placeholder="Ask a question..." 
        className="w-full border border-gray-200 rounded-lg pl-3 pr-10 py-2.5 text-sm outline-none focus:border-green-500"
      />
      <button className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 hover:text-green-700">
        <ArrowRight size={16} />
      </button>
    </div>
  </div>
);

export default AiChatAssistant;
