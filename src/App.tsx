/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Briefcase, 
  Globe, 
  FileText, 
  BarChart3, 
  MessageSquare, 
  User,
  ChevronRight,
  Plus,
  ArrowRight,
  Store,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { chatWithAssistant } from './services/gemini';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

const QUICK_ACTIONS = [
  {
    id: 'export',
    title: 'Export Documentation',
    hindi: 'एक्सपोर्ट डॉक्यूमेंट्स',
    icon: Globe,
    color: 'bg-blue-50 text-blue-600 border-blue-100',
    prompt: 'Export business shuru karne ke liye kaunse documents chahiye? Step-by-step bataiye.'
  },
  {
    id: 'gst',
    title: 'GST Basics',
    hindi: 'GST की जानकारी',
    icon: FileText,
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    prompt: 'Naye business ke liye GST registration kaise karein? Simple steps mein samjhaiye.'
  },
  {
    id: 'marketing',
    title: 'Marketing Tips',
    hindi: 'मार्केटिंग के तरीके',
    icon: Briefcase,
    color: 'bg-orange-50 text-orange-600 border-orange-100',
    prompt: 'Apne local business ki marketing social media pe kaise karein?'
  },
  {
    id: 'inventory',
    title: 'Inventory Planning',
    hindi: 'स्टॉक मैनेजमेंट',
    icon: BarChart3,
    color: 'bg-purple-50 text-purple-600 border-purple-100',
    prompt: 'Inventory planning kaise karein taaki stock khatam na ho?'
  }
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      text: 'Namaste! Main aapka Vyapaar Sahayak AI hoon. Main aapki business badhane mein madad kar sakta hoon. Aap mujhse Export, GST, Marketing ya Inventory ke baare mein kuch bhi pooch sakte hain.',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await chatWithAssistant(text, history);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || 'Maaf kijiye, kuch error aa gaya. Kripya phir se koshish karein.',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F8F9FA] font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-indigo-200 shadow-lg">
            <Store size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Vyapaar Sahayak AI</h1>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Business Assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
            <Info size={20} />
          </button>
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
            <User size={18} />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex flex-col max-w-4xl mx-auto w-full">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex w-full",
                  message.role === 'user' ? "justify-end" : "justify-start"
                )}
              >
                <div className={cn(
                  "max-w-[85%] rounded-2xl p-4 shadow-sm",
                  message.role === 'user' 
                    ? "bg-indigo-600 text-white rounded-tr-none" 
                    : "bg-white border border-slate-200 text-slate-800 rounded-tl-none"
                )}>
                  <div className="prose prose-sm max-w-none prose-slate">
                    <ReactMarkdown 
                      components={{
                        p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
                        ul: ({ children }) => <ul className="list-disc ml-4 mb-2 space-y-1">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal ml-4 mb-2 space-y-1">{children}</ol>,
                        li: ({ children }) => <li className="mb-1">{children}</li>,
                        strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                      }}
                    >
                      {message.text}
                    </ReactMarkdown>
                  </div>
                  <div className={cn(
                    "text-[10px] mt-2 opacity-60",
                    message.role === 'user' ? "text-right" : "text-left"
                  )}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm flex gap-1">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-slate-200">
          {/* Quick Actions */}
          {messages.length < 3 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.id}
                  onClick={() => handleSend(action.prompt)}
                  className={cn(
                    "flex flex-col items-center justify-center p-3 rounded-xl border transition-all hover:shadow-md active:scale-95 text-center group",
                    action.color
                  )}
                >
                  <action.icon size={20} className="mb-2 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold uppercase tracking-tight mb-0.5">{action.title}</span>
                  <span className="text-[11px] font-medium opacity-80">{action.hindi}</span>
                </button>
              ))}
            </div>
          )}

          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="relative flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Apna sawaal yahan likhein..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 pr-14 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800 placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-200 active:scale-95"
            >
              <Send size={20} />
            </button>
          </form>
          <p className="text-[10px] text-center text-slate-400 mt-3 font-medium">
            Vyapaar Sahayak AI business ki jaankari ke liye hai. Kripya important documents verify karein.
          </p>
        </div>
      </main>
    </div>
  );
}
