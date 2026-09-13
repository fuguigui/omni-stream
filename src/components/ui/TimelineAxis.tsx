import React, { useRef } from 'react';

interface TimelineAxisProps {
    masterTime: number;
    maxDuration: number;
    setMasterTime: (time: number) => void;
    loopStart: number | null;
    loopEnd: number | null;
    isLoopEnabled: boolean;
    setLoopStart: (time: number) => void;
    setLoopEnd: (time: number) => void;
}

{/* Clickable Time Axis / Progress Bar, with an optional A/B loop region */}
export const TimelineAxis = ({
    masterTime, maxDuration, setMasterTime,
    loopStart, loopEnd, isLoopEnabled, setLoopStart, setLoopEnd,
}: TimelineAxisProps) => {
    const axisRef = useRef<HTMLDivElement>(null);

    const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, x / rect.width));
        setMasterTime(percentage * maxDuration);
    };

    const beginLoopHandleDrag = (e: React.MouseEvent, which: 'A' | 'B') => {
        e.preventDefault();
        e.stopPropagation();
        if (!axisRef.current || maxDuration <= 0) return;
        const rect = axisRef.current.getBoundingClientRect();

        const handleMove = (moveEvent: MouseEvent) => {
            const x = moveEvent.clientX - rect.left;
            const time = Math.max(0, Math.min(maxDuration, (x / rect.width) * maxDuration));
            if (which === 'A') {
                setLoopStart(Math.min(time, loopEnd ?? maxDuration));
            } else {
                setLoopEnd(Math.max(time, loopStart ?? 0));
            }
        };
        const handleUp = () => {
            document.removeEventListener('mousemove', handleMove);
            document.removeEventListener('mouseup', handleUp);
        };
        document.addEventListener('mousemove', handleMove);
        document.addEventListener('mouseup', handleUp);
    };

    return (
        // Mirrors TrackRow's own `px-4` + `grid-cols-[140px_1fr] gap-4` layout
        // (label column, then lane) so the ruler's 0%-100% span lands on the
        // exact same pixels as the track lanes below it — otherwise a time
        // tick up here wouldn't line up with that same time in the tracks.
        <div className="px-4 pt-2 grid grid-cols-[140px_1fr] gap-4">
            <div />
            <div
                ref={axisRef}
                className="h-6 bg-white/5 relative cursor-pointer group rounded"
                onClick={handleTimelineClick}
            >
            {/* Background Track */}
            <div className="absolute inset-0 bg-white/5" />

            {/* A/B Loop Region */}
            {loopStart !== null && loopEnd !== null && maxDuration > 0 && (
                <div
                    className={`absolute top-0 h-full pointer-events-none ${
                        isLoopEnabled ? 'bg-amber-400/25 border-x border-amber-400/70' : 'bg-white/10 border-x border-white/20'
                    }`}
                    style={{
                        left: `${(loopStart / maxDuration) * 100}%`,
                        width: `${((loopEnd - loopStart) / maxDuration) * 100}%`,
                    }}
                />
            )}

            {/* Progress Fill */}
            <div
                className="absolute h-full bg-blue-500/30 border-r border-blue-400 transition-all duration-75"
                style={{ width: `${maxDuration > 0 ? (masterTime / maxDuration) * 100 : 0}%` }}
            />

            {/* Loop Point A Handle */}
            {loopStart !== null && maxDuration > 0 && (
                <div
                    className="absolute top-0 bottom-0 w-2.5 -ml-[5px] cursor-ew-resize z-20"
                    style={{ left: `${(loopStart / maxDuration) * 100}%` }}
                    onMouseDown={(e) => beginLoopHandleDrag(e, 'A')}
                    onClick={(e) => e.stopPropagation()}
                    title={`Loop in-point: ${loopStart.toFixed(2)}s`}
                >
                    <div className="absolute inset-y-0 left-1/2 w-px bg-amber-400" />
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-amber-400 rotate-45 shadow" />
                </div>
            )}

            {/* Loop Point B Handle */}
            {loopEnd !== null && maxDuration > 0 && (
                <div
                    className="absolute top-0 bottom-0 w-2.5 -ml-[5px] cursor-ew-resize z-20"
                    style={{ left: `${(loopEnd / maxDuration) * 100}%` }}
                    onMouseDown={(e) => beginLoopHandleDrag(e, 'B')}
                    onClick={(e) => e.stopPropagation()}
                    title={`Loop out-point: ${loopEnd.toFixed(2)}s`}
                >
                    <div className="absolute inset-y-0 left-1/2 w-px bg-amber-400" />
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-amber-400 rotate-45 shadow" />
                </div>
            )}

            {/* Hover Indicator (Visual only) */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none">
                <div className="h-full w-px bg-white/20 absolute" style={{ left: 'var(--mouse-x)' }} />
            </div>
            </div>
        </div>
    );
};
