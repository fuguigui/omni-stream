import React, { useState } from 'react';
import { Video, Monitor, Layers, Mic, Search } from 'lucide-react';
import { NavItem } from '../ui/NavItem';

export const LeftSidebar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeId, setActiveId] = useState('b-roll');

  const sources = [
    { id: 'cam-a', icon: <Video size={18}/>, label: "Main Camera A" },
    { id: 'screen-1', icon: <Monitor size={18}/>, label: "Screen Share 1" },
    { id: 'b-roll', icon: <Layers size={18}/>, label: "B-Roll Footage" },
    { id: 'audio-1', icon: <Mic size={18}/>, label: "Audio Track 1" },
  ];

  const filteredSources = sources.filter(s => 
    s.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside className="w-64 border-r border-white/5 bg-[#121212] flex flex-col shrink-0">
      <div className="p-4 flex-1">
        <div className="flex gap-6 mb-6 border-b border-white/5 pb-2 text-sm font-medium">
          <button className="text-white relative after:absolute after:bottom-[-9px] after:left-0 after:right-0 after:h-[2px] after:bg-white">Sources</button>
          <button className="text-gray-500 hover:text-gray-300">Library</button>
        </div>
        
        <nav className="space-y-1">
          {filteredSources.map((source) => (
            <div key={source.id} onClick={() => setActiveId(source.id)}>
              <NavItem 
                icon={source.icon} 
                label={source.label} 
                active={activeId === source.id} 
              />
            </div>
          ))}
        </nav>
      </div>
      
      <div className="p-4 border-t border-white/5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type="text" 
            placeholder="Search sources..." 
            className="w-full bg-[#1A1A1A] border border-white/5 rounded-xl py-2 pl-9 pr-3 text-xs outline-none focus:border-white/20 transition-all"
          />
        </div>
      </div>
    </aside>
  );
};
