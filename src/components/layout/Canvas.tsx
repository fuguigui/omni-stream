import React, { useState, useEffect } from 'react';
import { Play, Pause, Plus, Sparkles, Volume2, Settings } from 'lucide-react';

export const Canvas = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(28); // Percentage

  // Simple playback simulation
  useEffect(() => {
    let interval: any;
    if (isPlaying && progress < 100) {
      interval = setInterval(() => setProgress(p => p + 0.1), 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, progress]);

  return (
    <section className="flex-1 flex flex-col bg-black relative min-w-0">
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="relative aspect-video w-full max-w-5xl bg-[#B8B0FF] rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center">
          {/* Main Content Mockup */}
          <div className="w-[30%] aspect-square bg-white/20 rounded-[40px] flex items-center justify-center shadow-inner">
             <div className="w-1/2 h-1/2 bg-[#3B44FF] rounded-2xl rotate-45 shadow-lg" />
          </div>

          {/* Picture-in-Picture */}
          <div className="absolute bottom-6 right-6 w-56 h-32 bg-gray-900 rounded-xl border border-white/20 overflow-hidden shadow-2xl">
             <img src="image_aa1178.jpg" alt="PIP View" className="w-full h-full object-cover" />
          </div>

          {/* Floating Controls */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center bg-[#1A1A1A]/90 backdrop-blur-xl rounded-2xl p-2 border border-white/10 shadow-2xl">
            <button className="flex items-center gap-2 px-4 py-2 text-xs font-bold hover:bg-white/10 rounded-xl transition-colors">
              <Plus size={16} /> Add Media
            </button>
            <div className="w-px h-5 bg-white/10 mx-2" />
            <button className="p-2 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-colors">
              <Sparkles size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Footer Timeline */}
      <footer className="h-20 border-t border-white/5 bg-[#121212] flex items-center px-8 gap-8">
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-12 h-12 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 active:scale-95 transition-all"
        >
          {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
        </button>
        
        <div className="flex-1 group cursor-pointer">
          <div className="flex justify-between text-[11px] text-gray-500 font-mono mb-2">
            <span>00:01:{Math.floor(progress)}</span>
            <span>00:05:00</span>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full relative">
            <div 
              className="absolute h-full bg-blue-500 rounded-full transition-all duration-100" 
              style={{ width: `${progress}%` }} 
            />
          </div>
        </div>

        <div className="flex items-center gap-5 text-gray-500">
          <Volume2 size={20} className="hover:text-white transition-colors cursor-pointer" />
          <Settings size={20} className="hover:text-white transition-colors cursor-pointer" />
        </div>
      </footer>
    </section>
  );
};
