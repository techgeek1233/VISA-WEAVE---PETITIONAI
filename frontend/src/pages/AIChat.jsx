import { useState, useRef, useEffect } from 'react';
import { aiChat } from '../services/api';
import useAuthStore from '../store/useAuthStore';
import { 
  Send, MessageSquare, Loader2, User, 
  Bot, Trash2, Maximize2, Minimize2,
  Sparkles, ShieldCheck, Scale
} from 'lucide-react';

export default function AIChat() {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hello ${user?.name || 'there'}! I'm your PetitionAI Assistant. I can help you with filing requirements, document classification, or tracking your case. How can I help you today?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const { data } = await aiChat({ message: userMsg });
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col max-w-4xl mx-auto animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent flex items-center justify-center text-white shadow-glow">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">AI Legal Assistant</h2>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <ShieldCheck size={12} className="text-success" /> Encrypted & Secure
            </p>
          </div>
        </div>
        <button 
          onClick={() => setMessages([messages[0]])}
          className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-2"
        >
          <Trash2 size={14} /> Clear Chat
        </button>
      </div>

      <div className="card flex-1 flex flex-col overflow-hidden">
        {/* Messages area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
        >
          {messages.map((m, i) => (
            <div 
              key={i} 
              className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm
                ${m.role === 'assistant' ? 'bg-primary-600 text-white' : 'bg-white/10 text-slate-300'}`}>
                {m.role === 'assistant' ? <Bot size={18} /> : <User size={18} />}
              </div>
              <div className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed
                ${m.role === 'assistant' 
                  ? 'bg-white/5 border border-white/10 text-slate-200' 
                  : 'bg-primary-600 text-white shadow-glow-lg'}`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4">
              <div className="w-9 h-9 rounded-xl bg-primary-600 text-white flex items-center justify-center shrink-0">
                <Bot size={18} />
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce" />
              </div>
            </div>
          )}
        </div>

        {/* Input area */}
        <div className="p-4 bg-white/5 border-t border-white/10">
          <form onSubmit={handleSend} className="relative">
            <input 
              type="text" 
              className="input pr-12 py-4"
              placeholder="Ask about your visa, document requirements, or case status..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button 
              type="submit" 
              disabled={loading || !input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-primary-600 flex items-center justify-center text-white hover:bg-primary-500 transition-colors disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </form>
          <div className="flex items-center justify-between mt-3 px-2">
            <div className="flex gap-2">
               {['Visa requirements', 'Processing times', 'Document help'].map(q => (
                 <button 
                   key={q}
                   onClick={() => setInput(q)}
                   className="text-[10px] uppercase font-bold tracking-wider text-slate-500 hover:text-primary-400 transition-colors"
                 >
                   {q}
                 </button>
               ))}
            </div>
            <p className="text-[10px] text-slate-600 italic">PetitionAI can make mistakes. Verify important info.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
