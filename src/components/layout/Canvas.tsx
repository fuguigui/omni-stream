import React, { useEffect, useState, useRef } from 'react';
import { CanvasMediaEngine } from '../ui/CanvasMediaEngine';
import { TimelineAxis } from '../ui/TimelineAxis';
import { PlaybackControls } from '../ui/PlaybackControls';
import { TrackRow } from '../ui/TrackRow';
import type { Track } from "../../types";

interface CanvasProps {
    tracks: Track[];
    setTracks: React.Dispatch<React.SetStateAction<Track[]>>;
    maxDuration: number;
    setMaxDuration: React.Dispatch<React.SetStateAction<number>>;
}

export const Canvas = ({ tracks, setTracks, maxDuration, setMaxDuration }: CanvasProps) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [masterTime, setMasterTime] = useState(0);
    const [playbackRate, setPlaybackRate] = React.useState(1.0);
    const [volume, setVolume] = React.useState(1);
    const [isMuted, setIsMuted] = React.useState(false);

    const previewContainerRef = useRef<HTMLDivElement>(null);

    // Kept in sync with the latest maxDuration so the keydown handler below
    // (registered once) never reads a stale value from its closure.
    const maxDurationRef = useRef(maxDuration);
    useEffect(() => {
        maxDurationRef.current = maxDuration;
    }, [maxDuration]);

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
                setMasterTime(prev => Math.min(maxDurationRef.current, prev + 3));
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);
     
    // Optimized Clock using requestAnimationFrame and PlaybackRate
    useEffect(() => {
        let requestRef: number;
        let lastTime = performance.now();

        const animate = (now: number) => {
            if (isPlaying) {
                const deltaTime = (now - lastTime) / 1000;
                let reachedEnd = false;
                // Scale the time progression by the playback rate
                setMasterTime((prev) => {
                    const next = prev + (deltaTime * playbackRate);
                    const max = maxDurationRef.current;
                    // Clamp so the clock never runs past the end of the timeline
                    if (max > 0 && next >= max) {
                        reachedEnd = true;
                        return max;
                    }
                    return next;
                });
                if (reachedEnd) {
                    setIsPlaying(false);
                }
            }
            lastTime = now;
            requestRef = requestAnimationFrame(animate);
        };

        requestRef = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef);
    }, [isPlaying, playbackRate]);

    const updateTrack = (id: string, updates: Partial<Track>) => {
        const nextTracks = tracks.map(t => t.id === id ? { ...t, ...updates } : t);
        setTracks(nextTracks);

        // Recalculate the max duration in case this update moved/trimmed a track
        // past (or below) the timeline's current end.
        const newMaxDuration = nextTracks.reduce((max, t) => {
            if (t.isDisplayed) {
                const trackEnd = t.startTime + t.duration;
                return trackEnd > max ? trackEnd : max;
            }
            return max;
        }, 0);
        setMaxDuration(newMaxDuration);
    };

    // Generous upper bound (every track played back-to-back) for how far a clip
    // can be dragged, independent of the timeline's current displayed length.
    const totalTracksDuration = tracks.reduce((sum, t) => sum + t.duration, 0);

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
        <section className="flex-1 flex flex-col bg-black relative min-w-0">
            {/* 1. ACTUAL VISUAL CANVAS LAYOUT VIEW */}
            <div className="flex-[2] flex items-center justify-center p-4 relative overflow-hidden">
                <div
                    ref={previewContainerRef}
                    className="relative aspect-video w-full max-w-4xl bg-[#111] overflow-hidden shadow-2xl border border-white/5"
                >
                    <CanvasMediaEngine
                        tracks={tracks}
                        masterTime={masterTime}
                        isPlaying={isPlaying}
                        playbackRate={playbackRate}
                        volume={volume}
                        isMuted={isMuted}
                        updateTrack={updateTrack}
                    />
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
                            totalTracksDuration={totalTracksDuration}
                            updateTrack={updateTrack}
                        />
                    ))}
                </div>
            </footer>
        </section>
    );
};
