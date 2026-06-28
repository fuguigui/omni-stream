import React, { useEffect, useState, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';
import { VideoLayer } from '../ui/VideoLayer';
import type { MediaFile, Track } from "../../types";

interface CanvasProps {
    tracks: Track[];
    setTracks: React.Dispatch<React.SetStateAction<Track[]>>;
    sources: MediaFile[]; // We need access to the sources to find the file
}

const getMediaDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
        // Only attempt to get duration for video/audio
        if (!file.type.startsWith('video') && !file.type.startsWith('audio')) {
            resolve(10); // Default 10s for images
            return;
        }

        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
            window.URL.revokeObjectURL(video.src);
            resolve(video.duration);
        };
        video.onerror = () => resolve(30); // Fallback if loading fails
        video.src = URL.createObjectURL(file);
    });
};

export const Canvas = ({ tracks, setTracks, sources }: CanvasProps) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [masterTime, setMasterTime] = useState(0);
    const [playbackRate, setPlaybackRate] = React.useState(1.0); // Default speed
    const maxDuration: number = Math.max(...tracks.map(t => t.startTime + t.duration), 0); // Ensure at least 60s timeline
    // New Volume States
    const [volume, setVolume] = React.useState(1);
    const [isMuted, setIsMuted] = React.useState(false);
    const toggleMute = () => setIsMuted(!isMuted);
    const [speedInput, setSpeedInput] = React.useState("1.0");
    const previewContainerRef = useRef<HTMLDivElement>(null);

    // Global Keyboard Shortcuts for Play/Pause and Timeline Scrubbing
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Prevent shortcuts from triggering if the user is typing in a form input
            if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
                return;
            }
            if (e.code === 'Space') {
                e.preventDefault();
                setIsPlaying(prev => !prev);
            }
            else if (e.code === 'ArrowLeft') {
                e.preventDefault();
                // Go back 3 seconds (safeguarded so it doesn't go below 0)
                setMasterTime(prev => Math.max(0, prev - 3));
            }
            else if (e.code === 'ArrowRight') {
                e.preventDefault();
                // Go forward 3 seconds (safeguarded so it doesn't pass the video end)
                setMasterTime(prev => Math.min(maxDuration, prev + 3));
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [maxDuration]); // maxDuration dependency ensures the right arrow safeguard always stays accurate

    // Optimized Clock using requestAnimationFrame and PlaybackRate
    useEffect(() => {
        let requestRef: number;
        let lastTime = performance.now();

        const animate = (now: number) => {
            if (isPlaying) {
                const deltaTime = (now - lastTime) / 1000;
                // Scale the time progression by the playback rate
                setMasterTime((prev) => prev + (deltaTime * playbackRate));
            }
            lastTime = now;
            requestRef = requestAnimationFrame(animate);
        };

        requestRef = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef);
    }, [isPlaying, playbackRate]);

    const handleDrop = async (e: React.DragEvent) => {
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

        // Await the real duration of the file
        const realDuration = await getMediaDuration(source.file);
        // const isDisplayed = tracks.length === 0 ? true : false; // Display if it's the first track
        const newTrack = {
            id: source.id,
            label: source.label,
            type: source.type,
            file: source.file,
            // This creates a temporary internal URL (blob:http://...)
            url: URL.createObjectURL(source.file),
            startTime: masterTime,
            duration: realDuration,
            isDisplayed: true,
            isMuted: false, // Default to not muted
            isMirrored: false, // Default to not mirrored
        };

        setTracks(prev => [...prev, newTrack]);
    };

    const updateTrack = (id: string, updates: Partial<Track>) => {
        setTracks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const toggleFullScreen = () => {
        if (!previewContainerRef.current) return;

        if (!document.fullscreenElement) {
            previewContainerRef.current.requestFullscreen().catch((err) => {
                console.error(`Error attempting to enable full-screen mode: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left; // x position within the element
        const percentage = x / rect.width;
        const newTime = percentage * maxDuration; // Use totalTime or a min window like 60s
        setMasterTime(newTime);
    };

    return (
        <section
            className="flex-1 flex flex-col bg-black relative min-w-0"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
        >
            {/* 1. ACTUAL VISUAL CANVAS */}
            <div className="flex-[2] flex items-center justify-center p-4 relative overflow-hidden">
                <div ref={previewContainerRef} className="relative aspect-video w-full max-w-4xl bg-[#111] overflow-hidden shadow-2xl border border-white/5">
                    {/* Render Active Layers */}
                    {tracks.map(track => {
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
                                    playbackRate={playbackRate} // Pass speed to video
                                    volume={volume}    // Pass Volume
                                    isMuted={!track.isMuted ? isMuted : true}  // Pass Mute State
                                    isMirrored={track.isMirrored}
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

                {/* Clickable Time Axis / Progress Bar */}
                <div
                    className="h-6 bg-white/5 w-full relative cursor-pointer group"
                    onClick={handleTimelineClick}
                >
                    {/* Background Track */}
                    <div className="absolute inset-0 bg-white/5" />

                    {/* Progress Fill */}
                    <div
                        className="absolute h-full bg-blue-500/30 border-r border-blue-400 transition-all duration-100"
                        style={{ width: `${maxDuration > 0 ? (masterTime / maxDuration) * 100 : 0}%` }}
                    />

                    {/* Hover Indicator (Visual only) */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none">
                        <div className="h-full w-px bg-white/20 absolute" style={{ left: 'var(--mouse-x)' }} />
                    </div>
                </div>
                <div className="h-12 border-b border-white/5 flex items-center px-4 gap-4 bg-[#141414]">
                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="w-9 h-9 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-all shadow-lg"
                    >
                        {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
                    </button>
                    <span className="text-sm font-mono text-blue-400 font-bold">{formatTime(masterTime)} / {formatTime(maxDuration)}</span>
                    <div className="flex-1" />
                    {/* Volume Controls */}
                    <div className="flex items-center gap-2 group relative">
                        <button onClick={toggleMute}>
                            {isMuted || volume === 0 ? (
                                <VolumeX size={18} className="text-gray-500 hover:text-white cursor-pointer" />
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
                    {/* Custom Playback Speed Input */}
                    <div className="flex items-center gap-2 px-3 border-r border-white/10 mr-2 group">
                        <span className="text-[10px] font-bold text-gray-500 uppercase select-none">Speed</span>
                        <div className="relative flex items-center">
                            <input
                                type="text" // Change to text to allow full control over typing
                                value={speedInput}
                                onChange={(e) => {
                                    const val = e.target.value;

                                    // Allow only numbers and a single decimal point
                                    if (val === "" || /^[0-9]*\.?[0-9]*$/.test(val)) {
                                        setSpeedInput(val);

                                        const num = parseFloat(val);
                                        // Only update the actual playback engine if the number is valid and in range
                                        if (!isNaN(num) && num >= 0.1 && num <= 2.0) {
                                            setPlaybackRate(num);
                                        }
                                    }
                                }}
                                onBlur={() => {
                                    // When user clicks away, format the number nicely
                                    const num = parseFloat(speedInput);
                                    if (isNaN(num) || num < 0.1) {
                                        setPlaybackRate(0.1);
                                        setSpeedInput("0.1");
                                    } else if (num > 2.0) {
                                        setPlaybackRate(2.0);
                                        setSpeedInput("2.0");
                                    } else {
                                        setSpeedInput(num.toFixed(1)); // Format to 1.0, 0.2, etc.
                                    }
                                }}
                                className="w-12 bg-[#1A1A1A] text-xs text-blue-400 font-mono outline-none border border-white/5 rounded px-1 py-0.5 focus:border-blue-500/50 transition-all text-center"
                            />
                            <span className="absolute right-1 text-[10px] text-gray-600 pointer-events-none">x</span>
                        </div>
                    </div>
                    {/* NEW Full Screen Button */}
                    <button
                        onClick={toggleFullScreen}
                        className="flex items-center justify-center transition-transform active:scale-90"
                        title="Toggle Full Screen"
                    >
                        <Maximize
                            size={18}
                            className="text-gray-500 hover:text-white cursor-pointer"
                        />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {tracks.filter(t => t.isDisplayed).map((track) => {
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
