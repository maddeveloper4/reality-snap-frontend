import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { chatAPI } from '@/services/api';
import { useSocket } from '@/hooks/useSocket';

import { FiSend, FiMessageSquare, FiUser, FiInfo, FiPaperclip, FiX, FiFile } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ChatInboxPage() {
  const { user, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [attachment, setAttachment] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const getFileUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '') : 'http://localhost:5001';
    return `${baseUrl}${url}`;
  };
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
    if ((!newMessage.trim() && !attachment) || !activeConversation) return;

    setSending(true);
    setUploadProgress(0);
    try {
      if (attachment) {
        const formData = new FormData();
        formData.append('file', attachment);
        if (newMessage.trim()) formData.append('caption', newMessage.trim());
        await chatAPI.sendAttachment(activeConversation._id, formData, {
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        });
      } else {
        await chatAPI.sendMessage(activeConversation._id, { content: newMessage });
      }
      setNewMessage('');
      setAttachment(null);
      fetchMessages(activeConversation._id, false);
      fetchConversations(false);
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
      setUploadProgress(0);
    }
  };

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      const container = messagesEndRef.current.parentElement;
      if (container) {
        container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
      }
    }
  };

  const getOtherParticipant = (conversation) => {
    if (!conversation.participants || !user) return null;
    return conversation.participants.find(p => p._id !== user._id) || conversation.participants[0];
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto h-[calc(100vh-2rem)]">
        
        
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
                        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 text-slate-500 dark:text-slate-400 font-bold overflow-hidden">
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
                <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                  <FiMessageSquare className="mx-auto mb-3 opacity-50" size={24} />
                  <p className="text-sm">No messages yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-800/50/50 dark:bg-slate-900/20 relative">
            {activeConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 font-bold overflow-hidden">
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
                  <button className="p-2 text-slate-400 hover:text-slate-600 dark:text-slate-400 transition-colors">
                    <FiInfo size={20} />
                  </button>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((msg, idx) => {
                    const senderId = typeof msg.sender === 'object' ? msg.sender?._id : msg.sender;
                    const prevSenderId = idx > 0 ? (typeof messages[idx - 1].sender === 'object' ? messages[idx - 1].sender?._id : messages[idx - 1].sender) : null;
                    const isMe = senderId === user?._id;
                    const showAvatar = idx === 0 || prevSenderId !== senderId;
                    
                    return (
                      <div key={msg._id || idx} className={`flex gap-3 max-w-[80%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
                        {showAvatar ? (
                          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 text-slate-500 dark:text-slate-400 text-xs overflow-hidden mt-auto">
                            {msg.sender?.avatar ? <img src={msg.sender.avatar} className="w-full h-full object-cover" /> : <FiUser />}
                          </div>
                        ) : (
                          <div className="w-8 flex-shrink-0"></div>
                        )}
                        <div className={`flex flex-col gap-1 ${isMe ? 'items-end' : 'items-start'}`}>
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="flex flex-col gap-1 mb-1 max-w-[240px] sm:max-w-sm">
                              {msg.attachments.map((att, i) => (
                                att.fileType?.includes('image') || att.fileName?.match(/\.(jpg|jpeg|png|webp|gif)$/i) || att.url?.match(/\.(jpg|jpeg|png|webp|gif)$/i) ? (
                                  <a key={i} href={getFileUrl(att.url)} target="_blank" rel="noreferrer" className="block rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm relative group">
                                    <img src={getFileUrl(att.url)} alt="Attachment" className="max-w-full h-auto max-h-48 object-contain bg-white dark:bg-slate-900" />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <FiInfo className="text-white" size={24} />
                                    </div>
                                  </a>
                                ) : (
                                  <a key={i} href={getFileUrl(att.url)} target="_blank" rel="noreferrer" className="flex items-center gap-2 p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm text-brand-600 font-medium">
                                    <FiFile className="text-slate-500 dark:text-slate-400 shrink-0" size={18} />
                                    <span className="truncate max-w-[200px]">{att.fileName || 'Download File'}</span>
                                  </a>
                                )
                              ))}
                            </div>
                          )}
                          {msg.content && (
                            <div className={`px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
                              isMe 
                                ? 'bg-brand-600 text-white rounded-br-sm shadow-sm' 
                                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-sm shadow-sm'
                            }`}>
                              {msg.content}
                            </div>
                          )}
                          <span className="text-[10px] text-slate-400 px-1">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Attachment Preview Area */}
                {attachment && (
                  <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 text-sm font-medium text-slate-700 dark:text-slate-200 shadow-sm relative overflow-hidden">
                      {sending && uploadProgress > 0 && (
                        <div className="absolute left-0 top-0 bottom-0 bg-brand-100 dark:bg-brand-900/30 transition-all duration-300 -z-10" style={{ width: `${uploadProgress}%` }}></div>
                      )}
                      <FiFile className="text-brand-600" />
                      <span className="truncate max-w-[200px]">{attachment.name}</span>
                      {sending ? (
                        <span className="text-xs text-brand-600 ml-2">{uploadProgress}%</span>
                      ) : (
                        <button type="button" onClick={() => setAttachment(null)} className="ml-2 p-0.5 text-slate-400 hover:text-red-500 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-600">
                          <FiX size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Input Area */}
                <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 relative">
                  {sending && uploadProgress > 0 && (
                    <div className="absolute top-0 left-0 h-1 bg-brand-500 transition-all duration-300 z-10" style={{ width: `${uploadProgress}%` }}></div>
                  )}
                  <form onSubmit={handleSendMessage} className="flex gap-2 items-center">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files?.[0]) setAttachment(e.target.files[0]);
                        e.target.value = ''; // Reset to allow selecting the same file again
                      }}
                      accept="image/*,.pdf"
                    />
                    <button 
                      type="button" 
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-500/10 rounded-full transition-colors shrink-0"
                      title="Attach file"
                    >
                      <FiPaperclip size={20} />
                    </button>
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder={attachment ? "Add a caption..." : "Type a message..."}
                      className="flex-1 px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors text-sm"
                    />
                    <button
                      type="submit"
                      disabled={sending || (!newMessage.trim() && !attachment)}
                      className="w-11 h-11 rounded-full bg-brand-600 flex items-center justify-center text-white hover:bg-brand-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shadow-brand-600/20 flex-shrink-0"
                    >
                      {sending ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <FiSend size={18} className="ml-1" />
                      )}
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
