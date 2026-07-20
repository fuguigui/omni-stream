import { useState } from 'react';
import { ChevronDown, LogOut, Settings, Play, MousePointer2, Crop, Type } from 'lucide-react';

const ACTIVE_VIEWERS = [
  { id: 1, name: 'Alice', avatar: 'https://i.pravatar.cc/100?u=1' },
  { id: 2, name: 'Bob', avatar: 'https://i.pravatar.cc/100?u=2' },
];

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [shareStatus, setShareStatus] = useState('Share');

  const handleShare = async () => {
    const url = `${window.location.origin}/watch/${Math.random().toString(36).substr(2, 9)}`;
    await navigator.clipboard.writeText(url);
    setShareStatus('Link Copied!');
    setTimeout(() => setShareStatus('Share'), 2000);
  };

  return (
    <header className="h-14 border-b border-white/5 bg-[#141414] flex items-center justify-between px-4 shrink-0 relative z-50">
      <div className="flex items-center gap-3">
        {/* <img src="https://i.pravatar.cc/100?u=me" className="w-8 h-8 rounded-full border border-white/10" alt="User" />
        <div className="relative">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-left">
            <h1 className="text-sm font-semibold flex items-center gap-1">
              Workspace Project <ChevronDown size={14} className={isMenuOpen ? 'rotate-180' : ''} />
            </h1>
            <p className="text-[10px] text-gray-500 uppercase">Multi-video composition</p>
          </button>
          
          {isMenuOpen && (
            <div className="absolute top-10 left-0 w-56 bg-[#1A1A1A] border border-white/10 rounded-xl p-2 shadow-2xl">
              <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-white/5 rounded-lg"><Settings size={14}/> Settings</button>
              <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-400/5 rounded-lg"><LogOut size={14}/> Exit Project</button>
            </div>
          )}
        </div> */}
      </div>

      <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
        <button className="p-2 hover:bg-white/5 rounded-lg"><MousePointer2 size={16} /></button>
        {/* <button className="p-2 hover:bg-white/5 rounded-lg"><Crop size={16} /></button>
        <div className="w-px h-4 bg-white/10 mx-1" />
        <button className="p-2 hover:bg-white/5 rounded-lg"><Play size={16} fill="currentColor" /></button>
        <button className="p-2 hover:bg-white/5 rounded-lg"><Type size={16} /></button> */}
      </div>

      <div className="flex items-center gap-4">
        {/* <div className="flex -space-x-2">
          {ACTIVE_VIEWERS.slice(0, 2).map(v => (
            <img key={v.id} src={v.avatar} className="w-7 h-7 rounded-full border-2 border-[#141414]" alt={v.name} />
          ))}
        </div> */}
        {/* <button 
          onClick={handleShare}
          className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${
            shareStatus === 'Link Copied!' ? 'bg-green-600 text-white' : 'bg-white text-black'
          }`}
        >
          {shareStatus}
        </button> */}
      </div>
    </header>
  );
};
