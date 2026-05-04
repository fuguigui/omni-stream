import React, { useState } from 'react';
import { 
  Play, 
  Settings, 
  Volume2, 
  Search, 
  Video, 
  Monitor, 
  Layers, 
  Mic, 
  Plus, 
  MousePointer2, 
  Crop, 
  Type, 
  ChevronDown, 
  Wand2
} from 'lucide-react';

const VideoEditor = () => {
  const [opacity, setOpacity] = useState(100);

  return (
    <div className="flex flex-col h-screen bg-[#121212] text-gray-300 font-sans overflow-hidden">
      
      {/* --- Top Navigation --- */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-[#1a1a1a]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs">?</div>
          <div>
            <h1 className="text-sm font-semibold flex items-center gap-1 leading-none">
              Workspace Project <ChevronDown size={14} />
            </h1>
            <p className="text-[10px] text-gray-500">Multi-video composition</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-black/20 p-1 rounded-lg">
          <button className="p-1.5 hover:bg-white/5 rounded"><MousePointer2 size={16} /></button>
          <button className="p-1.5 hover:bg-white/5 rounded"><Crop size={16} /></button>
          <div className="w-[1px] h-4 bg-white/10 mx-1" />
          <button className="p-1.5 hover:bg-white/5 rounded"><Play size={16} fill="currentColor" /></button>
          <button className="p-1.5 hover:bg-white/5 rounded"><Type size={16} /></button>
          <div className="w-[1px] h-4 bg-white/10 mx-1" />
          <button className="flex items-center gap-1 text-xs px-2 py-1 hover:bg-white/5 rounded">
            100% <ChevronDown size={12} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            <div className="w-7 h-7 rounded-full border-2 border-[#1a1a1a] bg-blue-500" />
            <div className="w-7 h-7 rounded-full border-2 border-[#1a1a1a] bg-purple-500" />
          </div>
          <button className="bg-white text-black px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-200">
            Share
          </button>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        
        {/* --- Left Sidebar: Sources --- */}
        <aside className="w-64 border-right border-white/10 flex flex-col bg-[#161616]">
          <div className="p-4">
            <div className="flex gap-4 mb-6 border-b border-white/5 pb-2 text-sm">
              <button className="text-white border-b-2 border-white pb-2 font-medium">Sources</button>
              <button className="text-gray-500 pb-2">Library</button>
            </div>
            
            <div className="space-y-2">
              <SourceItem icon={<Video size={16}/>} label="Main Camera A" />
              <SourceItem icon={<Monitor size={16}/>} label="Screen Share 1" />
              <SourceItem icon={<Layers size={16}/>} label="B-Roll Footage" active />
              <SourceItem icon={<Mic size={16}/>} label="Audio Track 1" />
            </div>
          </div>
          
          <div className="mt-auto p-4 border-t border-white/5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
              <input 
                type="text" 
                placeholder="Search sources..." 
                className="w-full bg-black/40 border border-white/10 rounded-md py-1.5 pl-9 pr-3 text-xs outline-none focus:border-white/20"
              />
            </div>
          </div>
        </aside>

        {/* --- Central Canvas Area --- */}
        <section className="flex-1 flex flex-col bg-black relative">
          <div className="flex-1 flex items-center justify-center p-12">
            <div className="relative aspect-video w-full max-w-4xl bg-[#c5b8ff] rounded-xl overflow-hidden shadow-2xl flex items-center justify-center">
              {/* Central Graphic Mockup */}
              <div className="w-1/3 aspect-square bg-white/20 rounded-[20%] relative overflow-hidden flex items-end">
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-full h-full bg-blue-600 rounded-lg transform rotate-45 translate-y-1/2 translate-x-1/2" />
                   <div className="w-full h-full bg-blue-400 opacity-50 rounded-lg transform rotate-45 translate-y-2/3 -translate-x-1/2" />
                </div>
              </div>

              {/* Picture-in-Picture Overlay */}
              <div className="absolute bottom-6 right-6 w-48 h-28 bg-gray-800 rounded-lg border-2 border-white/20 overflow-hidden shadow-xl">
                 <img src="https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=400" alt="pip" className="w-full h-full object-cover" />
              </div>

              {/* Floating Add Media Bar */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center bg-black/80 backdrop-blur-md rounded-xl p-1.5 border border-white/10 shadow-2xl">
                <button className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium hover:bg-white/10 rounded-lg">
                  <Plus size={14} /> Add Media
                </button>
                <div className="w-[1px] h-4 bg-white/20 mx-1" />
                <button className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400">
                  <Wand2 size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Timeline Control */}
          <div className="h-16 border-t border-white/10 bg-[#161616] flex items-center px-6 gap-6">
            <button className="w-10 h-10 flex items-center justify-center bg-white text-black rounded-full hover:bg-gray-200">
              <Play size={20} fill="currentColor" />
            </button>
            <div className="flex-1 space-y-1">
              <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                <span>00:01:24</span>
                <span>00:05:00</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-white/40 w-1/4 rounded-full" />
              </div>
            </div>
            <div className="flex items-center gap-4 text-gray-500">
              <Volume2 size={18} />
              <Settings size={18} />
            </div>
          </div>
        </section>

        {/* --- Right Sidebar: Properties --- */}
        <aside className="w-72 border-l border-white/10 bg-[#161616] p-4 flex flex-col gap-6">
          <div className="flex bg-black/40 p-1 rounded-lg">
            <button className="flex-1 py-1.5 text-xs font-medium bg-[#2a2a2a] text-white rounded-md">Layers</button>
            <button className="flex-1 py-1.5 text-xs font-medium text-gray-500">Properties</button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Workspace 1</span>
              <Plus size={14} className="text-gray-500" />
            </div>
            
            <div className="space-y-2">
              <LayerItem label="Overlay PIP" />
              <LayerItem label="Main Studio Cam" selected />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/5">
            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <span>Opacity</span>
                <span className="text-gray-500">{opacity}%</span>
              </div>
              <input 
                type="range" 
                className="w-full accent-blue-500" 
                value={opacity} 
                onChange={(e) => setOpacity(parseInt(e.target.value))} 
              />
            </div>

            <div className="space-y-2">
              <span className="text-xs">Blend Mode</span>
              <button className="w-full flex items-center justify-between px-3 py-2 bg-black/20 border border-white/5 rounded-md text-xs">
                Normal <ChevronDown size={14} className="text-gray-500" />
              </button>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
};

// Helper Components
const SourceItem = ({ icon, label, active = false }) => (
  <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${active ? 'bg-white/10 text-white shadow-inner' : 'hover:bg-white/5 text-gray-400'}`}>
    <span className={`${active ? 'text-white' : 'text-gray-600'}`}>{icon}</span>
    <span className="text-sm font-medium">{label}</span>
  </div>
);

const LayerItem = ({ label, selected = false }) => (
  <div className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer border ${selected ? 'bg-white/5 border-white/10' : 'border-transparent'}`}>
    <div className="w-10 h-6 bg-white/10 rounded flex items-center justify-center overflow-hidden">
        <div className="w-full h-full bg-gradient-to-br from-gray-600 to-gray-800" />
    </div>
    <span className={`text-xs font-medium ${selected ? 'text-white' : 'text-gray-500'}`}>{label}</span>
  </div>
);

export default VideoEditor;
