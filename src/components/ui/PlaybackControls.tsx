import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Repeat, X, HelpCircle } from 'lucide-react';

interface PlaybackControlsProps {
    isPlaying: boolean;
    setIsPlaying: (playing: boolean) => void;
    masterTime: number;
    maxDuration: number;
    volume: number;
    setVolume: (vol: number) => void;
    isMuted: boolean;
    setIsMuted: (muted: boolean) => void;
    playbackRate: number;
    // The rate actually driving playback right now — may differ from
    // `playbackRate` when a YouTube track snaps it to the nearest rate the
    // YouTube IFrame API supports (0.25/0.5/1/1.25/1.5/2).
    effectivePlaybackRate: number;
    setPlaybackRate: (rate: number) => void;
    toggleFullScreen: () => void;
    loopStart: number | null;
    loopEnd: number | null;
    isLoopEnabled: boolean;
    setIsLoopEnabled: (enabled: boolean) => void;
    markLoopIn: () => void;
    markLoopOut: () => void;
    clearLoop: () => void;
}

export const PlaybackControls = ({
    isPlaying, setIsPlaying, masterTime, maxDuration,
    volume, setVolume, isMuted, setIsMuted,
    playbackRate, effectivePlaybackRate, setPlaybackRate, toggleFullScreen,
    loopStart, loopEnd, isLoopEnabled, setIsLoopEnabled,
    markLoopIn, markLoopOut, clearLoop,
}: PlaybackControlsProps) => {
    const [speedInput, setSpeedInput] = useState(playbackRate.toFixed(1));
    const [showSpeedHelp, setShowSpeedHelp] = useState(false);
    const speedHelpRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!showSpeedHelp) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (speedHelpRef.current && !speedHelpRef.current.contains(e.target as Node)) {
                setShowSpeedHelp(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showSpeedHelp]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="h-12 border-b border-white/5 flex items-center px-4 gap-4 bg-[#141414]">
            <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-9 h-9 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-all shadow-lg"
            >
                {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
            </button>
            
            <span className="text-sm font-mono text-blue-400 font-bold">
                {formatTime(masterTime)} / {formatTime(maxDuration)}
            </span>
            
            <div className="flex-1" />

            {/* A/B Loop */}
            <div className="flex items-center gap-1 px-3 border-r border-white/10 mr-2">
                <button
                    onClick={markLoopIn}
                    title="Set loop point A at the current playhead"
                    className={`w-6 h-6 flex items-center justify-center rounded text-[10px] font-bold border transition-colors ${
                        loopStart !== null ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'border-white/10 text-gray-500 hover:text-white hover:border-white/20'
                    }`}
                >
                    A
                </button>
                <button
                    onClick={markLoopOut}
                    title="Set loop point B at the current playhead"
                    className={`w-6 h-6 flex items-center justify-center rounded text-[10px] font-bold border transition-colors ${
                        loopEnd !== null ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'border-white/10 text-gray-500 hover:text-white hover:border-white/20'
                    }`}
                >
                    B
                </button>
                <button
                    onClick={() => setIsLoopEnabled(!isLoopEnabled)}
                    disabled={loopStart === null || loopEnd === null}
                    title="Toggle A/B loop playback"
                    className={`p-1.5 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                        isLoopEnabled ? 'text-amber-400' : 'text-gray-500 hover:text-white'
                    }`}
                >
                    <Repeat size={16} />
                </button>
                {(loopStart !== null || loopEnd !== null) && (
                    <button onClick={clearLoop} title="Clear loop points" className="p-1 text-gray-600 hover:text-red-400 transition-colors">
                        <X size={14} />
                    </button>
                )}
            </div>

            {/* Volume */}
            <div className="flex items-center gap-2 group relative">
                <button onClick={() => setIsMuted(!isMuted)}>
                    {isMuted || volume === 0 ? (
                        <VolumeX size={18} className="text-gray-500 hover:text-white cursor-pointer" />
                    ) : (
                        <Volume2 size={18} className="text-gray-500 hover:text-white cursor-pointer" />
                    )}
                </button>
                <input
                    type="range" min="0" max="1" step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                        setVolume(parseFloat(e.target.value));
                        if (isMuted) setIsMuted(false);
                    }}
                    className="w-20 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                />
            </div>

            {/* Speed Engine */}
            <div className="flex items-center gap-2 px-3 border-r border-white/10 mr-2 group">
                <span className="text-[10px] font-bold text-gray-500 uppercase">Speed</span>
                <div className="relative flex items-center">
                    <input
                        type="text"
                        value={speedInput}
                        onChange={(e) => {
                            const val = e.target.value;
                            if (val === "" || /^[0-9]*\.?[0-9]*$/.test(val)) {
                                setSpeedInput(val);
                                const num = parseFloat(val);
                                if (!isNaN(num) && num >= 0.1 && num <= 2.0) {
                                    setPlaybackRate(num);
                                }
                            }
                        }}
                        onBlur={() => {
                            const num = parseFloat(speedInput);
                            if (isNaN(num) || num < 0.1) {
                                setPlaybackRate(0.1);
                                setSpeedInput("0.1");
                            } else if (num > 2.0) {
                                setPlaybackRate(2.0);
                                setSpeedInput("2.0");
                            } else {
                                setSpeedInput(num.toFixed(1));
                            }
                        }}
                        className="w-12 bg-[#1A1A1A] text-xs text-blue-400 font-mono outline-none border border-white/5 rounded px-1 py-0.5 focus:border-blue-500/50 transition-all text-center"
                    />
                    <span className="absolute right-1 text-[10px] text-gray-600 pointer-events-none">x</span>
                </div>
                {effectivePlaybackRate !== playbackRate && (
                    <div ref={speedHelpRef} className="relative flex items-center gap-1">
                        <span className="text-[10px] text-amber-400/80 whitespace-nowrap">
                            → {effectivePlaybackRate.toFixed(2)}x (YouTube)
                        </span>
                        <button
                            onClick={() => setShowSpeedHelp(v => !v)}
                            className="text-amber-400/60 hover:text-amber-300 transition-colors"
                            title="Why only these speeds?"
                        >
                            <HelpCircle size={12} />
                        </button>
                        {showSpeedHelp && (
                            <div className="absolute bottom-full right-0 mb-2 w-64 p-3 rounded-lg bg-[#1E1E1E] border border-white/10 shadow-xl text-[11px] leading-relaxed text-gray-300 z-50">
                                <p>
                                    YouTube's embedded player only supports a fixed set of speeds —
                                    <span className="text-amber-300 font-mono"> 0.25x, 0.5x, 1x, 1.25x, 1.5x, 2x</span>.
                                    This is a limit of YouTube's own player API, not something this app can change.
                                </p>
                                <p className="mt-2">
                                    Your requested speed is snapped to the closest one of those, and the whole
                                    timeline (including any non-YouTube clips) plays at that snapped speed so
                                    everything stays in sync.
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <button onClick={toggleFullScreen} className="flex items-center justify-center transition-transform active:scale-90" title="Toggle Full Screen">
                <Maximize size={18} className="text-gray-500 hover:text-white cursor-pointer" />
            </button>
        </div>
    );
};
