import React from 'react';

interface TimelineAxisProps {
    masterTime: number;
    maxDuration: number;
    setMasterTime: (time: number) => void;
}

{/* Clickable Time Axis / Progress Bar */}
export const TimelineAxis = ({ masterTime, maxDuration, setMasterTime }: TimelineAxisProps) => {
    const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, x / rect.width));
        setMasterTime(percentage * maxDuration);
    };

    return (
        <div
            className="h-6 bg-white/5 w-full relative cursor-pointer group"
            onClick={handleTimelineClick}
        >
            {/* Background Track */}
            <div className="absolute inset-0 bg-white/5" />
            {/* Progress Fill */}
            <div
                className="absolute h-full bg-blue-500/30 border-r border-blue-400 transition-all duration-75"
                style={{ width: `${maxDuration > 0 ? (masterTime / maxDuration) * 100 : 0}%` }}
            />
            {/* Hover Indicator (Visual only) */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none">
                <div className="h-full w-px bg-white/20 absolute" style={{ left: 'var(--mouse-x)' }} />
            </div>
        </div>
    );
};
