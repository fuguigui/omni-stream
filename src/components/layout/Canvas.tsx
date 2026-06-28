import React, { useEffect, useState, useRef } from 'react';
import { VideoLayer } from '../ui/VideoLayer';
import { TimelineAxis } from '../ui/TimelineAxis';
import { PlaybackControls } from '../ui/PlaybackControls';
import { TrackRow } from '../ui/TrackRow';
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
            startTime: 0,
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
                <TimelineAxis
                    masterTime={masterTime}
                    maxDuration={maxDuration}
                    setMasterTime={setMasterTime}
                />

                <PlaybackControls
                    isPlaying={isPlaying}
                    setIsPlaying={setIsPlaying}
                    masterTime={masterTime}
                    maxDuration={maxDuration}
                    volume={volume}
                    setVolume={setVolume}
                    isMuted={isMuted}
                    setIsMuted={setIsMuted}
                    playbackRate={playbackRate}
                    setPlaybackRate={setPlaybackRate}
                    toggleFullScreen={toggleFullScreen}
                />

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {tracks.filter(t => t.isDisplayed).map((track) => (
                        <TrackRow
                            key={track.id}
                            track={track}
                            masterTime={masterTime}
                            maxDuration={maxDuration}
                            updateTrack={updateTrack}
                        />
                    ))}
                </div>
            </footer>
        </section>
    );
};
