import React, { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';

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
    setPlaybackRate: (rate: number) => void;
    toggleFullScreen: () => void;
}

export const PlaybackControls = ({
    isPlaying, setIsPlaying, masterTime, maxDuration,
    volume, setVolume, isMuted, setIsMuted,
    playbackRate, setPlaybackRate, toggleFullScreen
}: PlaybackControlsProps) => {
    const [speedInput, setSpeedInput] = useState(playbackRate.toFixed(1));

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
            </div>

            <button onClick={toggleFullScreen} className="flex items-center justify-center transition-transform active:scale-90" title="Toggle Full Screen">
                <Maximize size={18} className="text-gray-500 hover:text-white cursor-pointer" />
            </button>
        </div>
    );
};
