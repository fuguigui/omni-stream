import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, Settings } from 'lucide-react';

// Define the shape of a track
interface Track {
  id: string;
  label: string;
  startTime: number; // in seconds
  duration: number;  // in seconds
}

export const Canvas = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [masterTime, setMasterTime] = useState(0);
  const maxDuration = 300; // 5 minutes limit

  // Mock tracks - in a real app, these would come from your "Sources"
  const [tracks, setTracks] = useState<Track[]>([
    { id: '1', label: 'Main Video', startTime: 0, duration: 120 },
    { id: '2', label: 'Overlay PIP', startTime: 10, duration: 60 },
    { id: '3', label: 'B-Roll Clip', startTime: 45, duration: 30 },
  ]);

  // Master Clock Logic
  useEffect(() => {
    let interval: any;
    if (isPlaying && masterTime < maxDuration) {
      interval = setInterval(() => {
        setMasterTime((prev) => prev + 0.1); // Tick every 100ms
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, masterTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleOffsetChange = (id: string, newOffset: number) => {
    setTracks(tracks.map(t => t.id === id ? { ...t, startTime: newOffset } : t));
  };

  return (
    <section className="flex-1 flex flex-col bg-black relative min-w-0">
      {/* 1. Preview Area */}
      <div className="flex-[2] flex items-center justify-center p-4">
        <div className="relative aspect-video w-full max-w-4xl bg-[#B8B0FF] rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center">
          <div className="text-white font-mono text-4xl bg-black/20 p-4 rounded-xl backdrop-blur-md">
            {formatTime(masterTime)}
          </div>
          <img src="image_aa1178.jpg" alt="PIP" className="absolute bottom-4 right-4 w-40 rounded-lg border border-white/20" />
        </div>
      </div>

      {/* 2. Multi-Track Timeline Area */}
      <footer className="flex-1 border-t border-white/5 bg-[#121212] flex flex-col overflow-hidden">
        {/* Playback Toolbar */}
        <div className="h-12 border-b border-white/5 flex items-center px-4 gap-4 bg-[#181818]">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-8 h-8 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 active:scale-95 transition-all"
          >
            {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
          </button>
          <span className="text-xs font-mono text-blue-400">{formatTime(masterTime)}</span>
          <div className="flex-1" />
          <Volume2 size={16} className="text-gray-500" />
          <Settings size={16} className="text-gray-500" />
        </div>

        {/* Tracks List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {tracks.map((track) => {
            // Calculate if the track should be "active" based on master time
            const isActive = masterTime >= track.startTime && masterTime <= (track.startTime + track.duration);
            const progress = isActive 
              ? ((masterTime - track.startTime) / track.duration) * 100 
              : masterTime > (track.startTime + track.duration) ? 100 : 0;

            return (
              <div key={track.id} className="grid grid-cols-[120px_1fr] gap-4 items-center">
                <div className="text-[11px] font-bold text-gray-400 truncate">{track.label}</div>
                
                <div className="relative h-8 bg-white/5 rounded-lg border border-white/5 group">
                  {/* The Track Clip Box */}
                  <div 
                    className={`absolute h-full rounded-md border flex flex-col justify-center px-2 transition-colors ${
                      isActive ? 'bg-blue-600/40 border-blue-400' : 'bg-white/10 border-white/10'
                    }`}
                    style={{ 
                      left: `${(track.startTime / maxDuration) * 100}%`,
                      width: `${(track.duration / maxDuration) * 100}%`
                    }}
                  >
                    <div className="h-1 bg-white/20 w-full rounded-full overflow-hidden">
                      <div className="h-full bg-white transition-all" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  {/* Offset Adjuster (Invisible Input) */}
                  <input 
                    type="range"
                    min="0"
                    max={maxDuration - track.duration}
                    value={track.startTime}
                    onChange={(e) => handleOffsetChange(track.id, parseInt(e.target.value))}
                    className="absolute inset-0 opacity-0 cursor-ew-resize"
                  />
                  
                  {/* Tooltip for Start Point */}
                  <div className="absolute -top-6 left-0 text-[10px] text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    Starts at: {formatTime(track.startTime)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </footer>
    </section>
  );
};
