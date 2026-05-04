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

const VideoLayer = ({ src, isPlaying, startTime, masterTime, volume, isMuted }: any) => {
    const videoRef = React.useRef<HTMLVideoElement>(null);

    // 1. Handle Play/Pause
    useEffect(() => {
        if (!videoRef.current) return;

        if (isPlaying) {
            // When starting, ensure we are at the correct offset
            videoRef.current.currentTime = masterTime - startTime;
            videoRef.current.play().catch(() => { });
        } else {
            videoRef.current.pause();
        }
    }, [isPlaying]);

    // 2. Handle Volume/Mute
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.volume = volume;
            videoRef.current.muted = isMuted;
        }
    }, [volume, isMuted]);

    // 3. Optimized Sync Logic
    useEffect(() => {
        if (!videoRef.current) return;

        const targetTime = masterTime - startTime;
        const actualTime = videoRef.current.currentTime;
        const drift = Math.abs(actualTime - targetTime);

        // If playing, only snap if the drift is huge (over 0.5s)
        // If paused (scrubbing), snap immediately for responsiveness
        if (!isPlaying || drift > 0.5) {
            videoRef.current.currentTime = targetTime;
        }
    }, [masterTime, isPlaying, startTime]);

    return (
        <video
            ref={videoRef}
            src={src}
            className="absolute inset-0 w-full h-full object-contain z-10"
            playsInline
            disablePictureInPicture
        />
    );
};

export const Canvas = ({ tracks, setTracks, sources }: CanvasProps) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [masterTime, setMasterTime] = useState(0);
    const maxDuration = 300;
    // New Volume States
    const [volume, setVolume] = React.useState(1);
    const [isMuted, setIsMuted] = React.useState(false);
    const toggleMute = () => setIsMuted(!isMuted);

    useEffect(() => {
        let requestRef: number;
        let lastTime = performance.now();

        const animate = (now: number) => {
            if (isPlaying) {
                const deltaTime = (now - lastTime) / 1000; // convert to seconds
                setMasterTime((prev) => prev + deltaTime);
            }
            lastTime = now;
            requestRef = requestAnimationFrame(animate);
        };

        requestRef = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef);
    }, [isPlaying]);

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
                    {tracks.map((track: any) => {
                        const isVisible = masterTime >= track.startTime && masterTime <= (track.startTime + track.duration);

                        // Only render if within the time range AND visibility is toggled on
                        if (!isVisible || !track.isDisplayed) return null;

                        // Handle Video Files
                        if (track.type?.startsWith('video')) {
                            return (
                                <VideoLayer
                                    key={track.id}
                                    src={track.url}
                                    isPlaying={isPlaying} // Pass the master play state
                                    startTime={track.startTime}
                                    masterTime={masterTime}
                                    volume={volume}    // Pass Volume
                                    isMuted={isMuted}  // Pass Mute State
                                />
                            );
                        }

                        // Handle Image Files
                        if (track.type?.startsWith('image')) {
                            return (
                                <img
                                    key={track.id}
                                    src={track.url}
                                    alt={track.label}
                                    className="absolute inset-0 w-full h-full object-contain z-10"
                                />
                            );
                        }

                        // Fallback for audio or unknown types (shows a visual indicator)
                        return (
                            <div
                                key={track.id}
                                className="absolute inset-0 flex items-center justify-center bg-blue-500/10 border-2 border-blue-500/20"
                            >
                                <span className="text-xs font-bold text-blue-400 uppercase tracking-widest bg-black/40 px-4 py-2 rounded-lg">
                                    {track.label} (Audio Only)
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
                    {/* Volume Controls */}
                    <div className="flex items-center gap-2 group relative">
                        <button onClick={toggleMute}>
                            {isMuted || volume === 0 ? (
                                <Volume2 size={18} className="text-red-400 cursor-pointer" />
                            ) : (
                                <Volume2 size={18} className="text-gray-500 hover:text-white cursor-pointer" />
                            )}
                        </button>

                        {/* Volume Slider - Appears on hover */}
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={isMuted ? 0 : volume}
                            onChange={(e) => {
                                setVolume(parseFloat(e.target.value));
                                if (isMuted) setIsMuted(false);
                            }}
                            className="w-20 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                        />
                    </div>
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
