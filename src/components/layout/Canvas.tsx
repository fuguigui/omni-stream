import React, { useEffect, useState, useRef } from 'react';
import { CanvasMediaEngine } from '../ui/CanvasMediaEngine';
import { TimelineAxis } from '../ui/TimelineAxis';
import { PlaybackControls } from '../ui/PlaybackControls';
import { TrackRow } from '../ui/TrackRow';
import { saveTrackToDB } from '../../utils/db';
import type { Track } from "../../types";

interface CanvasProps {
    tracks: Track[];
    setTracks: React.Dispatch<React.SetStateAction<Track[]>>;
    maxDuration: number;
    setMaxDuration: React.Dispatch<React.SetStateAction<number>>;
    selectedTrackIds: string[];
    onSelectTrack: (id: string, options?: { multi?: boolean }) => void;
    onClearSelection: () => void;
}

export const Canvas = ({
    tracks, setTracks, maxDuration, setMaxDuration,
    selectedTrackIds, onSelectTrack, onClearSelection,
}: CanvasProps) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [masterTime, setMasterTime] = useState(0);
    const [playbackRate, setPlaybackRate] = React.useState(1.0);
    const [volume, setVolume] = React.useState(1);
    const [isMuted, setIsMuted] = React.useState(false);

    const previewContainerRef = useRef<HTMLDivElement>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // The preview box is capped at max-w-4xl outside fullscreen (so it doesn't
    // sprawl on wide monitors) but must NOT be capped in fullscreen, or it just
    // sits as a small box in the middle of a black screen instead of filling it.
    useEffect(() => {
        const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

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
            else if (e.code === 'Escape') {
                onClearSelection();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
        // Registered once; onClearSelection just calls setSelectedTrackIds([]),
        // which is stable regardless of which render's closure is captured here.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
     
    // Clock driven by setInterval rather than requestAnimationFrame.
    // rAF callbacks are suspended by the browser whenever the tab loses
    // rendering priority (backgrounded, occluded, minimized, some power-saving
    // modes) — the timeline would silently freeze until the tab regained
    // focus, then jump to catch up all at once. setInterval keeps ticking
    // (throttled to 1/sec at worst when hidden, per spec) instead of stalling.
    useEffect(() => {
        if (!isPlaying) return;

        let lastTime = performance.now();
        const intervalId = setInterval(() => {
            const now = performance.now();
            const deltaTime = (now - lastTime) / 1000;
            lastTime = now;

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
        }, 50);

        return () => clearInterval(intervalId);
    }, [isPlaying, playbackRate]);

    // `persist` defaults to false since this is called on every drag/resize
    // mousemove — writing to IndexedDB that often would be wasteful. Callers
    // that make an infrequent, meaningful change (e.g. correcting a track's
    // duration once its real value is known) opt in explicitly.
    const updateTrack = (id: string, updates: Partial<Track>, persist = false) => {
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

        if (persist) {
            const updatedTrack = nextTracks.find(t => t.id === id);
            if (updatedTrack) saveTrackToDB(updatedTrack);
        }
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
                {/*
                    previewContainerRef is the fullscreen target. Browsers force a
                    fullscreened element to width:100%/height:100% of the screen,
                    which overrides aspect-video and can leave it a different shape
                    than 16:9 (e.g. a 16:10 laptop screen). A YouTube embed can't be
                    cropped to fill a mismatched box (no pixel access to the iframe),
                    so it letterboxes itself — visible as black bars. Keeping the
                    aspect-ratio box as an inner child, centered by this outer
                    flex/bg-black wrapper, means WE letterbox consistently (matching
                    the app's own theme) instead of leaving it to each track's own
                    rendering to handle a non-16:9 container.
                */}
                <div
                    ref={previewContainerRef}
                    className="relative w-full h-full flex items-center justify-center bg-black"
                >
                    <div
                        className={`relative aspect-video w-full max-h-full overflow-hidden shadow-2xl border border-white/5 bg-[#111] ${isFullscreen ? '' : 'max-w-4xl'}`}
                        onClick={(e) => { if (e.target === e.currentTarget) onClearSelection(); }}
                    >
                        <CanvasMediaEngine
                            tracks={tracks}
                            masterTime={masterTime}
                            isPlaying={isPlaying}
                            playbackRate={playbackRate}
                            volume={volume}
                            isMuted={isMuted}
                            updateTrack={updateTrack}
                            selectedTrackIds={selectedTrackIds}
                            onSelectTrack={onSelectTrack}
                        />
                    </div>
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
