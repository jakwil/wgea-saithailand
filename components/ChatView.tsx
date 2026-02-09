
import React, { useState, useRef, useEffect } from 'react';
import { Language, AiMode, WGEARecord, ChatLogItem, KnowledgeItem } from '../types';
import { translations } from '../translations';
import { getGeminiResponse, AttachmentData } from '../services/geminiService';

interface ChatViewProps {
  lang: Language;
  mode: AiMode;
  onClose: () => void;
  records: WGEARecord[];
  knowledgeBase: KnowledgeItem[];
  onLog?: (type: string, detail: string) => void;
}

const ChatView: React.FC<ChatViewProps> = ({ lang, mode, onClose, records, knowledgeBase, onLog }) => {
  const t = translations[lang];
  const currentYearBE = new Date().getFullYear() + 543;
  
  const [messages, setMessages] = useState<ChatLogItem[]>([
    {
      id: 'welcome',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sender: 'ai',
      message: `${t.chatWelcome} (ข้อมูลล่าสุด พ.ศ. ${currentYearBE})`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [attachment, setAttachment] = useState<AttachmentData | undefined>(undefined);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isExpanded = messages.length > 1;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    const trimmedInput = input.trim();
    if ((!trimmedInput && !attachment) || isLoading) return;

    const userMsg: ChatLogItem = {
      id: `u-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sender: 'user',
      message: trimmedInput,
      evidenceUrl: attachment ? attachment.data : undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    if (onLog && trimmedInput) {
      onLog('chat_user', `USER: ${trimmedInput}`);
    }

    try {
      const result = await getGeminiResponse(
        userMsg.message, 
        records, 
        lang, 
        attachment,
        knowledgeBase
      );
      
      const aiMsg: ChatLogItem = {
        id: `ai-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sender: 'ai',
        message: result.text,
        sources: result.sources
      };
      setMessages(prev => [...prev, aiMsg]);

      if (onLog && aiMsg.message) {
        onLog('chat_ai', `AI_REPLY: ${aiMsg.message.substring(0, 1000)}...`);
      }
      
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
      setAttachment(undefined);
    }
  };

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => onClose(), 300);
  };

  return (
    <div 
      className={`fixed bottom-4 md:bottom-24 right-4 md:right-6 w-[88%] md:w-96 bg-slate-900/95 backdrop-blur-xl rounded-[2.5rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden border border-white/10 z-[100] transition-all duration-500 ease-out 
        ${isExiting ? 'translate-y-[120%] scale-90 opacity-0' : 'translate-y-0 scale-100 opacity-100'}
        ${isExpanded ? 'h-[580px] max-h-[80vh]' : 'h-[280px]'}`}
    >
      <div className="bg-slate-800/50 p-4 text-white flex items-center justify-between border-b border-white/5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <i className="fa-solid fa-robot text-base"></i>
          </div>
          <div>
            <span className="font-black text-[10px] uppercase tracking-[0.15em] block leading-none">WGEA SMART AI</span>
            <span className="text-[7px] font-bold text-amber-400 uppercase tracking-widest mt-1 block">
                {isExpanded ? 'Full Mode' : 'Compact Mode'} • พ.ศ. {currentYearBE}
            </span>
          </div>
        </div>
        <button onClick={handleClose} className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors text-sm"><i className="fa-solid fa-xmark"></i></button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-transparent custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[88%] p-3.5 rounded-3xl text-[12px] leading-relaxed shadow-sm ${
              msg.sender === 'user' 
                ? 'bg-gradient-to-br from-cyan-600 to-cyan-700 text-white rounded-tr-none' 
                : 'bg-slate-800/80 text-slate-100 rounded-tl-none border border-white/5 backdrop-blur-sm'
            }`}>
              <div className="whitespace-pre-wrap font-medium">{msg.message}</div>
              
              {/* Render Sources if available */}
              {msg.sender === 'ai' && msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-3 border-t border-white/10 space-y-1.5">
                   <div className="text-[8px] font-black text-cyan-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                      <i className="fa-solid fa-earth-americas"></i> แหล่งข้อมูลอ้างอิงภายนอก
                   </div>
                   <div className="flex flex-wrap gap-1.5">
                      {msg.sources.map((src, idx) => (
                        <a 
                          key={idx} 
                          href={src.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[8px] bg-slate-900/50 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-400 px-2 py-1 rounded-md border border-white/5 transition-all truncate max-w-[150px]"
                          title={src.title}
                        >
                          {src.title}
                        </a>
                      ))}
                   </div>
                </div>
              )}

              <div className="text-[7px] mt-2 opacity-40 font-black uppercase tracking-tighter text-right">{msg.timestamp}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-slate-800/40 p-2.5 rounded-2xl flex items-center gap-2.5">
                <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce"></span>
                </div>
                <span className="text-[8px] font-black text-amber-400 uppercase tracking-widest">Searching Web...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-slate-800/30 border-t border-white/5 shrink-0">
        <div className="flex gap-2.5 bg-slate-900/50 rounded-2xl p-1.5 border border-white/5 focus-within:border-cyan-500/50 transition-all">
            <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="สอบถามข้อมูลหรือสืบค้นข่าวสาร..."
                className="flex-1 bg-transparent text-white px-3 py-2 text-[13px] font-medium outline-none placeholder:text-slate-500"
            />
            <button 
              onClick={handleSendMessage} 
              disabled={isLoading || (!input.trim() && !attachment)}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-lg shadow-amber-500/20 active:scale-95 transition-all disabled:opacity-50"
            >
              <i className="fa-solid fa-paper-plane text-xs"></i>
            </button>
        </div>
        {!isExpanded && (
           <p className="text-[7px] text-center text-slate-600 font-bold uppercase tracking-[0.2em] mt-3">
             AI will use Google Search for external queries
           </p>
        )}
      </div>
    </div>
  );
};

export default ChatView;
