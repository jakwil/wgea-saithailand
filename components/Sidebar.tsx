
import React, { useState, useRef, useEffect } from 'react';
import { Language, WGEARecord, HighlightItem, DocumentItem, CalendarEvent, FocusAreaItem } from '../types';
import { translations } from '../translations';

interface SidebarProps {
  activeTab: 'home' | 'focus-areas' | 'documents' | 'calendar' | 'data';
  setActiveTab: (tab: 'home' | 'focus-areas' | 'documents' | 'calendar' | 'data') => void;
  lang: Language;
  setLang: (lang: Language) => void;
  isAdmin: boolean;
  onAdminToggle: () => void;
  allData: {
    records: WGEARecord[];
    highlights: HighlightItem[];
    documents: DocumentItem[];
    events: CalendarEvent[];
    focusAreas: FocusAreaItem[];
  };
  onNavigate: (tab: any) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, setActiveTab, lang, setLang, isAdmin, onAdminToggle, allData, onNavigate 
}) => {
  const t = translations[lang];
  const [holdProgress, setHoldProgress] = useState(0);
  const intervalRef = useRef<number | null>(null);

  // Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getSearchResults = () => {
    const term = searchTerm.toLowerCase().trim();
    if (!term || term.length < 1) return null;

    const filtered = {
      highlights: allData.highlights.filter(h => h.title.toLowerCase().includes(term) || h.description.toLowerCase().includes(term)),
      documents: allData.documents.filter(d => d.title.toLowerCase().includes(term) || d.category.toLowerCase().includes(term)),
      events: allData.events.filter(e => e.title.toLowerCase().includes(term) || e.location.toLowerCase().includes(term)),
      focusAreas: allData.focusAreas.filter(f => f.title.toLowerCase().includes(term) || f.desc.toLowerCase().includes(term)),
      records: allData.records.filter(r => r.department.toLowerCase().includes(term) || r.description.toLowerCase().includes(term))
    };

    const hasResults = 
      filtered.highlights.length > 0 || 
      filtered.documents.length > 0 || 
      filtered.events.length > 0 || 
      filtered.focusAreas.length > 0 ||
      filtered.records.length > 0;

    return hasResults ? filtered : null;
  };

  const results = getSearchResults();

  const handleResultClick = (tab: 'home' | 'focus-areas' | 'documents' | 'calendar' | 'data') => {
    onNavigate(tab);
    setSearchTerm('');
    setIsSearchFocused(false);
  };

  const startHold = () => {
    if (intervalRef.current || isAdmin) return;
    const startTime = Date.now();
    const duration = 2000;
    intervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / duration) * 100, 100);
      setHoldProgress(progress);
      if (progress >= 100) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setHoldProgress(0);
        onAdminToggle();
      }
    }, 40);
  };

  const clearHold = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setHoldProgress(0);
  };

  const handleAdminClick = () => {
    if (isAdmin) onAdminToggle();
  };

  const menuItems = [
    { id: 'home', icon: 'fa-house', label: t.navHome },
    { id: 'focus-areas', icon: 'fa-layer-group', label: t.navFocusAreas },
    { id: 'documents', icon: 'fa-file-lines', label: t.navDocs },
    { id: 'calendar', icon: 'fa-calendar-days', label: t.navCalendar },
  ];

  return (
      <nav 
        className="w-full relative shadow-2xl z-[100] shrink-0 transition-all duration-500"
        style={{
          background: `linear-gradient(to right, #0f172a, #1e293b, #0f172a)`, 
          borderBottom: '1px solid rgba(251, 191, 36, 0.4)'
        }}
      >
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-2 md:px-8 py-1.5 flex items-center justify-between lg:justify-center relative min-h-[50px] gap-2 md:gap-10 lg:gap-16">
            
            {/* Left: Navigation & Search */}
            <div className="flex items-center gap-1.5 md:gap-6 flex-1 lg:flex-none">
                <div className="flex items-center gap-1 md:gap-3 shrink-0">
                  {menuItems.map((item) => (
                      <button
                          key={item.id}
                          onClick={() => setActiveTab(item.id as any)}
                          title={item.label}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-all duration-300 whitespace-nowrap group shrink-0 ${
                              activeTab === item.id 
                              ? 'bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)] transform scale-105' 
                              : 'text-slate-400 hover:bg-white/10 hover:text-white'
                          }`}
                      >
                          <i className={`fa-solid ${item.icon} text-[11px] md:text-xs ${activeTab === item.id ? 'animate-bounce' : ''}`}></i>
                          <span className={`text-[9px] font-black uppercase tracking-widest hidden lg:block`}>
                              {item.label}
                          </span>
                      </button>
                  ))}
                </div>

                {/* Enhanced Search Input */}
                <div ref={searchRef} className="relative flex-1 md:flex-none">
                   <div className={`flex items-center bg-white/5 backdrop-blur-md rounded-lg border transition-all duration-300 h-[32px] ${isSearchFocused ? 'w-full md:w-[300px] bg-white/10 border-amber-400 ring-4 ring-amber-400/10' : 'w-full md:w-40 border-white/10'}`}>
                      <i className="fa-solid fa-magnifying-glass ml-2 md:ml-3 text-emerald-300 text-[10px]"></i>
                      <input 
                        type="text" 
                        placeholder={lang === 'TH' ? 'ค้นหาด่วน...' : 'Quick Search...'} 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onFocus={() => setIsSearchFocused(true)}
                        className="bg-transparent text-white text-[11px] font-bold w-full py-1.5 px-2 outline-none placeholder:text-slate-500"
                      />
                   </div>

                   {/* Search Dropdown with Autocomplete Suggestions */}
                   {isSearchFocused && searchTerm && (
                      <div className="absolute top-full left-0 w-[300px] md:w-[360px] mt-2 bg-slate-900/95 backdrop-blur-2xl border border-amber-500/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden max-h-[70vh] flex flex-col animate-in fade-in slide-in-from-top-4 duration-300 z-[1000]">
                        <div className="overflow-y-auto custom-scrollbar p-3 space-y-3">
                          {!results ? (
                            <div className="p-8 text-center flex flex-col items-center gap-3">
                              <i className="fa-solid fa-ghost text-slate-700 text-3xl"></i>
                              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{lang === 'TH' ? 'ไม่พบข้อมูลที่ตรงกัน' : 'No matches found'}</div>
                            </div>
                          ) : (
                            <>
                              {/* หมวดหมู่: ข่าวสารและไฮไลท์ */}
                              {results.highlights.length > 0 && (
                                <div>
                                  <div className="px-2 py-1 text-[8px] font-black text-amber-400 uppercase tracking-widest bg-white/5 rounded-md mb-2 flex items-center justify-between">
                                    <span>{lang === 'TH' ? 'ข่าวและกิจกรรม' : 'News & Updates'}</span>
                                    <i className="fa-solid fa-newspaper opacity-50"></i>
                                  </div>
                                  {results.highlights.map(h => (
                                    <button key={h.id} onClick={() => handleResultClick('home')} className="w-full text-left p-2.5 hover:bg-white/5 rounded-xl transition-all flex items-start gap-3 group">
                                       <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-white/10">
                                         <img src={h.imageUrl} className="w-full h-full object-cover" alt="" />
                                       </div>
                                       <div className="min-w-0">
                                         <div className="text-[11px] font-bold text-slate-200 group-hover:text-amber-400 truncate transition-colors">{h.title}</div>
                                         <div className="text-[9px] text-slate-500 truncate">{h.description}</div>
                                       </div>
                                    </button>
                                  ))}
                                </div>
                              )}

                              {/* หมวดหมู่: เอกสาร */}
                              {results.documents.length > 0 && (
                                <div>
                                  <div className="px-2 py-1 text-[8px] font-black text-blue-400 uppercase tracking-widest bg-white/5 rounded-md mb-2 flex items-center justify-between">
                                    <span>{lang === 'TH' ? 'คลังเอกสาร' : 'Documents'}</span>
                                    <i className="fa-solid fa-file-pdf opacity-50"></i>
                                  </div>
                                  {results.documents.map(d => (
                                    <button key={d.id} onClick={() => handleResultClick('documents')} className="w-full text-left p-2.5 hover:bg-white/5 rounded-xl transition-all flex items-center gap-3 group">
                                       <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${d.type === 'PDF' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'}`}>
                                          <i className={`fa-solid ${d.type === 'PDF' ? 'fa-file-pdf' : 'fa-file-word'} text-xs`}></i>
                                       </div>
                                       <div className="min-w-0">
                                         <div className="text-[11px] font-bold text-slate-200 group-hover:text-blue-400 truncate transition-colors">{d.title}</div>
                                         <div className="text-[9px] text-slate-500">{d.category} • {d.size}</div>
                                       </div>
                                    </button>
                                  ))}
                                </div>
                              )}

                              {/* หมวดหมู่: ปฏิทิน */}
                              {results.events.length > 0 && (
                                <div>
                                  <div className="px-2 py-1 text-[8px] font-black text-emerald-400 uppercase tracking-widest bg-white/5 rounded-md mb-2 flex items-center justify-between">
                                    <span>{lang === 'TH' ? 'กิจกรรมในปฏิทิน' : 'Calendar Events'}</span>
                                    <i className="fa-solid fa-calendar-check opacity-50"></i>
                                  </div>
                                  {results.events.map(e => (
                                    <button key={e.id} onClick={() => handleResultClick('calendar')} className="w-full text-left p-2.5 hover:bg-white/5 rounded-xl transition-all flex items-center gap-3 group">
                                       {/* Fix: use e.days[0] to replace deleted e.day */}
                                       <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex flex-col items-center justify-center shrink-0">
                                          <span className="text-[8px] font-black leading-none">{e.days[0]}</span>
                                          <i className="fa-solid fa-calendar text-[6px] mt-0.5"></i>
                                       </div>
                                       <div className="min-w-0">
                                         <div className="text-[11px] font-bold text-slate-200 group-hover:text-emerald-400 truncate transition-colors">{e.title}</div>
                                         <div className="text-[9px] text-slate-500 truncate">{e.location} • {e.time}</div>
                                       </div>
                                    </button>
                                  ))}
                                </div>
                              )}

                              {/* หมวดหมู่: ข้อมูลโครงการ (Records) */}
                              {isAdmin && results.records.length > 0 && (
                                <div>
                                  <div className="px-2 py-1 text-[8px] font-black text-purple-400 uppercase tracking-widest bg-white/5 rounded-md mb-2 flex items-center justify-between">
                                    <span>{lang === 'TH' ? 'ข้อมูลโครงการ' : 'Project Records'}</span>
                                    <i className="fa-solid fa-database opacity-50"></i>
                                  </div>
                                  {results.records.map(r => (
                                    <button key={r.id} onClick={() => handleResultClick('data')} className="w-full text-left p-2.5 hover:bg-white/5 rounded-xl transition-all flex items-center gap-3 group">
                                       <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 border border-purple-500/20 flex items-center justify-center shrink-0">
                                          <i className="fa-solid fa-folder-tree text-xs"></i>
                                       </div>
                                       <div className="min-w-0">
                                         <div className="text-[11px] font-bold text-slate-200 group-hover:text-purple-400 truncate transition-colors">{r.department}</div>
                                         <div className="text-[9px] text-slate-500 truncate">{r.description}</div>
                                       </div>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                        {results && (
                          <div className="bg-white/5 p-2 text-center border-t border-white/5">
                             <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">
                                {lang === 'TH' ? 'แสดงผลการสืบค้นข้อมูลล่าสุด' : 'Showing latest search results'}
                             </p>
                          </div>
                        )}
                      </div>
                   )}
                </div>
            </div>

            {/* Right: Lang, Admin, Data */}
            <div className="flex items-center gap-1.5 md:gap-5 shrink-0">
                {isAdmin && (
                  <button
                    onClick={() => setActiveTab('data')}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-all duration-300 whitespace-nowrap group shrink-0 ${
                        activeTab === 'data' 
                        ? 'bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]' 
                        : 'text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <i className="fa-solid fa-database text-[11px] md:text-xs"></i>
                    <span className="text-[10px] font-black uppercase tracking-widest hidden lg:block">{t.navData}</span>
                  </button>
                )}

                <div className="flex items-center gap-0.5 bg-white/5 backdrop-blur-lg p-0.5 rounded-lg border border-white/10 shadow-lg h-[32px] shrink-0">
                    <button 
                        onClick={() => setLang('TH')}
                        className={`w-7 md:w-8 h-full flex items-center justify-center rounded text-[8px] md:text-[9px] font-black transition-all ${
                            lang === 'TH' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'
                        }`}
                    >TH</button>
                    <button 
                        onClick={() => setLang('EN')}
                        className={`w-7 md:w-8 h-full flex items-center justify-center rounded text-[8px] md:text-[9px] font-black transition-all ${
                            lang === 'EN' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'
                        }`}
                    >EN</button>
                </div>

                <div className="pl-2 md:pl-4 border-l border-white/10 z-10 shrink-0">
                    <button
                        onClick={handleAdminClick}
                        onMouseDown={startHold}
                        onMouseUp={clearHold}
                        onMouseLeave={clearHold}
                        onTouchStart={(e) => { if (!isAdmin) { e.preventDefault(); startHold(); } }}
                        onTouchEnd={clearHold}
                        title={isAdmin ? "Exit Admin Mode" : "Hold for 2s for Admin Access"}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 border relative group overflow-hidden ${
                            isAdmin 
                            ? 'bg-amber-500 text-white border-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.8)]' 
                            : 'bg-white/5 text-slate-500 border-white/5 hover:text-amber-400 hover:border-amber-500/30'
                        }`}
                    >
                        {holdProgress > 0 && (
                            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none z-20">
                                <circle
                                    cx="16"
                                    cy="16"
                                    r="14"
                                    fill="none"
                                    stroke="#fbbf24"
                                    strokeWidth="3"
                                    strokeDasharray="88"
                                    strokeDashoffset={88 - (88 * holdProgress) / 100}
                                    strokeLinecap="round"
                                />
                            </svg>
                        )}
                        <i className={`fa-solid fa-fingerprint text-[11px] md:text-xs relative z-10 ${isAdmin ? 'animate-pulse' : ''}`}></i>
                    </button>
                </div>
            </div>
        </div>
      </nav>
  );
};

export default Sidebar;
