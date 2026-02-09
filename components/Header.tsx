
import React from 'react';
import { Language } from '../types';

interface HeaderProps {
  lang: Language;
  title: string;
  subtitle: string;
  isAdmin: boolean;
  onSync?: () => void;
  isSyncing?: boolean;
  connectivity?: {
    gas: 'online' | 'error' | 'checking' | 'not_set';
    doc: 'online' | 'error' | 'checking' | 'not_set';
  };
}

const Header: React.FC<HeaderProps> = ({ 
  lang, isAdmin, onSync, isSyncing, connectivity
}) => {
  const handleRefresh = () => {
    window.location.reload();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]';
      case 'error': return 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]';
      case 'checking': return 'bg-amber-500 animate-pulse';
      default: return 'bg-slate-600';
    }
  };

  return (
    <header 
      className="relative px-4 md:px-8 flex items-center justify-between shadow-xl sticky top-0 z-50 overflow-visible border-b border-amber-500/30 h-[75px]"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(6, 78, 59, 0.98), rgba(2, 44, 34, 1)), url('https://www.transparenttextures.com/patterns/gold-scale.png')`,
        backgroundBlendMode: 'multiply'
      }}
    >
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-300 opacity-70"></div>

      {/* LEFT: Sync Button & Connectivity Icons */}
      <div className="hidden lg:flex w-64 items-center gap-4">
        {isAdmin && onSync && (
            <button
              onClick={onSync}
              disabled={isSyncing}
              className={`flex px-4 py-1.5 rounded-lg font-black text-[8px] uppercase tracking-widest items-center gap-2 transition-all shadow-md border ${
                 isSyncing 
                   ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-wait' 
                   : 'bg-gradient-to-br from-amber-400 to-amber-600 text-white border-amber-300/50 hover:brightness-110 active:scale-95'
              }`}
            >
               {isSyncing ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-cloud-arrow-up"></i>}
               <span>{lang === 'TH' ? 'เผยแพร่' : 'Publish'}</span>
            </button>
        )}
        
        {connectivity && (
          <div className="flex gap-3 px-3 py-1 bg-white/5 rounded-full border border-white/10 backdrop-blur-sm">
             <div className="flex items-center gap-1.5" title="GAS Status">
                <span className={`w-2 h-2 rounded-full ${getStatusColor(connectivity.gas)}`}></span>
                <span className="text-[7px] font-black text-white/50 uppercase tracking-tighter">GAS</span>
             </div>
             <div className="flex items-center gap-1.5" title="Knowledge Base Status">
                <span className={`w-2 h-2 rounded-full ${getStatusColor(connectivity.doc)}`}></span>
                <span className="text-[7px] font-black text-white/50 uppercase tracking-tighter">K-BASE</span>
             </div>
          </div>
        )}
      </div>

      {/* CENTER: BRANDING */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-4 md:gap-10 z-10">
         <div 
           onClick={handleRefresh}
           className="h-[48px] w-[48px] md:h-[54px] md:w-[54px] flex items-center justify-center p-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 shadow-inner group transition-all hover:scale-110 cursor-pointer"
         >
            <img src="https://img5.pic.in.th/file/secure-sv1/Logo-Intosai-WGEA---Edited.png" alt="Logo 1" className="w-full h-full object-contain filter brightness-110" />
         </div>
         
         <div className="flex flex-col items-center justify-center text-center">
            <h1 className="font-sans font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-amber-200 text-[14px] md:text-xl lg:text-2xl leading-none tracking-[0.2em] uppercase opacity-95">
                INTOSAI <span className="text-amber-400">WGEA</span>
            </h1>
            <div className="flex flex-col items-center mt-1.5 space-y-0.5">
                <p className="text-[7px] md:text-[9px] text-white font-black uppercase tracking-[0.3em] leading-none opacity-80 whitespace-nowrap">Working Group on</p>
                <p className="text-[7px] md:text-[9px] text-white font-black uppercase tracking-[0.3em] leading-none whitespace-nowrap">Environmental Auditing</p>
            </div>
         </div>

         <div 
           onClick={handleRefresh}
           className="h-[48px] w-[48px] md:h-[54px] md:w-[54px] flex items-center justify-center p-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 shadow-inner group transition-all hover:scale-110 cursor-pointer">
            <img src="https://img2.pic.in.th/306921ae-3951-4512-9555-581801c9c8fb.png" alt="Logo 2" className="w-full h-full object-contain filter brightness-110" />
         </div>
      </div>

      <div className="hidden lg:block w-64"></div>
    </header>
  );
};

export default Header;
