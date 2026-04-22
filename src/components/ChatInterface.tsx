import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Settings, Briefcase } from 'lucide-react';
import { cn } from '../lib/utils';
import { ChatMessage } from '../types';
import { format } from 'date-fns';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (msg: string) => void;
  isLoading: boolean;
  context: { name: string; history: string; preferences: string };
  setContext: (ctx: any) => void;
}

export function ChatInterface({ messages, onSendMessage, isLoading, context, setContext }: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 border-r border-slate-200 shadow-xl overflow-hidden relative">
      {/* Header */}
      <div className="bg-[#075e54] text-white p-4 flex items-center justify-between shadow-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-lg leading-tight">Garments AI</h2>
            <p className="text-xs text-green-100 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-400"></span> Online
            </p>
          </div>
        </div>
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute top-[72px] inset-x-0 bg-white shadow-lg border-b border-slate-200 p-4 z-10 transition-all">
          <h3 className="text-sm font-semibold text-slate-800 mb-3 uppercase tracking-wider">Customer Context</h3>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-slate-600 mb-1 text-xs">Name</label>
              <input 
                value={context.name}
                onChange={e => setContext({...context, name: e.target.value})}
                className="w-full border border-slate-300 rounded px-3 py-1.5 focus:ring-2 focus:ring-[#075e54] focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-1 text-xs">Past Orders</label>
              <input 
                value={context.history}
                onChange={e => setContext({...context, history: e.target.value})}
                className="w-full border border-slate-300 rounded px-3 py-1.5 focus:ring-2 focus:ring-[#075e54] focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-1 text-xs">Preferences</label>
              <input 
                value={context.preferences}
                onChange={e => setContext({...context, preferences: e.target.value})}
                className="w-full border border-slate-300 rounded px-3 py-1.5 focus:ring-2 focus:ring-[#075e54] focus:border-transparent outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#efeae2]" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}>
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex flex-col max-w-[80%]",
              message.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
            )}
          >
            <div
              className={cn(
                "rounded-2xl px-4 py-2 shadow-sm relative group",
                message.role === 'user' 
                  ? "bg-[#dcf8c6] text-slate-800 rounded-tr-sm" 
                  : "bg-white text-slate-800 rounded-tl-sm"
              )}
            >
              <p className="text-[15px] whitespace-pre-wrap leading-relaxed">{message.content}</p>
              <div className="text-[10px] text-slate-500 text-right mt-1 opacity-70">
                {format(message.timestamp, 'HH:mm')}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex flex-col mr-auto max-w-[80%] items-start">
            <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center space-x-2">
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 bg-[#f0f2f5] flex items-center gap-2">
        <input
          className="flex-1 py-3 px-4 bg-white rounded-full border-none focus:ring-1 focus:ring-slate-300 outline-none shadow-sm text-sm"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="w-12 h-12 flex items-center justify-center bg-[#00a884] text-white rounded-full hover:bg-[#008f6f] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          <Send className="w-5 h-5 ml-1" />
        </button>
      </form>
    </div>
  );
}
