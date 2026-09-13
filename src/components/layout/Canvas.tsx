import React, { useEffect, useState, useRef } from 'react';
import { CanvasMediaEngine } from '../ui/CanvasMediaEngine';
import { TimelineAxis } from '../ui/TimelineAxis';
import { PlaybackControls } from '../ui/PlaybackControls';
import { TrackRow } from '../ui/TrackRow';
import { deleteTrackFromDB, saveTrackToDB } from '../../utils/db';
import { nearestYouTubeRate } from '../../utils/youtube';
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

    // The YouTube IFrame API only supports a fixed set of playback rates
    // (0.25/0.5/1/1.25/1.5/2 — see nearestYouTubeRate). If a YouTube track is
    // present, every layer — including native <video> tracks — is driven at
    // that snapped rate instead of the raw requested one. Otherwise the master
    // clock (which drives the whole timeline, see the setInterval below) would
    // advance at a different speed than the YouTube player actually plays at,
    // and the drift-correction seekTo() in YouTubeLayer would fire every ~30s,
    // producing periodic stutter.
    const hasYouTubeTrack = tracks.some(t => t.type === 'youtube');
    const effectivePlaybackRate = hasYouTubeTrack ? nearestYouTubeRate(playbackRate) : playbackRate;

    // A/B loop playback: when enabled, the clock jumps back to loopStart every
    // time it reaches loopEnd instead of running to the end of the timeline.
    const [loopStart, setLoopStart] = useState<number | null>(null);
    const [loopEnd, setLoopEnd] = useState<number | null>(null);
    const [isLoopEnabled, setIsLoopEnabled] = useState(false);

    // Time the mouse is currently snapped to while dragging/trimming a clip,
    // drawn as a single guide line spanning every track lane. null when idle.
    const [snapGuideTime, setSnapGuideTime] = useState<number | null>(null);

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

    // Same pattern for the loop state, so the setInterval tick below (whose
    // closure is only rebuilt when isPlaying/playbackRate change) always sees
    // the latest A/B points instead of whatever was current when it started.
    const loopStartRef = useRef(loopStart);
    const loopEndRef = useRef(loopEnd);
    const isLoopEnabledRef = useRef(isLoopEnabled);
    useEffect(() => { loopStartRef.current = loopStart; }, [loopStart]);
    useEffect(() => { loopEndRef.current = loopEnd; }, [loopEnd]);
    useEffect(() => { isLoopEnabledRef.current = isLoopEnabled; }, [isLoopEnabled]);

    // Starts/stops playback. When arming play while a loop is set, jumps the
    // playhead to A first if it's currently outside the [A, B) range —
    // mirroring standard AB-loop players — but resumes in place if it's
    // already somewhere inside the loop (e.g. after scrubbing there).
    const requestPlay = (playing: boolean) => {
        if (playing && isLoopEnabled && loopStart !== null && loopEnd !== null) {
            if (masterTime < loopStart || masterTime >= loopEnd) {
                setMasterTime(loopStart);
            }
        }
        setIsPlaying(playing);
    };

    // Global Keyboard Shortcuts for Play/Pause and Timeline Scrubbing
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Prevent shortcuts from triggering if the user is typing in a form input
            if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
                return;
            }
            if (e.code === 'Space') {
                e.preventDefault();
                setIsPlaying(prev => {
                    const next = !prev;
                    if (next && isLoopEnabledRef.current && loopStartRef.current !== null && loopEndRef.current !== null) {
                        setMasterTime(current =>
                            (current < loopStartRef.current! || current >= loopEndRef.current!) ? loopStartRef.current! : current
                        );
                    }
                    return next;
                });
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
                const next = prev + (deltaTime * effectivePlaybackRate);
                const max = maxDurationRef.current;
                const lStart = loopStartRef.current;
                const lEnd = loopEndRef.current;

                // A/B loop takes priority over the timeline's own end: jump
                // back to A instead of stopping at B.
                if (isLoopEnabledRef.current && lStart !== null && lEnd !== null && lEnd > lStart && next >= lEnd) {
                    return lStart;
                }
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
    }, [isPlaying, effectivePlaybackRate]);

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

    const deleteTrack = async (id: string) => {
        await deleteTrackFromDB(id);

        const trackToDelete = tracks.find(t => t.id === id);
        // Clean up the memory used by the Blob URL
        if (trackToDelete?.url) {
            URL.revokeObjectURL(trackToDelete.url);
        }

        const nextTracks = tracks.filter(t => t.id !== id);
        setTracks(nextTracks);

        const newMaxDuration = nextTracks.reduce((max, t) => {
            if (t.isDisplayed) {
                const trackEnd = t.startTime + t.duration;
                return trackEnd > max ? trackEnd : max;
            }
            return max;
        }, 0);
        setMaxDuration(newMaxDuration);
    };

    const markLoopIn = () => {
        // Setting A past the current B drops B — a crossed A/B range isn't
        // meaningful and would otherwise loop backwards on every tick.
        if (loopEnd !== null && masterTime >= loopEnd) setLoopEnd(null);
        setLoopStart(masterTime);
    };
    const markLoopOut = () => {
        if (loopStart !== null && masterTime <= loopStart) setLoopStart(null);
        setLoopEnd(masterTime);
    };
    const clearLoop = () => {
        setLoopStart(null);
        setLoopEnd(null);
        setIsLoopEnabled(false);
    };

    // Snap candidates for the drag/trim gesture in TrackRow: every other
    // clip's start/end plus the playhead and the timeline start, tagged with
    // the owning track id so each row can exclude its own (unmoved) edges.
    const edgePoints = tracks.flatMap(t => [
        { id: t.id, time: t.startTime },
        { id: t.id, time: t.startTime + t.duration },
    ]);
    const snapPointsFor = (trackId: string) => [
        0,
        masterTime,
        ...edgePoints.filter(p => p.id !== trackId).map(p => p.time),
    ];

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
                            playbackRate={effectivePlaybackRate}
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
                <PlaybackControls
                    isPlaying={isPlaying}
                    setIsPlaying={requestPlay}
                    masterTime={masterTime}
                    maxDuration={maxDuration}
                    volume={volume}
                    setVolume={setVolume}
                    isMuted={isMuted}
                    setIsMuted={setIsMuted}
                    playbackRate={playbackRate}
                    effectivePlaybackRate={effectivePlaybackRate}
                    setPlaybackRate={setPlaybackRate}
                    toggleFullScreen={toggleFullScreen}
                    loopStart={loopStart}
                    loopEnd={loopEnd}
                    isLoopEnabled={isLoopEnabled}
                    setIsLoopEnabled={setIsLoopEnabled}
                    markLoopIn={markLoopIn}
                    markLoopOut={markLoopOut}
                    clearLoop={clearLoop}
                />

                <TimelineAxis
                    masterTime={masterTime}
                    maxDuration={maxDuration}
                    setMasterTime={setMasterTime}
                    loopStart={loopStart}
                    loopEnd={loopEnd}
                    isLoopEnabled={isLoopEnabled}
                    setLoopStart={setLoopStart}
                    setLoopEnd={setLoopEnd}
                />

                <div className="flex-1 overflow-y-auto p-4 relative">
                    <div className="space-y-3 relative">
                        {/* Every track stays listed here — including hidden ones (dimmed
                            by TrackRow itself) — since the eye toggle that re-shows a
                            hidden track now lives on this row; filtering it out on
                            isDisplayed===false would make it unreachable again. */}
                        {tracks.map((track) => (
                            <TrackRow
                                key={track.id}
                                track={track}
                                masterTime={masterTime}
                                maxDuration={maxDuration}
                                snapPoints={snapPointsFor(track.id)}
                                updateTrack={updateTrack}
                                onSnapGuideChange={setSnapGuideTime}
                                isSelected={selectedTrackIds.includes(track.id)}
                                onSelectTrack={onSelectTrack}
                                onDeleteTrack={deleteTrack}
                            />
                        ))}

                        {/* Playhead line spanning every track lane, aligned to the same
                            grid columns as TrackRow/TimelineAxis so it lines up exactly
                            with the current position shown in the ruler above. */}
                        {maxDuration > 0 && (
                            <div className="absolute inset-0 grid grid-cols-[140px_1fr] gap-4 pointer-events-none z-20">
                                <div />
                                <div className="relative h-full">
                                    <div
                                        className="absolute top-0 bottom-0 w-px bg-blue-500"
                                        style={{ left: `${(masterTime / maxDuration) * 100}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Snap guide line spanning every track lane, aligned to the
                            same grid columns as TrackRow so it lines up exactly. */}
                        {snapGuideTime !== null && maxDuration > 0 && (
                            <div className="absolute inset-0 grid grid-cols-[140px_1fr] gap-4 pointer-events-none z-30">
                                <div />
                                <div className="relative h-full">
                                    <div
                                        className="absolute top-0 bottom-0 w-px bg-blue-400"
                                        style={{ left: `${(snapGuideTime / maxDuration) * 100}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </footer>
        </section>
    );
};
