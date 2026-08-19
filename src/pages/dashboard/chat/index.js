import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { chatAPI } from '@/services/api';
import { useSocket } from '@/hooks/useSocket';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import { FiSend, FiMessageSquare, FiUser, FiInfo } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ChatInboxPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const socket = useSocket();

  useEffect(() => {
    fetchConversations();
  }, []);

  // Socket setup for active conversation
  useEffect(() => {
    if (!socket || !activeConversation) return;

    socket.emit('chat:join', { conversationId: activeConversation._id });

    const handleNewMessage = (payload) => {
      // payload could be { message, conversation }
      if (payload.conversationId === activeConversation._id || payload.message?.conversation === activeConversation._id) {
        fetchMessages(activeConversation._id, false);
      }
      fetchConversations(false);
    };

    socket.on('chat:new_message', handleNewMessage);

    return () => {
      socket.off('chat:new_message', handleNewMessage);
      socket.emit('chat:leave', { conversationId: activeConversation._id });
    };
  }, [socket, activeConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const { data } = await chatAPI.getUserConversations();
      setConversations(data.data || []);
    } catch (err) {
      console.error('Failed to load conversations', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const fetchMessages = async (conversationId, showLoading = true) => {
    try {
      const { data } = await chatAPI.getMessages(conversationId);
      // Backend should ideally return messages ascending, if not we might need to reverse
      setMessages(data.data || []);
      
      // Mark as read
      await chatAPI.markAsRead(conversationId);
      
      // Update local unread count
      setConversations(prev => prev.map(c => 
        c._id === conversationId ? { ...c, unreadCount: 0 } : c
      ));
    } catch (err) {
      console.error('Failed to load messages', err);
    }
  };

  const handleSelectConversation = (conversation) => {
    setActiveConversation(conversation);
    setMessages([]);
    fetchMessages(conversation._id);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation) return;

    setSending(true);
    try {
      await chatAPI.sendMessage(activeConversation._id, { content: newMessage });
      setNewMessage('');
      fetchMessages(activeConversation._id, false);
      fetchConversations(false);
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getOtherParticipant = (conversation) => {
    if (!conversation.participants || !user) return null;
    return conversation.participants.find(p => p._id !== user._id) || conversation.participants[0];
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto h-[calc(100vh-2rem)]">
        <DashboardSidebar />
        
        <main className="flex-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex h-full shadow-sm">
          {/* Sidebar - Conversation List */}
          <div className="w-full md:w-80 border-r border-slate-200 dark:border-slate-700 flex flex-col h-full bg-white dark:bg-slate-800">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FiMessageSquare /> Messages
              </h2>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3].map(i => <div key={i} className="h-16 bg-slate-100 dark:bg-slate-700 rounded-xl animate-pulse" />)}
                </div>
              ) : conversations.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {conversations.map((conv) => {
                    const otherUser = getOtherParticipant(conv);
                    const isUnread = conv.unreadCount > 0;
                    
                    return (
                      <button 
                        key={conv._id}
                        onClick={() => handleSelectConversation(conv)}
                        className={`w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex items-start gap-3 ${
                          activeConversation?._id === conv._id ? 'bg-brand-50 dark:bg-brand-900/10 border-l-2 border-brand-500' : 'border-l-2 border-transparent'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 text-slate-500 font-bold overflow-hidden">
                          {otherUser?.avatar ? <img src={otherUser.avatar} className="w-full h-full object-cover" /> : <FiUser />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-1">
                            <h3 className={`text-sm truncate ${isUnread ? 'font-bold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                              {otherUser?.name || 'Unknown User'}
                            </h3>
                            {conv.lastMessageAt && (
                              <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                                {new Date(conv.lastMessageAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          <p className={`text-xs truncate ${isUnread ? 'font-semibold text-slate-800 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400'}`}>
                            {conv.lastMessage?.content || 'Started a conversation'}
                          </p>
                        </div>
                        {isUnread && (
                          <div className="w-2.5 h-2.5 rounded-full bg-brand-500 mt-1"></div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500">
                  <FiMessageSquare className="mx-auto mb-3 opacity-50" size={24} />
                  <p className="text-sm">No messages yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/20 relative">
            {activeConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 font-bold overflow-hidden">
                      {getOtherParticipant(activeConversation)?.avatar ? (
                        <img src={getOtherParticipant(activeConversation).avatar} className="w-full h-full object-cover" />
                      ) : (
                        <FiUser />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        {getOtherParticipant(activeConversation)?.name || 'Unknown User'}
                      </h3>
                      {activeConversation.relatedProperty && (
                        <p className="text-xs text-brand-600 truncate max-w-md">
                          Re: {activeConversation.relatedProperty.title || 'Property Inquiry'}
                        </p>
                      )}
                    </div>
                  </div>
                  <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                    <FiInfo size={20} />
                  </button>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((msg, idx) => {
                    const isMe = msg.sender?._id === user?._id;
                    const showAvatar = idx === 0 || messages[idx - 1].sender?._id !== msg.sender?._id;
                    
                    return (
                      <div key={msg._id || idx} className={`flex gap-3 max-w-[80%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
                        {showAvatar ? (
                          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 text-slate-500 text-xs overflow-hidden mt-auto">
                            {msg.sender?.avatar ? <img src={msg.sender.avatar} className="w-full h-full object-cover" /> : <FiUser />}
                          </div>
                        ) : (
                          <div className="w-8 flex-shrink-0"></div>
                        )}
                        <div className={`flex flex-col gap-1 ${isMe ? 'items-end' : 'items-start'}`}>
                          <div className={`px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
                            isMe 
                              ? 'bg-brand-600 text-white rounded-br-sm shadow-sm' 
                              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-sm shadow-sm'
                          }`}>
                            {msg.content}
                          </div>
                          <span className="text-[10px] text-slate-400 px-1">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors text-sm"
                    />
                    <button
                      type="submit"
                      disabled={sending || !newMessage.trim()}
                      className="w-11 h-11 rounded-full bg-brand-600 flex items-center justify-center text-white hover:bg-brand-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shadow-brand-600/20 flex-shrink-0"
                    >
                      <FiSend size={18} className="ml-1" />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center h-full">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                  <FiMessageSquare size={28} />
                </div>
                <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">Your Messages</h3>
                <p className="text-sm max-w-sm">Select a conversation from the left to start chatting, or contact an agent from a property listing.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
