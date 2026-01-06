
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { Send, X, Check, CheckCheck, Calendar } from 'lucide-react';
import { Message } from '../types';

export const ChatComponent: React.FC<{ rideId: string; onClose: () => void }> = ({ rideId, onClose }) => {
  const { messages, sendMessage, markMessagesAsRead, currentUser } = useTaxi();
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const rideMessages = useMemo(() => messages.filter(m => m.rideId === rideId), [messages, rideId]);

  // Group messages by date
  const groupedMessages = useMemo(() => {
    const groups: { [key: string]: Message[] } = {};
    rideMessages.forEach(msg => {
      const date = new Date(msg.timestamp).toLocaleDateString();
      if (!groups[date]) groups[date] = [];
      groups[date].push(msg);
    });
    return groups;
  }, [rideMessages]);

  useEffect(() => {
    markMessagesAsRead(rideId);
  }, [rideId, rideMessages.length, markMessagesAsRead]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [rideMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(rideId, inputText);
    setInputText('');
  };

  const formatDateLabel = (dateStr: string) => {
    const today = new Date().toLocaleDateString();
    const yesterday = new Date(Date.now() - 86400000).toLocaleDateString();
    if (dateStr === today) return 'Hoje';
    if (dateStr === yesterday) return 'Ontem';
    return dateStr;
  };

  return (
    <div className="fixed inset-0 bg-white z-[60] flex flex-col md:relative md:inset-auto md:h-[500px] animate-in slide-in-from-bottom-5 duration-300 md:rounded-[2rem] md:overflow-hidden md:shadow-2xl">
      {/* Header */}
      <div className="bg-black text-white p-5 flex justify-between items-center border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center transform -rotate-3 transition-transform hover:rotate-0">
              <span className="text-black font-black text-lg">
                {currentUser?.role === 'driver' ? 'P' : 'M'}
              </span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-black rounded-full shadow-lg"></div>
          </div>
          <div>
            <h3 className="font-bold text-base leading-tight">
              {currentUser?.role === 'driver' ? 'Passageiro' : 'Motorista'}
            </h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black">Em tempo real</p>
            </div>
          </div>
        </div>
        <button 
          onClick={onClose} 
          className="p-2.5 bg-gray-900 hover:bg-gray-800 rounded-xl transition-all active:scale-90"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>
      </div>
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar bg-[#F8F9FA]">
        {Object.keys(groupedMessages).length === 0 ? (
          <div className="text-center py-20 flex flex-col items-center gap-4">
            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 animate-bounce">
               <Send className="w-8 h-8 text-yellow-400" />
            </div>
            <div className="space-y-1">
              <p className="text-gray-900 font-black text-lg tracking-tight">Diga oi!</p>
              <p className="text-gray-400 text-xs px-12 leading-relaxed">Combine o ponto exato de encontro para facilitar sua corrida.</p>
            </div>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date} className="space-y-4">
              <div className="flex justify-center">
                <div className="bg-gray-200/50 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 text-gray-500" />
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                    {formatDateLabel(date)}
                  </span>
                </div>
              </div>
              
              {msgs.map(msg => {
                const isMe = msg.senderId === currentUser?.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`group relative max-w-[80%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <div className={`p-4 rounded-[1.5rem] shadow-sm transition-all hover:shadow-md ${
                        isMe 
                          ? 'bg-yellow-400 text-black rounded-tr-none' 
                          : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                      }`}>
                        <p className="text-sm font-medium leading-relaxed break-words">{msg.text}</p>
                      </div>
                      
                      <div className={`flex items-center gap-1.5 mt-1.5 px-1 ${isMe ? 'flex-row' : 'flex-row-reverse'}`}>
                        {isMe && (
                          <div className={`transition-colors duration-500 ${msg.status === 'read' ? 'text-blue-500' : 'text-gray-300'}`}>
                            {msg.status === 'read' ? (
                              <CheckCheck className="w-4 h-4" />
                            ) : (
                              <Check className="w-4 h-4" />
                            )}
                          </div>
                        )}
                        <span className="text-[10px] font-bold text-gray-400">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex items-center gap-3">
        <div className="flex-1 bg-gray-100 rounded-2xl flex items-center px-4 py-1.5 focus-within:bg-gray-50 focus-within:ring-2 focus-within:ring-yellow-400/50 transition-all">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Digite aqui..."
            className="flex-1 bg-transparent border-none py-3 text-sm focus:outline-none font-semibold text-gray-800"
          />
        </div>
        <button 
          type="submit"
          disabled={!inputText.trim()}
          className={`p-4 rounded-2xl transition-all shadow-xl active:scale-90 ${
            inputText.trim() 
              ? 'bg-black text-yellow-400 shadow-black/20 translate-y-0' 
              : 'bg-gray-100 text-gray-400 shadow-none translate-y-1'
          }`}
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};
