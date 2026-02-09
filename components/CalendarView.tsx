
import React, { useState, useMemo } from 'react';
import { Language, CalendarEvent } from '../types';
import { translations } from '../translations';

interface CalendarViewProps {
  lang: Language;
  events: CalendarEvent[];
  isAdmin: boolean;
  onAddEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ lang, events, isAdmin, onAddEvent, onDeleteEvent }) => {
  const t = translations[lang];
  const now = new Date();
  
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewYear, setViewYear] = useState(now.getFullYear());

  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    time: '',
    type: 'meeting' as 'start' | 'visit' | 'deadline' | 'meeting',
    featured: false,
    link: '',
    daysInput: '' // เก็บค่าวันที่แบบ 1,2,3 or 5-10
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const monthNames = useMemo(() => lang === 'TH' 
    ? ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"]
    : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  , [lang]);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const calendarDays = Array.from({ length: 42 }, (_, i) => {
    const dayNum = i - firstDayOfMonth + 1;
    return dayNum > 0 && dayNum <= daysInMonth ? dayNum : null;
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11); setViewYear(prev => prev - 1);
    } else {
      setViewMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0); setViewYear(prev => prev + 1);
    } else {
      setViewMonth(prev => prev + 1);
    }
  };

  const handleDayClick = (dayNum: number | null) => {
    if (!dayNum) return;
    const dayEvents = events.filter(e => e.days.includes(dayNum) && e.month === viewMonth && e.year === viewYear);
    setSelectedDay(dayNum);

    if (dayEvents.length > 0) {
      setShowViewModal(true);
    } else if (isAdmin) {
      setFormData({ title: '', location: '', time: '', type: 'meeting', featured: false, link: '', daysInput: dayNum.toString() });
      setShowAddModal(true);
    }
  };

  const openAddFromView = () => {
    setShowViewModal(false);
    setFormData({ title: '', location: '', time: '', type: 'meeting', featured: false, link: '', daysInput: selectedDay?.toString() || '' });
    setShowAddModal(true);
  };

  const parseDays = (input: string): number[] => {
    const result: number[] = [];
    const parts = input.split(',').map(p => p.trim());
    parts.forEach(p => {
      if (p.includes('-')) {
        const [start, end] = p.split('-').map(Number);
        if (!isNaN(start) && !isNaN(end)) {
          for (let i = Math.min(start, end); i <= Math.max(start, end); i++) {
            if (i > 0 && i <= daysInMonth) result.push(i);
          }
        }
      } else {
        const val = Number(p);
        if (!isNaN(val) && val > 0 && val <= daysInMonth) result.push(val);
      }
    });
    return Array.from(new Set(result)).sort((a, b) => a - b);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const days = parseDays(formData.daysInput);
    if (days.length === 0) return;
    
    const newEvent: CalendarEvent = {
        id: Date.now().toString(),
        days: days,
        month: viewMonth,
        year: viewYear,
        title: formData.title,
        location: formData.location,
        time: formData.time,
        type: formData.type,
        featured: formData.featured,
        link: formData.link
    };
    onAddEvent(newEvent);
    setShowAddModal(false);
  };

  const viewEvents = selectedDay ? events.filter(e => e.days.includes(selectedDay) && e.month === viewMonth && e.year === viewYear) : [];
  
  const handleSearchSelect = (event: CalendarEvent) => {
      setViewMonth(event.month);
      setViewYear(event.year);
      setSelectedDay(event.days[0]);
      setSearchTerm('');
      setIsSearchFocused(false);
      setShowViewModal(true);
  };

  const availableYears = Array.from({ length: 10 }, (_, i) => now.getFullYear() + i);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 text-xl border border-amber-200 shadow-sm shrink-0">
            <i className="fa-solid fa-calendar-days"></i>
            </div>
            <div>
            <h2 className="text-2xl font-black text-emerald-900 leading-none">{t.calTitle}</h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {monthNames[viewMonth]} {viewYear} 
              {isAdmin 
                ? <span className="text-amber-600 font-bold ml-2 hidden sm:inline">(คลิกวันเพื่อจัดตารางหลายวันได้ เช่น 1-5 หรือ 1,3,5)</span>
                : <span className="text-emerald-600 font-bold ml-2 hidden sm:inline">(คลิกแถบสีเพื่อดูรายละเอียด)</span>
              }
            </p>
            </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
             <div className="relative flex-1 md:w-64 z-20">
                <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
                <input 
                    type="text" 
                    placeholder={lang === 'TH' ? 'ค้นหากิจกรรม...' : 'Search events...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                    className="w-full bg-white border border-emerald-100 rounded-xl py-2 pl-9 pr-3 text-xs font-bold focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 shadow-sm transition-all"
                />
             </div>

             <div className="flex gap-2 shrink-0">
                 <button onClick={handlePrevMonth} className="w-8 h-8 rounded-full bg-white border border-emerald-200 text-emerald-600 hover:bg-emerald-50 flex items-center justify-center transition-colors"><i className="fa-solid fa-chevron-left text-xs"></i></button>
                 <div className="flex gap-1 items-center bg-white border border-emerald-100 rounded-xl px-2">
                    <select value={viewMonth} onChange={(e) => setViewMonth(parseInt(e.target.value))} className="bg-transparent text-[10px] font-black uppercase text-emerald-800 outline-none">
                        {monthNames.map((name, i) => <option key={i} value={i}>{name}</option>)}
                    </select>
                    <select value={viewYear} onChange={(e) => setViewYear(parseInt(e.target.value))} className="bg-transparent text-[10px] font-black text-emerald-800 outline-none">
                        {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                 </div>
                 <button onClick={handleNextMonth} className="w-8 h-8 rounded-full bg-white border border-emerald-200 text-emerald-600 hover:bg-emerald-50 flex items-center justify-center transition-colors"><i className="fa-solid fa-chevron-right text-xs"></i></button>
            </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-emerald-100 shadow-xl overflow-hidden p-4 md:p-6">
        <div className="overflow-x-auto custom-scrollbar pb-4">
            <div className="min-w-[800px] md:min-w-0">
                <div className="grid grid-cols-7 gap-2 mb-4 text-center">
                    {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
                        <div key={day} className="text-[10px] font-black text-amber-600 uppercase tracking-widest">{day}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-x-0.5 gap-y-2 min-h-[500px]">
                    {calendarDays.map((dayNum, i) => {
                        const dayEvents = dayNum ? events.filter(e => e.days.includes(dayNum) && e.month === viewMonth && e.year === viewYear) : [];
                        const isToday = dayNum === now.getDate() && viewMonth === now.getMonth() && viewYear === now.getFullYear();
                        
                        return (
                            <div 
                                key={i} 
                                onClick={() => handleDayClick(dayNum)}
                                className={`rounded-xl border border-slate-50 p-1.5 relative group transition-all min-h-[110px] flex flex-col gap-1 
                                    ${dayNum ? 'cursor-pointer hover:bg-slate-50/50' : 'opacity-0 pointer-events-none'}
                                    ${isToday ? 'bg-amber-50/30' : 'bg-white'}
                                `}
                            >
                                <span className={`text-[10px] font-black mb-1 ${isToday ? 'text-amber-600' : 'text-slate-400'}`}>{dayNum}</span>
                                
                                {dayEvents.map(event => {
                                    // Spanning logic: check adjacent days
                                    const hasPrev = dayNum && event.days.includes(dayNum - 1);
                                    const hasNext = dayNum && event.days.includes(dayNum + 1);
                                    const isFirst = !hasPrev;
                                    const isLast = !hasNext;
                                    const isMiddle = hasPrev && hasNext;

                                    return (
                                        <div 
                                            key={event.id} 
                                            className={`p-1.5 text-[9px] shadow-sm relative group/event flex flex-col overflow-hidden transition-all h-10 justify-center
                                            ${isFirst ? 'rounded-l-lg' : '-ml-1 border-l-0'} 
                                            ${isLast ? 'rounded-r-lg' : '-mr-1 border-r-0'}
                                            ${!isFirst && !isLast ? 'rounded-none' : ''}
                                            ${event.type === 'start' ? 'bg-emerald-500 text-white border-emerald-600' :
                                              event.type === 'deadline' ? 'bg-rose-500 text-white border-rose-600' :
                                              event.type === 'visit' ? 'bg-amber-500 text-white border-amber-600' :
                                              'bg-blue-500 text-white border-blue-600'}
                                            `}
                                        >
                                            <div className={`font-black leading-none truncate ${!isFirst ? 'invisible md:visible opacity-0' : 'opacity-100'}`}>
                                                {isFirst && event.featured && <i className="fa-solid fa-star text-[7px] text-amber-300 mr-1"></i>}
                                                {isFirst ? event.title : '...'}
                                            </div>
                                            {isFirst && (
                                              <div className="text-[7px] opacity-80 mt-1 font-bold truncate">
                                                {event.time}
                                              </div>
                                            )}
                                            
                                            {isAdmin && isFirst && (
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); onDeleteEvent(event.id); }}
                                                    className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-black/20 text-white rounded-full flex items-center justify-center opacity-0 group-hover/event:opacity-100 hover:bg-rose-600 z-10"
                                                >
                                                    <i className="fa-solid fa-xmark text-[7px]"></i>
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
      </div>

       {showAddModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-xl animate-in fade-in zoom-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2rem] p-8 shadow-2xl border border-amber-200 relative overflow-hidden">
            <h3 className="text-xl font-black text-emerald-900 mb-6">{t.addEvent} : {monthNames[viewMonth]} {viewYear}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">เลือกวันที่ (เช่น 1,2,5 หรือ 10-15)</label>
                <input required type="text" value={formData.daysInput} onChange={e => setFormData({...formData, daysInput: e.target.value})}
                    placeholder="e.g. 1-5, 10, 15"
                    className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-black outline-none focus:border-amber-400 focus:bg-white transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.eventTitle}</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-amber-400" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.eventTime}</label>
                    <input required type="text" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})}
                        placeholder="09:00 AM"
                        className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-amber-400" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.eventType}</label>
                    <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}
                        className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none">
                        <option value="meeting">Meeting</option>
                        <option value="start">Audit Start</option>
                        <option value="visit">Site Visit</option>
                        <option value="deadline">Deadline</option>
                    </select>
                  </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.eventLocation}</label>
                <input required type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})}
                    className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none" />
              </div>
              <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <input type="checkbox" id="featuredToggle" checked={formData.featured}
                  onChange={e => setFormData({...formData, featured: e.target.checked})}
                  className="w-5 h-5 accent-emerald-600 rounded-lg cursor-pointer" />
                <label htmlFor="featuredToggle" className="text-xs font-bold text-emerald-900 cursor-pointer">
                  {lang === 'TH' ? 'แสดงที่หน้าแรก ( Featured )' : 'Show on Home Page'}
                </label>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 text-emerald-600 font-black text-xs">
                  {t.cancel}
                </button>
                <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white font-black rounded-2xl text-xs shadow-xl border-b-4 border-emerald-800">
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-0 shadow-2xl border border-amber-200 relative overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-emerald-600 p-6 shrink-0">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-black text-white">{lang === 'TH' ? 'รายละเอียดกิจกรรม' : 'Event Details'}</h3>
                        <p className="text-emerald-100 text-xs font-bold uppercase tracking-widest mt-1">
                            {selectedDay} {monthNames[viewMonth]} {viewYear}
                        </p>
                    </div>
                    <button onClick={() => setShowViewModal(false)} className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center backdrop-blur-md">
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>
            <div className="p-6 overflow-y-auto space-y-3 custom-scrollbar bg-slate-50 flex-1">
                {viewEvents.map(event => (
                    <div key={event.id} className="p-5 rounded-2xl bg-white border border-emerald-50 shadow-sm flex flex-col gap-3 relative overflow-hidden group">
                        <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                                event.type === 'start' ? 'bg-emerald-500' :
                                event.type === 'deadline' ? 'bg-rose-500' :
                                event.type === 'visit' ? 'bg-amber-500' :
                                'bg-blue-500'
                            }`}></div>
                        <div className="pl-2">
                            <h4 className="font-black text-emerald-900 text-base leading-tight mb-2">
                                {event.featured && <i className="fa-solid fa-star text-amber-500 mr-2"></i>}
                                {event.title}
                            </h4>
                            <div className="space-y-1.5 mb-4">
                                <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                                    <i className="fa-regular fa-clock text-amber-500"></i> {event.time}
                                </div>
                                <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                                    <i className="fa-solid fa-location-dot text-emerald-500"></i> {event.location}
                                </div>
                                <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                                    <i className="fa-solid fa-calendar-day text-blue-500"></i> {event.days.join(', ')} {monthNames[viewMonth]}
                                </div>
                            </div>
                            {isAdmin && (
                                <button onClick={() => onDeleteEvent(event.id)} className="w-full py-2 text-[9px] font-black text-rose-500 uppercase tracking-widest border border-rose-100 rounded-lg hover:bg-rose-50">
                                    <i className="fa-solid fa-trash mr-1"></i> DELETE
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            <div className="p-4 bg-white border-t border-emerald-50 flex gap-3 shrink-0">
                <button onClick={() => setShowViewModal(false)} className="flex-1 py-3 bg-slate-100 text-slate-500 font-black text-xs rounded-xl uppercase tracking-widest">
                  Close
                </button>
                {isAdmin && (
                   <button onClick={openAddFromView} className="flex-1 py-3 bg-emerald-600 text-white font-black text-xs rounded-xl shadow-lg border-b-4 border-emerald-800 active:scale-95">
                      Add New
                   </button>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
