
import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import HomeView from './components/HomeView';
import FocusAreasView from './components/FocusAreasView';
import DocumentsView from './components/DocumentsView';
import CalendarView from './components/CalendarView';
import ManagementView from './components/ManagementView';
import ChatView from './components/ChatView';
import SiteSurveyView from './components/SiteSurveyView';
import { translations } from './translations';
import { Language, WGEARecord, HighlightItem, DocumentItem, CalendarEvent, FocusAreaItem, AiMode, KnowledgeItem } from './types';

// ✅ MOCK DATA — fallback only when no backend URL
const MOCK_RECORDS: WGEARecord[] = [
  { id: '1', date: '2023-10-01', department: 'Dept of Water', description: 'Wastewater Treatment Plant Audit', status: 'Approved', category: 'Water' },
  { id: '2', date: '2023-10-05', department: 'Dept of Forestry', description: 'Reforestation Project Inspection', status: 'Pending', category: 'Forestry' },
  { id: '3', date: '2023-10-10', department: 'City Municipality', description: 'Smart Grid Implementation', status: 'Approved', category: 'Energy' },
];

const MOCK_KB: KnowledgeItem[] = [
    { id: '1', topic: 'ระเบียบพัสดุ 2560', content: 'ระเบียบกระทรวงการคลังว่าด้วยการจัดซื้อจัดจ้างและการบริหารพัสดุภาครัฐ พ.ศ. 2560 เน้นความคุ้มค่า โปร่งใส ตรวจสอบได้', link: 'https://gprocurement.go.th' },
    { id: '2', topic: 'INTOSAI WGEA คืออะไร', content: 'กลุ่มทำงานตรวจสอบสิ่งแวดล้อมภายใต้องค์การระหว่างประเทศของสถาบันการตรวจสอบสูงสุด เพื่อส่งเสริมการตรวจสอบด้านสิ่งแวดล้อมทั่วโลก' }
];

const MOCK_HIGHLIGHTS: HighlightItem[] = [
  { id: '1', title: 'Climate Action Summit 2023', description: 'Key takeaways from the international conference on climate change.', imageUrl: 'https://images.unsplash.com/photo-1621274790572-7c32596bc67f?q=80&w=800', details: 'Full report on carbon emission reduction targets...', docLink: 'https://drive.google.com' },
  { id: '2', title: 'Sustainable Urban Planning', description: 'New guidelines for green city development.', imageUrl: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=800', details: 'Integration of parks and renewable energy in urban areas...', docLink: 'https://drive.google.com' },
];

const MOCK_DOCS: DocumentItem[] = [
  { id: 1, title: 'Environmental Audit Guidelines 2023', type: 'PDF', size: '2.4 MB', date: '2023-09-15', category: 'Standard' },
  { id: 2, title: 'Q3 Carbon Emission Report', type: 'XLSX', size: '1.1 MB', date: '2023-10-01', category: 'Report' },
];

const now = new Date();
const currentMonth = now.getMonth();
const currentYear = now.getFullYear();

const MOCK_EVENTS: CalendarEvent[] = [
  { id: '1', days: [5], month: currentMonth, year: currentYear, title: 'Audit Kickoff', location: 'Meeting Room A', time: '09:00 AM', type: 'start', featured: true },
  { id: '2', days: [12], month: currentMonth, year: currentYear, title: 'Site Visit: Power Plant', location: 'Rayong', time: '10:00 AM', type: 'visit', featured: false },
  { id: '3', days: [25], month: currentMonth, year: currentYear, title: 'Report Deadline', location: 'System', time: '11:59 PM', type: 'deadline', featured: true },
];

const INITIAL_FOCUS_AREAS: FocusAreaItem[] = [
    { id: 1, title: 'Chair of INTOSAI WGEA', desc: 'Strategic Plan of SAO Thailand (Term 2025-2031).', icon: 'fa-earth-americas', color: 'from-emerald-700 to-teal-700', stats: '2025-2031', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800', type: 'Strategy', link: '', imagePosition: 'center' }
];

// ✅ ใส่ Google Apps Script Web App URL ของคุณที่นี่
// เมื่อใส่แล้ว User ทุกคนจะโหลดข้อมูลจาก Google Sheets ได้โดยไม่ต้องตั้งค่าอะไร
const DEFAULT_GAS_URL = 'YOUR_GAS_URL_HERE'; 
// ← แทนที่ YOUR_GAS_URL_HERE ด้วย URL จริง เช่น:
// const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbx.../exec';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('TH');
  const t = translations[lang];

  const [activeTab, setActiveTab] = useState<'home' | 'focus-areas' | 'documents' | 'calendar' | 'data'>('home');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [chatMode, setChatMode] = useState<AiMode>('assistant');
  const [showSurvey, setShowSurvey] = useState(false);

  const [records, setRecords] = useState<WGEARecord[]>(MOCK_RECORDS);
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeItem[]>(MOCK_KB);
  const [highlights, setHighlights] = useState<HighlightItem[]>(MOCK_HIGHLIGHTS);
  const [focusAreas, setFocusAreas] = useState<FocusAreaItem[]>(INITIAL_FOCUS_AREAS);
  const [documents, setDocuments] = useState<DocumentItem[]>(MOCK_DOCS);
  const [events, setEvents] = useState<CalendarEvent[]>(MOCK_EVENTS);
  const [gasUrl, setGasUrl] = useState(localStorage.getItem('wgea_gas_url') || DEFAULT_GAS_URL);
  const [isSyncing, setIsSyncing] = useState(false);
  const [heroHighlightId, setHeroHighlightId] = useState(MOCK_HIGHLIGHTS[0]?.id || '');
  
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [dataSource, setDataSource] = useState<'mock' | 'sheets'>('mock');

  const [connectivity, setConnectivity] = useState<{
    gas: 'online' | 'error' | 'checking' | 'not_set';
    doc: 'online' | 'error' | 'checking' | 'not_set';
  }>({ gas: 'checking', doc: 'online' });

  const logActivity = useCallback(async (type: string, detail: string) => {
    if (!gasUrl) return;
    try {
        // ✅ Use no-cors or catch silently — logging should never break the app
        fetch(gasUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({ action: 'log', type, detail, user: isAdmin ? 'admin' : 'visitor' })
        }).catch(() => {}); // Silent fail for logging
    } catch (e) { /* silent */ }
  }, [gasUrl, isAdmin]);

  // ✅ Load data from Google Sheets backend
  const loadDataFromBackend = useCallback(async (showLoading = true) => {
    if (!gasUrl) {
      setConnectivity(prev => ({ ...prev, gas: 'not_set' }));
      setDataSource('mock');
      return;
    }

    if (showLoading) setIsLoadingData(true);
    setConnectivity(prev => ({ ...prev, gas: 'checking' }));
    
    try {
      console.log('🔄 Loading data from Google Sheets...');
      
      const response = await fetch(gasUrl, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const text = await response.text();
      let data: any;
      
      try {
        data = JSON.parse(text);
      } catch (parseErr) {
        console.error('Failed to parse response:', text.substring(0, 200));
        throw new Error('Invalid JSON response from backend');
      }

      console.log('✅ Data loaded:', Object.keys(data));

      // ✅ Update all data — only replace if backend has data
      let hasAnyData = false;

      if (data.records && Array.isArray(data.records) && data.records.length > 0) {
        const normalizedRecords = data.records.map((r: any) => ({
          id: String(r.id || r.ID || Date.now()),
          date: r.date || r.Date || '',
          department: r.department || r.Department || '',
          description: r.description || r.Description || '',
          status: r.status || r.Status || 'Pending',
          category: r.category || r.Category || '',
        }));
        setRecords(normalizedRecords);
        hasAnyData = true;
      }
      
      if (data.knowledge && Array.isArray(data.knowledge) && data.knowledge.length > 0) {
        const normalizedKB = data.knowledge.map((k: any) => ({
          id: String(k.id || k.ID || Date.now()),
          topic: k.topic || k.Topic || '',
          content: k.content || k.Content || '',
          link: k.link || k.Link || '',
        }));
        setKnowledgeBase(normalizedKB);
        hasAnyData = true;
      }
      
      if (data.highlights && Array.isArray(data.highlights) && data.highlights.length > 0) {
        // ✅ Normalize field names (in case backend sends wrong case)
        const normalizedHighlights = data.highlights.map((h: any) => ({
          id: String(h.id || h.ID || Date.now()),
          title: h.title || h.Title || '',
          description: h.description || h.Description || '',
          imageUrl: h.imageUrl || h.ImageUrl || h.imageurl || h.image_url || '',
          details: h.details || h.Details || '',
          galleryUrl: h.galleryUrl || h.GalleryUrl || h.galleryurl || '',
          docLink: h.docLink || h.DocLink || h.doclink || '',
        }));
        setHighlights(normalizedHighlights);
        if (normalizedHighlights[0]?.id) setHeroHighlightId(normalizedHighlights[0].id.toString());
        hasAnyData = true;
      }
      
      if (data.documents && Array.isArray(data.documents) && data.documents.length > 0) {
        const normalizedDocs = data.documents.map((d: any) => ({
          id: d.id || d.ID || Date.now(),
          title: d.title || d.Title || '',
          type: d.type || d.Type || 'PDF',
          size: d.size || d.Size || '',
          date: d.date || d.Date || '',
          category: d.category || d.Category || '',
          url: d.url || d.URL || '',
        }));
        setDocuments(normalizedDocs);
        hasAnyData = true;
      }
      
      if (data.focusAreas && Array.isArray(data.focusAreas) && data.focusAreas.length > 0) {
        const normalizedFA = data.focusAreas.map((f: any) => ({
          id: f.id || f.ID || Date.now(),
          title: f.title || f.Title || '',
          desc: f.desc || f.Desc || f.description || '',
          icon: f.icon || f.Icon || 'fa-circle-dot',
          color: f.color || f.Color || 'from-emerald-700 to-teal-700',
          stats: f.stats || f.Stats || '',
          image: f.image || f.Image || '',
          type: f.type || f.Type || 'General',
          link: f.link || f.Link || '',
          imagePosition: f.imagePosition || f.ImagePosition || f.imageposition || 'center',
        }));
        setFocusAreas(normalizedFA);
        hasAnyData = true;
      }
      
      if (data.events && Array.isArray(data.events) && data.events.length > 0) {
        // ✅ Ensure days is always an array of numbers + fix time/date from Google Sheets
        const parsedEvents = data.events.map((e: any) => {
          // Fix time: Google Sheets may send Date objects like "1899-12-30T02:17:56.000Z"
          let timeStr = e.time || '';
          if (typeof timeStr === 'string' && timeStr.includes('1899')) {
            try {
              const d = new Date(timeStr);
              const h = d.getUTCHours();
              const m = d.getUTCMinutes();
              const ampm = h >= 12 ? 'PM' : 'AM';
              const h12 = h % 12 || 12;
              timeStr = `${h12.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${ampm}`;
            } catch { /* keep original */ }
          }

          return {
            ...e,
            id: String(e.id || Date.now()),
            days: Array.isArray(e.days) 
              ? e.days.map(Number) 
              : typeof e.days === 'string' 
                ? e.days.split(',').map((d: string) => parseInt(d.trim(), 10)).filter((d: number) => !isNaN(d))
                : [],
            month: typeof e.month === 'number' ? e.month : parseInt(e.month, 10),
            year: typeof e.year === 'number' ? e.year : parseInt(e.year, 10),
            time: timeStr,
            featured: e.featured === 'TRUE' || e.featured === true
          };
        });
        setEvents(parsedEvents);
        hasAnyData = true;
      }

      setDataSource(hasAnyData ? 'sheets' : 'mock');
      setLastRefresh(new Date());
      setConnectivity(prev => ({ ...prev, gas: 'online' }));
      
    } catch (error: any) {
      console.error('❌ Error loading data:', error.message);
      setConnectivity(prev => ({ ...prev, gas: 'error' }));
      // Keep existing data (mock or previously loaded)
    } finally {
      if (showLoading) setIsLoadingData(false);
    }
  }, [gasUrl]);

  // ✅ Initial load
  useEffect(() => {
    if (gasUrl) {
      loadDataFromBackend(true);
    } else {
      setConnectivity(prev => ({ ...prev, gas: 'not_set' }));
    }
  }, [gasUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  // ✅ Auto-Refresh every 60 seconds (less aggressive than 30s)
  useEffect(() => {
    if (!gasUrl) return;
    const interval = setInterval(() => {
      loadDataFromBackend(false);
    }, 60000);
    return () => clearInterval(interval);
  }, [gasUrl, loadDataFromBackend]);

  // ✅ Refresh when user returns to tab
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && gasUrl) {
        loadDataFromBackend(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [gasUrl, loadDataFromBackend]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '12qwaszx') {
      setIsAdmin(true); setShowLoginModal(false); setPassword(''); setError('');
      logActivity('admin_login', 'Success');
    } else { setError(lang === 'TH' ? 'รหัสผ่านไม่ถูกต้อง' : 'Invalid password'); }
  };

  // ✅ Sync (Publish) all data to Google Sheets
  const handleSync = async () => {
    if (!gasUrl) {
        alert(lang === 'TH' ? 'โปรดตั้งค่า Backend URL ในหน้า Settings ก่อน' : 'Please configure Backend URL in Settings first');
        return;
    }
    setIsSyncing(true);
    localStorage.setItem('wgea_gas_url', gasUrl);
    
    try {
      const payload = {
        action: 'sync',
        records, 
        highlights, 
        focusAreas, 
        documents, 
        events, 
        knowledgeBase 
      };

      console.log('📤 Syncing data to Google Sheets...', Object.keys(payload));

      const response = await fetch(gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      });

      const text = await response.text();
      let result: any;
      
      try {
        result = JSON.parse(text);
      } catch {
        throw new Error('Invalid response from backend: ' + text.substring(0, 100));
      }

      if (result.status === 'success') {
          alert(lang === 'TH' ? '✅ เผยแพร่และบันทึกข้อมูลสำเร็จ!\n\nข้อมูลทั้งหมดถูกบันทึกลง Google Sheets แล้ว\nผู้ใช้อื่นจะเห็นข้อมูลที่อัพเดทเมื่อรีเฟรชหน้าเว็บ' : '✅ Published Successfully!\n\nAll data saved to Google Sheets.\nOther users will see updated data on refresh.');
          logActivity('sync', 'Full database sync');
          setConnectivity(prev => ({ ...prev, gas: 'online' }));
          
          // Reload data after sync
          setTimeout(() => loadDataFromBackend(false), 2000);
      } else {
          alert('❌ Backend Error: ' + (result.message || 'Unknown error'));
      }
    } catch (error: any) { 
        console.error('Sync error:', error);
        alert(lang === 'TH' 
            ? '❌ การซิงค์ล้มเหลว\n\nตรวจสอบ:\n1. URL ถูกต้องหรือไม่\n2. Web App ถูก Deploy แล้วหรือยัง\n3. สิทธิ์ตั้งเป็น "Anyone" หรือยัง\n\nError: ' + error.message
            : '❌ Sync Failed\n\nCheck:\n1. Is the URL correct?\n2. Is the Web App deployed?\n3. Is access set to "Anyone"?\n\nError: ' + error.message
        );
    } finally { setIsSyncing(false); }
  };

  if (showSurvey) return <div className="h-screen bg-slate-900 p-4 overflow-hidden flex flex-col"><SiteSurveyView lang={lang} onBack={() => setShowSurvey(false)} /></div>;

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans overflow-hidden">
        {/* Loading Indicator */}
        {isLoadingData && (
          <div className="fixed top-20 right-6 z-50 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-pulse">
            <i className="fa-solid fa-spinner fa-spin"></i>
            <span className="text-sm font-medium">
              {lang === 'TH' ? 'กำลังโหลดข้อมูล...' : 'Loading data...'}
            </span>
          </div>
        )}

        {/* Last Refresh + Data Source */}
        {lastRefresh && !isLoadingData && (
          <div className="fixed top-20 right-6 z-40 bg-green-50 text-green-700 px-3 py-1 rounded-lg shadow text-xs flex items-center gap-2">
            <i className="fa-solid fa-check-circle"></i>
            <span>
              {dataSource === 'sheets' ? '📊 Google Sheets' : '📦 Mock Data'} • {lastRefresh.toLocaleTimeString('th-TH')}
            </span>
          </div>
        )}

        <Header 
          lang={lang} 
          title="INTOSAI WGEA" 
          subtitle="Portal" 
          isAdmin={isAdmin} 
          onSync={handleSync} 
          isSyncing={isSyncing} 
          connectivity={connectivity} 
        />
        
        <Sidebar 
          activeTab={activeTab as any} 
          setActiveTab={(tab) => { 
            setActiveTab(tab as any); 
            logActivity('nav', tab); 
          }} 
          lang={lang} 
          setLang={setLang} 
          isAdmin={isAdmin} 
          onAdminToggle={() => isAdmin ? setIsAdmin(false) : setShowLoginModal(true)} 
          allData={{ records, highlights, documents, events, focusAreas }} 
          onNavigate={setActiveTab as any} 
        />
      
        <div className="flex-1 min-w-0 overflow-hidden relative">
            <main className="h-full overflow-y-auto p-4 md:p-8 custom-scrollbar">
                {activeTab === 'home' && <HomeView lang={lang} records={records} highlights={highlights} featuredEvents={events.filter(e => e.featured)} onAddHighlight={(h) => setHighlights([...highlights, h])} onUpdateHighlight={(h) => setHighlights(highlights.map(item => item.id === h.id ? h : item))} onDeleteHighlight={(id) => setHighlights(highlights.filter(h => h.id !== id))} isAdmin={isAdmin} heroHighlightId={heroHighlightId} onSetHero={setHeroHighlightId} />}
                {activeTab === 'focus-areas' && <FocusAreasView lang={lang} isAdmin={isAdmin} items={focusAreas} onUpdateItems={setFocusAreas} />}
                {activeTab === 'documents' && <DocumentsView lang={lang} documents={documents} isAdmin={isAdmin} onAdd={(d) => setDocuments([...documents, d])} onDelete={(id) => setDocuments(documents.filter(d => d.id !== id))} />}
                {activeTab === 'calendar' && <CalendarView lang={lang} events={events} isAdmin={isAdmin} onAddEvent={(e) => setEvents([...events, e])} onDeleteEvent={(id) => setEvents(events.filter(e => id !== e.id))} />}
                {activeTab === 'data' && <ManagementView lang={lang} gasUrl={gasUrl} setGasUrl={setGasUrl} knowledgeBase={knowledgeBase} setKnowledgeBase={setKnowledgeBase} isSyncing={isSyncing} onPublish={handleSync} isAdmin={isAdmin} records={records} />}
            </main>

            <button onClick={() => { setChatMode('assistant'); setShowChat(true); logActivity('chat_open', 'User opened AI chat'); }} className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-2xl flex items-center justify-center text-2xl hover:scale-110 transition-all z-40 border-2 border-white/20">
                <i className="fa-solid fa-robot"></i>
            </button>
        </div>

      {showChat && <ChatView lang={lang} mode={chatMode} records={records} knowledgeBase={knowledgeBase} onClose={() => setShowChat(false)} onLog={logActivity} />}
      
      {showLoginModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/90 backdrop-blur-xl">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-10 border border-amber-100">
            <div className="text-center mb-6">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <i className="fa-solid fa-fingerprint text-emerald-600 text-2xl"></i>
                </div>
                <h3 className="font-black text-emerald-900 text-lg">Admin Access</h3>
                <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest">Enter admin password</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-6">
              <input autoFocus type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-5 outline-none focus:border-amber-400 text-center text-2xl tracking-[0.5em] font-black" />
              {error && <p className="text-rose-500 text-[10px] font-black uppercase text-center">{error}</p>}
              <div className="flex gap-4">
                <button type="button" onClick={() => setShowLoginModal(false)} className="flex-1 py-4 text-emerald-600 font-black text-xs uppercase">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white font-black text-[10px] uppercase rounded-2xl shadow-xl">Verify</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
