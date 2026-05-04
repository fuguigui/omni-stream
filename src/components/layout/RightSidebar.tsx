import React, { useState } from 'react';
import { Plus, ChevronDown } from 'lucide-react';
import { LayerItem } from '../ui/LayerItem';

export const RightSidebar = () => {
  const [opacity, setOpacity] = useState(100);
  const [activeLayer, setActiveLayer] = useState('cam-main');

  return (
    <aside className="w-72 border-l border-white/5 bg-[#121212] p-5 flex flex-col gap-8 shrink-0">
      <div className="flex bg-black/40 p-1.5 rounded-xl border border-white/5">
        <button className="flex-1 py-2 text-xs font-bold bg-[#262626] text-white rounded-lg shadow-sm">Layers</button>
        <button className="flex-1 py-2 text-xs font-bold text-gray-500 hover:text-gray-300">Properties</button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-5">
          <span className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold">Workspace 1</span>
          <button className="p-1 hover:bg-white/5 rounded-md"><Plus size={14} className="text-gray-500" /></button>
        </div>
        
        <div className="space-y-3">
          <div onClick={() => setActiveLayer('pip')}>
            <LayerItem label="Overlay PIP" image="image_aa1178.jpg" active={activeLayer === 'pip'} />
          </div>
          <div onClick={() => setActiveLayer('cam-main')}>
            <LayerItem label="Main Studio Cam" active={activeLayer === 'cam-main'} />
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-white/5 space-y-6">
        <div className="space-y-4">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-gray-400">Opacity</span>
            <span className="text-white">{opacity}%</span>
          </div>
          <input 
            type="range" 
            className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-blue-600" 
            value={opacity} 
            onChange={(e) => setOpacity(parseInt(e.target.value))} 
          />
        </div>

        <div className="space-y-3">
          <span className="text-xs font-medium text-gray-400">Blend Mode</span>
          <button className="w-full flex items-center justify-between px-4 py-3 bg-[#1A1A1A] border border-white/5 rounded-xl text-xs hover:border-white/10">
            Normal <ChevronDown size={14} className="text-gray-600" />
          </button>
        </div>
      </div>
    </aside>
  );
};
