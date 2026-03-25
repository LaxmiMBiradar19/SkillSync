import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Loader2, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { chatWithAI, UserProfile } from '../services/geminiService';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export function AIChatbot({ 
  profile, 
  isOpen, 
  setIsOpen 
}: { 
  profile?: UserProfile,
  isOpen: boolean,
  setIsOpen: (open: boolean) => void
}) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "HELLO! I'M SKILLSYNC AI. HOW CAN I HELP YOU WITH YOUR CAREER TODAY?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Debug log to ensure component is mounting
  useEffect(() => {
    console.log("AIChatbot mounted, profile:", profile?.name);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const response = await chatWithAI(userMessage, history, profile);
      setMessages(prev => [...prev, { role: 'model', text: response || "I'm sorry, I couldn't process that." }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "An error occurred. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 z-[9999]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chatbot-window"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-0 right-0 w-[calc(100vw-32px)] sm:w-[400px] h-[550px] max-h-[calc(100vh-120px)] bg-black text-white border-4 border-white shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b-4 border-white bg-white text-black flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={20} />
                <span className="font-black uppercase tracking-widest text-sm">SkillSync AI</span>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="hover:rotate-90 transition-transform p-1"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-black"
            >
              {messages.map((msg, i) => (
                <div 
                  key={i}
                  className={cn(
                    "max-w-[85%] p-4 text-xs font-black uppercase tracking-widest border-2 border-white",
                    msg.role === 'user' 
                      ? "ml-auto bg-white text-black shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)]" 
                      : "mr-auto bg-black text-white shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)]"
                  )}
                >
                  {msg.text}
                </div>
              ))}
              {isLoading && (
                <div className="mr-auto bg-black text-white p-4 border-2 border-white shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] flex items-center gap-3">
                  <Loader2 size={16} className="animate-spin" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Analyzing...</span>
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 border-t-4 border-white bg-black flex gap-3">
              <input 
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="ASK ANYTHING..."
                className="flex-1 bg-transparent outline-none font-black text-xs uppercase tracking-[0.2em] text-white placeholder:text-white/30 focus:bg-white/10 px-2 transition-colors"
              />
              <button 
                type="submit"
                disabled={isLoading || !input.trim()}
                className="w-10 h-10 bg-white text-black border-2 border-white hover:bg-white/90 transition-all disabled:opacity-50 flex items-center justify-center active:scale-95"
              >
                <Send size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
