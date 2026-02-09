
import React, { useState, useEffect, useMemo } from 'react';
import { Language, WGEARecord, UsageStats, KnowledgeItem } from '../types';
import { translations } from '../translations';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area, Cell, PieChart, Pie, Legend } from 'recharts';

interface ManagementViewProps {
  lang: Language;
  gasUrl: string;
  setGasUrl: (url: string) => void;
  knowledgeBase: KnowledgeItem[];
  setKnowledgeBase: (kb: KnowledgeItem[]) => void;
  isSyncing?: boolean;
  onPublish: () => void;
  isAdmin?: boolean;
  records: WGEARecord[];
  notifyUsersOnPublish?: boolean;
  setNotifyUsersOnPublish?: (val: boolean) => void;
}

const MOCK_USAGE: UsageStats = {
    pageViews: 1245,
    aiInteractions: 842,
    docDownloads: 324,
    activeUsers: 45,
    topicPopularity: [
        { topic: 'ระเบียบพัสดุ', count: 450 },
        { topic: 'WGEA คืออะไร', count: 320 },
    ],
    contentPopularity: [
        { name: 'Climate Summit Video', count: 520, type: 'video' },
        { name: 'Site Inspection Gallery', count: 410, type: 'image' },
        { name: 'Audit Manual PDF', count: 380, type: 'doc' },
        { name: 'WGEA Strategy Text', count: 210, type: 'text' },
        { name: 'Green City Report', count: 180, type: 'doc' },
    ],
    categoryInteractions: { 'Water': 450, 'Forestry': 320, 'Energy': 560, 'Climate': 210 },
    viewTrend: [
        { date: 'Mon', views: 400, ai: 200 }, { date: 'Tue', views: 300, ai: 150 }, { date: 'Wed', views: 600, ai: 400 },
        { date: 'Thu', views: 800, ai: 500 }, { date: 'Fri', views: 500, ai: 300 }, { date: 'Sat', views: 200, ai: 100 }, { date: 'Sun', views: 150, ai: 50 },
    ]
};

const ManagementView: React.FC<ManagementViewProps> = ({ 
  lang, gasUrl, setGasUrl, knowledgeBase, setKnowledgeBase, isSyncing, onPublish, isAdmin, records,
  notifyUsersOnPublish, setNotifyUsersOnPublish
}) => {
  const t = translations[lang];
  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'];
  const TYPE_COLORS: Record<string, string> = {
    video: '#3b82f6',
    image: '#f59e0b',
    doc: '#ef4444',
    text: '#10b981'
  };

  const [activeTab, setActiveTab] = useState<'stats' | 'kb' | 'config'>('stats');
  const [stats, setStats] = useState<UsageStats>(MOCK_USAGE);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showKbForm, setShowKbForm] = useState(false);
  const [editingKb, setEditingKb] = useState<KnowledgeItem | null>(null);
  const [kbForm, setKbForm] = useState({ topic: '', content: '', link: '' });
  
  // ✅ Gemini API Key state
  const [geminiKey, setGeminiKey] = useState(localStorage.getItem('wgea_gemini_key') || '');
  const [configSaved, setConfigSaved] = useState(false);

  const refreshStats = async () => {
    setIsRefreshing(true);
    try {
        if (gasUrl) {
            const res = await fetch(`${gasUrl}?action=getStats`);
            const data = await res.json();
            if (data.status === 'success') setStats(data.stats);
        }
    } catch (e) { console.error(e); }
    finally { setTimeout(() => setIsRefreshing(false), 800); }
  };

  useEffect(() => { if (activeTab === 'stats') refreshStats(); }, [activeTab]);

  const handleSaveKb = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingKb) {
      setKnowledgeBase(knowledgeBase.map(k => k.id === editingKb.id ? { ...kbForm, id: editingKb.id } : k));
    } else {
      setKnowledgeBase([...knowledgeBase, { ...kbForm, id: Date.now().toString() }]);
    }
    setShowKbForm(false);
    setEditingKb(null);
    setKbForm({ topic: '', content: '', link: '' });
  };

  const handleEditKb = (item: KnowledgeItem) => {
    setEditingKb(item);
    setKbForm({ topic: item.topic, content: item.content, link: item.link || '' });
    setShowKbForm(true);
  };

  const handleDeleteKb = (id: string) => {
    if (window.confirm(lang === 'TH' ? 'ยืนยันการลบ?' : 'Confirm delete?')) {
      setKnowledgeBase(knowledgeBase.filter(k => k.id !== id));
    }
  };

  // ✅ Save all config (GAS URL + Gemini Key)
  const handleSaveConfig = () => {
    localStorage.setItem('wgea_gas_url', gasUrl);
    localStorage.setItem('wgea_gemini_key', geminiKey);
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 3000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <div className="flex items-center justify-between border-b border-emerald-100 pb-4">
        <div>
          <h2 className="text-3xl font-black text-emerald-900 leading-tight">Analytics Dashboard</h2>
          <div className="flex gap-3 mt-4">
              <button onClick={() => setActiveTab('stats')} className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all ${activeTab === 'stats' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'}`}>Analytics</button>
              <button onClick={() => setActiveTab('kb')} className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all ${activeTab === 'kb' ? 'bg-amber-500 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'}`}>Knowledge Base</button>
              <button onClick={() => setActiveTab('config')} className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all ${activeTab === 'config' ? 'bg-slate-700 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'}`}>Settings</button>
          </div>
        </div>
        <button onClick={refreshStats} disabled={isRefreshing} className="w-10 h-10 rounded-full bg-white border-2 border-emerald-100 text-emerald-600 flex items-center justify-center hover:bg-emerald-50 shadow-sm transition-all">
            <i className={`fa-solid fa-arrows-rotate ${isRefreshing ? 'animate-spin' : ''}`}></i>
        </button>
      </div>

      {activeTab === 'stats' && (
        <div className="space-y-8">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Views', val: stats.pageViews, color: 'emerald', icon: 'fa-eye' },
                    { label: 'AI Inquiries', val: stats.aiInteractions, color: 'blue', icon: 'fa-robot' },
                    { label: 'Content Clicks', val: stats.contentPopularity.reduce((a,b)=>a+b.count, 0), color: 'amber', icon: 'fa-arrow-pointer' },
                    { label: 'Active Staff', val: stats.activeUsers, color: 'purple', icon: 'fa-users' }
                ].map((m, i) => (
                    <div key={i} className="bg-white p-6 rounded-[2rem] shadow-xl border border-slate-50 relative group">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{m.label}</span>
                        <div className={`text-3xl font-black text-${m.color}-900`}>{m.val.toLocaleString()}</div>
                        <i className={`fa-solid ${m.icon} absolute top-6 right-6 text-${m.color}-500 opacity-20 group-hover:opacity-100 transition-all text-xl`}></i>
                    </div>
                ))}
             </div>

             <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-emerald-50">
                 <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-sm font-black text-emerald-900 uppercase tracking-widest">Most Popular Content</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Which project/video/image gets the most attention?</p>
                    </div>
                    <div className="flex gap-3">
                        {Object.entries(TYPE_COLORS).map(([type, color]) => (
                            <div key={type} className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></span>
                                <span className="text-[9px] font-black uppercase text-slate-400">{type}</span>
                            </div>
                        ))}
                    </div>
                 </div>
                 
                 <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart layout="vertical" data={stats.contentPopularity} margin={{ left: 40, right: 40 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                            <XAxis type="number" hide />
                            <YAxis 
                                type="category" 
                                dataKey="name" 
                                fontSize={11} 
                                width={150} 
                                axisLine={false} 
                                tickLine={false}
                                tick={{ fill: '#064e3b' }}
                            />
                            <Tooltip 
                                contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                                cursor={{ fill: '#f8fafc' }}
                            />
                            <Bar dataKey="count" radius={[0, 10, 10, 0]} barSize={35}>
                                {stats.contentPopularity.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={TYPE_COLORS[entry.type] || '#cbd5e1'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                 </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-50 h-[350px]">
                    <h3 className="text-xs font-black text-emerald-900 uppercase tracking-widest mb-6 text-center">Interactions by Category</h3>
                    <ResponsiveContainer width="100%" height="80%">
                        <PieChart>
                            <Pie 
                                data={Object.entries(stats.categoryInteractions).map(([name, value]) => ({ name, value }))} 
                                cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={8} dataKey="value"
                            >
                                {Object.entries(stats.categoryInteractions).map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                            <Legend wrapperStyle={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                
                <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl text-white">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-cyan-400 border border-cyan-500/30">
                            <i className="fa-solid fa-microchip"></i>
                        </div>
                        <h4 className="text-sm font-black uppercase tracking-widest">Real-time Connection</h4>
                    </div>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl">
                            <span className="text-xs font-bold text-slate-400">Sheet Backend URL</span>
                            <span className={`text-xs font-black flex items-center gap-2 ${gasUrl ? 'text-emerald-400' : 'text-rose-400'}`}>
                                <span className={`w-2 h-2 rounded-full ${gasUrl ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span> 
                                {gasUrl ? 'CONNECTED' : 'NOT SET'}
                            </span>
                        </div>
                        <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl">
                            <span className="text-xs font-bold text-slate-400">Gemini AI</span>
                            <span className={`text-xs font-black flex items-center gap-2 ${geminiKey ? 'text-emerald-400' : 'text-amber-400'}`}>
                                <span className={`w-2 h-2 rounded-full ${geminiKey ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span> 
                                {geminiKey ? 'API KEY SET' : 'NOT CONFIGURED'}
                            </span>
                        </div>
                        <p className="text-[10px] text-slate-500 italic mt-4">Configure both Backend URL and Gemini API Key in the Settings tab for full functionality.</p>
                    </div>
                </div>
             </div>
        </div>
      )}

      {/* Knowledge Base Tab */}
      {activeTab === 'kb' && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl">
             <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-sm font-black text-emerald-900 uppercase tracking-widest">Knowledge Base Management</h3>
                    <p className="text-[10px] text-slate-400 font-bold mt-1">
                        {lang === 'TH' ? 'ข้อมูลที่เพิ่มที่นี่จะถูกใช้โดย AI Chatbot ในการตอบคำถาม' : 'Data added here will be used by AI Chatbot to answer questions'}
                    </p>
                </div>
                <button onClick={() => { setEditingKb(null); setKbForm({ topic: '', content: '', link: '' }); setShowKbForm(true); }} className="bg-amber-500 text-white px-6 py-2 rounded-xl font-black text-[10px] shadow-lg">ADD NEW POINT</button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {knowledgeBase.map(item => (
                    <div key={item.id} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 hover:border-amber-400 transition-all group relative">
                        <h4 className="font-black text-emerald-900 text-sm mb-2">{item.topic}</h4>
                        <p className="text-xs text-slate-500 line-clamp-2">{item.content}</p>
                        {item.link && (
                            <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-500 font-bold mt-2 inline-block hover:underline">
                                <i className="fa-solid fa-link mr-1"></i>{item.link}
                            </a>
                        )}
                        {isAdmin && (
                            <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleEditKb(item)} className="w-6 h-6 bg-amber-500 text-white rounded-lg flex items-center justify-center text-[8px]"><i className="fa-solid fa-pen"></i></button>
                                <button onClick={() => handleDeleteKb(item.id)} className="w-6 h-6 bg-rose-500 text-white rounded-lg flex items-center justify-center text-[8px]"><i className="fa-solid fa-trash"></i></button>
                            </div>
                        )}
                    </div>
                ))}
                {knowledgeBase.length === 0 && (
                    <div className="col-span-2 text-center py-12 text-slate-400">
                        <i className="fa-solid fa-brain text-4xl mb-4 block opacity-30"></i>
                        <p className="text-sm font-bold">{lang === 'TH' ? 'ยังไม่มีข้อมูลในฐานความรู้' : 'No knowledge base entries yet'}</p>
                        <p className="text-xs mt-1">{lang === 'TH' ? 'เพิ่มข้อมูลเพื่อให้ AI ตอบคำถามได้แม่นยำยิ่งขึ้น' : 'Add entries to improve AI responses'}</p>
                    </div>
                )}
             </div>
        </div>
      )}

      {/* ✅ Settings Tab - Fixed with Gemini API Key */}
      {activeTab === 'config' && (
        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-emerald-50 space-y-8">
            {/* Backend URL */}
            <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                    <i className="fa-solid fa-database text-emerald-500 mr-2"></i>
                    Backend Script URL (Google Apps Script)
                </label>
                <input 
                    type="text" 
                    value={gasUrl} 
                    onChange={e => setGasUrl(e.target.value)} 
                    placeholder="https://script.google.com/macros/s/xxxx/exec"
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 text-xs font-black outline-none focus:border-emerald-500 focus:bg-white transition-all" 
                />
                <p className="text-[9px] text-slate-400 px-1">
                    {lang === 'TH' 
                        ? '📌 URL ของ Web App ที่ Deploy จาก Google Apps Script (ดูไฟล์ backend_gas.gs)' 
                        : '📌 Web App URL from Google Apps Script deployment (see backend_gas.gs file)'}
                </p>
            </div>

            {/* ✅ Gemini API Key */}
            <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                    <i className="fa-solid fa-robot text-blue-500 mr-2"></i>
                    Gemini API Key (AI Chatbot)
                </label>
                <input 
                    type="password" 
                    value={geminiKey} 
                    onChange={e => setGeminiKey(e.target.value)} 
                    placeholder="AIzaSy..."
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 text-xs font-black outline-none focus:border-blue-500 focus:bg-white transition-all" 
                />
                <p className="text-[9px] text-slate-400 px-1">
                    {lang === 'TH' 
                        ? '📌 รับ API Key ฟรีได้ที่ https://aistudio.google.com/apikey → ใช้สำหรับ AI Chatbot' 
                        : '📌 Get free API Key at https://aistudio.google.com/apikey → Used for AI Chatbot'}
                </p>
            </div>

            {/* Save + Publish Buttons */}
            <div className="flex flex-col sm:flex-row justify-end gap-4 pt-4 border-t border-slate-100">
                <button 
                    onClick={handleSaveConfig} 
                    className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] shadow-xl flex items-center gap-3 uppercase tracking-widest active:scale-95 transition-all"
                >
                    <i className="fa-solid fa-floppy-disk"></i> 
                    {lang === 'TH' ? 'บันทึกการตั้งค่า' : 'Save Settings'}
                </button>
                <button 
                    onClick={onPublish} 
                    disabled={isSyncing} 
                    className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] shadow-xl flex items-center gap-3 uppercase tracking-widest active:scale-95 transition-all disabled:opacity-50"
                >
                    {isSyncing ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-cloud-arrow-up"></i>} 
                    {lang === 'TH' ? 'เผยแพร่ข้อมูลทั้งหมด' : 'Publish All Data'}
                </button>
            </div>

            {/* Save confirmation */}
            {configSaved && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 animate-in fade-in duration-300">
                    <i className="fa-solid fa-check-circle text-emerald-500 text-xl"></i>
                    <span className="text-sm font-bold text-emerald-700">
                        {lang === 'TH' ? 'บันทึกการตั้งค่าเรียบร้อย!' : 'Settings saved successfully!'}
                    </span>
                </div>
            )}
        </div>
      )}

      {/* KB Form Modal */}
      {showKbForm && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl border border-amber-200">
                <h3 className="text-xl font-black text-emerald-900 mb-6 uppercase tracking-tight">
                    {editingKb ? (lang === 'TH' ? 'แก้ไขฐานความรู้' : 'Edit Knowledge') : (lang === 'TH' ? 'เพิ่มฐานความรู้' : 'Add Knowledge')}
                </h3>
                <form onSubmit={handleSaveKb} className="space-y-4">
                    <input required type="text" value={kbForm.topic} onChange={e => setKbForm({...kbForm, topic: e.target.value})} placeholder={lang === 'TH' ? 'หัวข้อ / คำสำคัญ' : 'Topic / Keywords'} className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-amber-400" />
                    <textarea required value={kbForm.content} onChange={e => setKbForm({...kbForm, content: e.target.value})} placeholder={lang === 'TH' ? 'เนื้อหาที่ AI จะใช้ตอบ...' : 'Content for AI to reference...'} className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 h-32 text-xs font-bold outline-none focus:border-amber-400 resize-none" />
                    <input type="url" value={kbForm.link} onChange={e => setKbForm({...kbForm, link: e.target.value})} placeholder={lang === 'TH' ? 'ลิงก์อ้างอิง (ถ้ามี)' : 'Reference URL (optional)'} className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-blue-400" />
                    <div className="flex gap-4 pt-4">
                        <button type="button" onClick={() => { setShowKbForm(false); setEditingKb(null); }} className="flex-1 py-4 text-emerald-600 font-black text-xs">CANCEL</button>
                        <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white font-black rounded-2xl text-xs shadow-xl border-b-4 border-emerald-800">SAVE</button>
                    </div>
                </form>
            </div>
          </div>
      )}
    </div>
  );
};

export default ManagementView;
