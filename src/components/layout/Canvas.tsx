import React, { useEffect, useState } from 'react';
import { Play, Pause, Volume2, Settings } from 'lucide-react';

interface Track {
    id: string;
    label: string;
    startTime: number;
    duration: number;
    file?: File; // Added to store the actual file reference
    type?: 'video' | 'image' | 'audio';
}

interface CanvasProps {
    tracks: any[];
    setTracks: React.Dispatch<React.SetStateAction<any[]>>;
    sources: any[]; // We need access to the sources to find the file
}


export const Canvas = ({ tracks, setTracks, sources }: CanvasProps) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [masterTime, setMasterTime] = useState(0);
    const maxDuration = 300;

    useEffect(() => {
        let interval: any;
        if (isPlaying && masterTime < maxDuration) {
            interval = setInterval(() => setMasterTime((prev) => prev + 0.1), 100);
        }
        return () => clearInterval(interval);
    }, [isPlaying, masterTime]);

    // Inside Canvas.tsx
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();

        const sourceId = e.dataTransfer.getData("sourceId");
        if (!sourceId) return;

        // Find the source from the shared state
        const source = sources.find(s => s.id === sourceId);

        // Safety check: if there is no file (like in your initial mock data), 
        // we can't show real media.
        if (!source || !source.file) {
            console.error("No file object found for this source");
            return;
        }

        const newTrack = {
            id: Math.random().toString(36).substr(2, 9),
            label: source.label,
            type: source.type,
            // This creates a temporary internal URL (blob:http://...)
            url: URL.createObjectURL(source.file),
            startTime: masterTime,
            duration: 30,
            isDisplayed: true,
        };

        setTracks((prev: any) => [...prev, newTrack]);
    };

    const updateTrack = (id: string, updates: Partial<Track>) => {
        setTracks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <section
            className="flex-1 flex flex-col bg-black relative min-w-0"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
        >
            {/* 1. ACTUAL VISUAL CANVAS */}
            <div className="flex-[2] flex items-center justify-center p-4 relative overflow-hidden">
                <div className="relative aspect-video w-full max-w-4xl bg-[#111] rounded-2xl overflow-hidden shadow-2xl border border-white/5">

                    {/* Master Playhead Time Overlay */}
                    <div className="absolute top-4 left-4 bg-black/60 px-3 py-1 rounded-full text-[10px] font-mono backdrop-blur-md z-50 text-blue-400 border border-white/10">
                        {formatTime(masterTime)}
                    </div>

                    {/* Render Active Layers */}
                    {tracks.map((track) => {
                        const isVisible = masterTime >= track.startTime && masterTime <= (track.startTime + track.duration);

                        if (!isVisible) return null;

                        // If it's the PIP image we've been using
                        if (track.label === "Overlay PIP") {
                            return (
                                <img
                                    key={track.id}
                                    src="image_a6f6a1.jpg"
                                    className="absolute bottom-4 right-4 w-64 rounded-lg border border-white/20 shadow-2xl z-20 animate-in fade-in zoom-in duration-300"
                                    alt={track.label}
                                />
                            );
                        }

                        // Generic Media Rendering
                        return (
                            <div
                                key={track.id}
                                className="absolute inset-0 flex items-center justify-center bg-blue-500/10 border-2 border-blue-500/20"
                            >
                                <span className="text-xs font-bold text-blue-400 uppercase tracking-widest bg-black/40 px-4 py-2 rounded-lg">
                                    {track.label}
                                </span>
                            </div>
                        );
                    })}

                    {/* Empty State */}
                    {tracks.filter(t => masterTime >= t.startTime && masterTime <= (t.startTime + t.duration)).length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center text-white/10 font-bold italic select-none">
                            Black Frame (No Active Media)
                        </div>
                    )}
                </div>
            </div>

            {/* 2. TIMELINE FOOTER */}
            <footer className="flex-1 border-t border-white/5 bg-[#0F0F0F] flex flex-col select-none">
                <div className="h-12 border-b border-white/5 flex items-center px-4 gap-4 bg-[#141414]">
                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="w-9 h-9 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-all shadow-lg"
                    >
                        {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
                    </button>
                    <span className="text-sm font-mono text-blue-400 font-bold">{formatTime(masterTime)}</span>
                    <div className="flex-1" />
                    <Volume2 size={18} className="text-gray-500 hover:text-white cursor-pointer" />
                    <Settings size={18} className="text-gray-500 hover:text-white cursor-pointer" />
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {tracks.map((track) => {
                        const isActive = masterTime >= track.startTime && masterTime <= (track.startTime + track.duration);
                        const progress = isActive
                            ? ((masterTime - track.startTime) / track.duration) * 100
                            : masterTime > (track.startTime + track.duration) ? 100 : 0;

                        return (
                            <div key={track.id} className="grid grid-cols-[140px_1fr] gap-4 items-center group">
                                <div className="text-[11px] font-bold text-gray-500 truncate group-hover:text-gray-300 transition-colors">
                                    {track.label}
                                </div>

                                <div className="relative h-10 bg-white/[0.02] rounded-xl border border-white/[0.05]">
                                    <div
                                        className={`absolute h-full rounded-lg border flex items-center justify-between transition-all z-10 ${isActive ? 'bg-blue-600/30 border-blue-400' : 'bg-white/5 border-white/10'
                                            }`}
                                        style={{
                                            left: `${(track.startTime / maxDuration) * 100}%`,
                                            width: `${(track.duration / maxDuration) * 100}%`
                                        }}
                                    >
                                        <div className="w-2 h-full cursor-ew-resize hover:bg-white/20 rounded-l-lg relative">
                                            <input
                                                type="range" min="0" max={track.startTime + track.duration - 1}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                                                onChange={(e) => {
                                                    const val = parseInt(e.target.value);
                                                    const diff = track.startTime - val;
                                                    updateTrack(track.id, { startTime: val, duration: track.duration + diff });
                                                }}
                                            />
                                        </div>

                                        <div className="flex-1 h-full flex flex-col justify-center px-3 overflow-hidden pointer-events-none">
                                            <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden mb-1">
                                                <div className="h-full bg-white transition-all duration-100" style={{ width: `${progress}%` }} />
                                            </div>
                                            <span className="text-[9px] text-white/40 font-mono">{formatTime(track.duration)}s</span>
                                        </div>

                                        <div className="w-2 h-full cursor-ew-resize hover:bg-white/20 rounded-r-lg relative">
                                            <input
                                                type="range" min="1" max={maxDuration - track.startTime}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                                                onChange={(e) => updateTrack(track.id, { duration: parseInt(e.target.value) })}
                                            />
                                        </div>
                                    </div>

                                    <input
                                        type="range" min="0" max={maxDuration - track.duration} value={track.startTime}
                                        className="absolute inset-0 opacity-0 cursor-move z-0"
                                        onChange={(e) => updateTrack(track.id, { startTime: parseInt(e.target.value) })}
                                    />
                                </div>
                            </div>
                        )
                    })}
                </div>
            </footer>
        </section>
    );
};
