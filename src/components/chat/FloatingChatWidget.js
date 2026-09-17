import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/hooks/useSocket';
import { chatAPI } from '@/services/api';
import { FiMessageSquare, FiX, FiSend, FiArrowLeft, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function FloatingChatWidget() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef(null);
  const socket = useSocket();

  // Fetch initial messages or conversations
  useEffect(() => {
    if (isOpen && user) {
      if (activeConversation) {
        fetchMessages(activeConversation._id);
      } else {
        fetchConversations();
      }
    }
  }, [isOpen, activeConversation, user]);

  // Handle Socket Events for Real-time Chat
  useEffect(() => {
    if (!socket || !isOpen || !user || !activeConversation) return;

    const conversationId = activeConversation._id;

    // Join chat room
    socket.emit('chat:join', { conversationId });

    const handleNewMessage = async (newMsg) => {
      setMessages(prev => {
        // Prevent duplicates from optimistic UI updates
        const isDuplicate = prev.some(m => 
          m._id === newMsg._id || 
          (m.content === newMsg.content && m.sender === newMsg.sender && Date.now() - new Date(m.createdAt).getTime() < 5000)
        );
        
        if (isDuplicate) {
          // Replace the optimistic temp message with the real one from the server
          return prev.map(m => (m.content === newMsg.content && m.sender === newMsg.sender) ? newMsg : m);
        }
        return [...prev, newMsg];
      });

      // Auto mark as read if it's from the other party
      const senderId = typeof newMsg.sender === 'object' ? newMsg.sender._id : newMsg.sender;
      if (senderId !== user._id) {
        try {
          await chatAPI.markAsRead(conversationId);
        } catch (e) {
          console.error('Failed to mark as read', e);
        }
      }
    };

    socket.on('chat:new_message', handleNewMessage);

    // Cleanup: leave room and remove listener
    return () => {
      socket.off('chat:new_message', handleNewMessage);
      socket.emit('chat:leave', { conversationId });
    };
  }, [socket, isOpen, user, activeConversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const { data } = await chatAPI.getUserConversations();
      setConversations(data.data || []);
    } catch (err) {
      console.error('Failed to load conversations', err);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const { data } = await chatAPI.getMessages(conversationId);
      setMessages(data.data || []);
      // Mark as read if there are unread messages
      if (data.data?.some(m => !m.read && m.sender !== user._id)) {
        await chatAPI.markAsRead(conversationId);
      }
    } catch (err) {
      console.error('Failed to load messages', err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation) return;

    const tempMessage = {
      _id: Date.now().toString(),
      sender: user._id,
      content: newMessage,
      createdAt: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');

    try {
      await chatAPI.sendMessage(activeConversation._id, { content: tempMessage.content });
      fetchMessages(activeConversation._id);
    } catch (err) {
      toast.error('Failed to send message');
      setMessages(prev => prev.filter(m => m._id !== tempMessage._id));
    }
  };

  const startNewAdminChat = async () => {
    setLoading(true);
    try {
      const { data } = await chatAPI.startConversation({ 
        type: 'support',
        subject: 'General Support Inquiry' 
      });
      setActiveConversation(data.data);
      fetchMessages(data.data._id);
    } catch (err) {
      toast.error('Failed to start chat');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null; // Don't show chat to unauthenticated users

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-[9999] flex flex-col items-end pointer-events-none">
      
      {/* Chat Drawer */}
      <div 
        className={`bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-[calc(100vw-2rem)] sm:w-96 mb-4 overflow-hidden flex flex-col transition-all duration-300 pointer-events-auto origin-bottom-right
          ${isOpen ? 'scale-100 opacity-100 h-[500px]' : 'scale-0 opacity-0 h-0'}
        `}
      >
        {/* Header */}
        <div className="bg-brand-600 text-white p-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold">{activeConversation ? 'Chat Support' : 'Messages'}</h3>
            <p className="text-xs text-brand-100">
              {activeConversation ? 'We typically reply in a few minutes' : 'Select a conversation'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeConversation && (
              <button
                onClick={() => setActiveConversation(null)}
                className="flex items-center gap-1 px-2 py-1 hover:bg-white/20 dark:hover:bg-slate-900/20 rounded-lg text-sm font-medium transition-colors"
                aria-label="Back to conversations"
              >
                <FiArrowLeft size={16} />
                <span>Back</span>
              </button>
            )}
            <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/20 dark:hover:bg-slate-900/20 rounded transition-colors">
              <FiX size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900/50 p-4">
          {!activeConversation ? (
            <div className="flex flex-col h-full">
              {conversations.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 text-center">
                  <FiMessageSquare size={32} className="mb-2 opacity-50" />
                  <p className="text-sm">No recent messages</p>
                </div>
              ) : (
                <div className="space-y-2 flex-1">
                  {conversations.map(conv => (
                    <button 
                      key={conv._id}
                      onClick={() => setActiveConversation(conv)}
                      className="w-full text-left p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center flex-shrink-0">
                        <FiUser />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        {(() => {
                          const otherParticipant = conv.participants?.find(p => p._id !== user._id) || conv.participants?.[0];
                          const isSupport = otherParticipant?.role === 'admin';
                          const title = isSupport ? 'Support Team' : (conv.property?.title || otherParticipant?.name || 'Conversation');
                          return (
                            <div className="font-bold text-sm truncate dark:text-white">
                              {title}
                            </div>
                          );
                        })()}
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {conv.lastMessage?.content || 'Started a conversation'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <button 
                onClick={startNewAdminChat}
                disabled={loading}
                className="mt-4 w-full py-3 bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300 font-bold rounded-xl text-sm hover:bg-brand-100 transition-colors"
              >
                {loading ? 'Starting...' : 'Contact Support'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col space-y-4">
              {messages.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 py-10">
                  <FiMessageSquare size={32} className="mb-2 opacity-50" />
                  <p className="text-sm">No messages yet. Send a message to start the conversation!</p>
                </div>
              ) : (
                messages.map((msg, i) => {
                  const senderId = typeof msg.sender === 'object' ? msg.sender?._id : msg.sender;
                  const isMe = senderId === user._id;
                  return (
                    <div key={msg._id || i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl p-3 text-sm ${isMe ? 'bg-brand-600 text-white rounded-br-sm' : 'bg-white dark:bg-slate-700 border border-slate-100 dark:border-slate-600 text-slate-900 dark:text-white rounded-bl-sm shadow-sm'}`}>
                        {msg.content}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1">
                        {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                  )
                })
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        {activeConversation && (
          <form onSubmit={handleSendMessage} className="p-3 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 flex gap-2">
            <input 
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-brand-500"
            />
            <button 
              type="submit"
              disabled={!newMessage.trim()}
              className="w-10 h-10 rounded-full bg-brand-600 text-white flex items-center justify-center flex-shrink-0 disabled:opacity-50"
            >
              <FiSend size={16} className="relative right-[1px] top-[1px]" />
            </button>
          </form>
        )}
      </div>

      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-brand-600 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform pointer-events-auto relative z-50"
      >
        {isOpen ? <FiX size={24} /> : <FiMessageSquare size={24} />}
      </button>

    </div>
  );
}
