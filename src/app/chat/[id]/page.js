'use client';

import { use, useState, useEffect, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useOrder } from '@/hooks/useOrder';
import { useChat } from '@/hooks/useChat';
import { useAuth } from '@/context/AuthContext';

export default function ChatPage({ params }) {
  const resolvedParams = use(params);
  const { user, profile } = useAuth();
  const { order, loading: orderLoading } = useOrder(resolvedParams.id);
  const { messages, loading: chatLoading, sendNewMessage } = useChat(resolvedParams.id, order?.workerId);
  
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    const text = inputText;
    setInputText(''); // Optimistic clear
    await sendNewMessage(text);
  };

  if (orderLoading) {
     return (
        <AppShell hideTopBar>
           <div className="flex h-screen items-center justify-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
           </div>
        </AppShell>
     )
  }

  if (!orderLoading && !order) {
    notFound();
  }

  // Determine chat participant details based on current user role
  const isWorker = profile?.role === 'worker';
  const otherPartyName = isWorker ? order.employerName : order.workerName;
  const otherPartyPhoto = isWorker ? null : order.workerPhoto; // Assuming employer has no photo for now

  return (
    <AppShell hideTopBar>
      {/* Header */}
      <header className="sticky top-0 w-full z-40 bg-surface flex justify-between items-center h-20 px-4 md:px-10 border-b border-surface-variant shadow-sm">
        <div className="flex items-center gap-4">
          <Link href={isWorker ? "/dashboard" : "/orders"} className="p-2 hover:bg-secondary-container/50 rounded-full transition-colors text-primary">
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-surface-variant relative bg-surface-container flex items-center justify-center">
              {otherPartyPhoto ? (
                 <img src={otherPartyPhoto} alt={otherPartyName} className="w-full h-full object-cover" />
              ) : (
                 <span className="font-bold text-secondary">{otherPartyName?.charAt(0) || 'U'}</span>
              )}
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
            </div>
            <div>
              <h1 className="text-[16px] font-bold text-on-surface leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                {otherPartyName || 'User'}
              </h1>
              <p className="text-[12px] text-secondary">Active now</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="p-2 text-primary hover:bg-primary/5 rounded-full transition-colors">
            <span className="material-symbols-outlined">call</span>
          </button>
          <button className="p-2 text-secondary hover:bg-surface-container rounded-full transition-colors">
            <span className="material-symbols-outlined">more_vert</span>
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex flex-col h-[calc(100vh-80px)] bg-[#F0F2F5] max-w-4xl mx-auto border-x border-surface-variant relative">
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="text-center my-4">
            <span className="bg-surface-container-high text-on-surface text-[12px] px-3 py-1 rounded-full uppercase tracking-wide font-semibold">Today</span>
          </div>

          {/* System Message */}
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 border border-primary/20 text-primary text-[12px] px-4 py-2 rounded-lg text-center max-w-sm">
              <span className="material-symbols-outlined text-[14px] align-middle mr-1">shield</span>
              For your safety, please keep all communication and payments within the GIGS+ platform.
            </div>
          </div>

          {chatLoading ? (
            <div className="text-center py-4 text-secondary text-sm">Loading messages...</div>
          ) : (
            messages.map((msg, idx) => {
              const isMine = msg.senderId === user?.uid;
              
              return (
                <div key={msg.id || idx} className={`flex gap-2 max-w-[80%] ${isMine ? 'ml-auto justify-end' : ''}`}>
                  {!isMine && (
                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 mt-auto bg-surface-container flex items-center justify-center">
                      {otherPartyPhoto ? (
                         <img src={otherPartyPhoto} alt={otherPartyName} className="w-full h-full object-cover" />
                      ) : (
                         <span className="text-[12px] font-bold text-secondary">{otherPartyName?.charAt(0)}</span>
                      )}
                    </div>
                  )}
                  
                  <div>
                    <div className={`${isMine ? 'bg-primary text-white rounded-br-sm' : 'bg-white text-on-surface border border-surface-variant rounded-bl-sm'} p-3 rounded-2xl shadow-sm text-[15px]`}>
                      {msg.text}
                    </div>
                    <div className={`flex items-center gap-1 mt-1 ${isMine ? 'justify-end mr-1' : 'ml-1'}`}>
                      <p className="text-[10px] text-secondary">
                        {msg.createdAt?.seconds ? new Date(msg.createdAt.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Just now'}
                      </p>
                      {isMine && <span className="material-symbols-outlined text-[14px] text-primary">done_all</span>}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="bg-surface p-3 border-t border-surface-variant">
          <div className="flex items-center gap-2 max-w-full">
            <button type="button" className="p-2 text-secondary hover:bg-surface-container rounded-full transition-colors shrink-0">
              <span className="material-symbols-outlined">add_circle</span>
            </button>
            <button type="button" className="p-2 text-secondary hover:bg-surface-container rounded-full transition-colors shrink-0 hidden sm:block">
              <span className="material-symbols-outlined">photo_camera</span>
            </button>
            <div className="flex-1 bg-white border border-surface-variant rounded-full flex items-center px-4 py-2 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-colors">
              <input 
                type="text" 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Message ${otherPartyName?.split(' ')[0] || 'User'}...`} 
                className="flex-1 bg-transparent border-none outline-none text-[15px]"
              />
            </div>
            <button type="submit" disabled={!inputText.trim()} className="p-3 bg-primary text-white rounded-full flex items-center justify-center shadow-sm hover:bg-primary-container transition-transform active:scale-95 shrink-0 disabled:opacity-50">
              <span className="material-symbols-outlined text-[20px]">send</span>
            </button>
          </div>
        </form>

      </div>
    </AppShell>
  );
}
