import React, { useState, useRef } from 'react';
import type { Track } from '../../types';

interface TransformableWrapperProps {
    track: Track;
    updateTrack: (id: string, updates: Partial<Track>) => void;
    children: React.ReactNode;
}

export const TransformableWrapper = ({ track, updateTrack, children }: TransformableWrapperProps) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [isTransforming, setIsTransforming] = useState(false);

    // Fallback safely to full-screen coordinates if undefined
    const { x = 0, y = 0, width = 100, height = 100 } = track;

    const handleMouseDown = (e: React.MouseEvent, action: 'drag' | 'resize-br') => {
        e.preventDefault();
        e.stopPropagation();
        setIsTransforming(true);

        const startX = e.clientX;
        const startY = e.clientY;

        if (!wrapperRef.current || !wrapperRef.current.parentElement) return;
        const canvasRect = wrapperRef.current.parentElement.getBoundingClientRect();

        const startLeft = (x / 100) * canvasRect.width;
        const startTop = (y / 100) * canvasRect.height;
        const startWidth = (width / 100) * canvasRect.width;
        const startHeight = (height / 100) * canvasRect.height;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const deltaX = moveEvent.clientX - startX;
            const deltaY = moveEvent.clientY - startY;

            let newLeft = startLeft;
            let newTop = startTop;
            let newWidth = startWidth;
            let newHeight = startHeight;

            if (action === 'drag') {
                newLeft = startLeft + deltaX;
                newTop = startTop + deltaY;
            } else if (action === 'resize-br') {
                newWidth = Math.max(40, startWidth + deltaX); // Min width bounds
                newHeight = Math.max(40, startHeight + deltaY); // Min height bounds
            }

            // Convert raw bounds back to reactive percentages relative to the wrapper canvas container
            updateTrack(track.id, {
                x: Math.max(0, Math.min(100, (newLeft / canvasRect.width) * 100)),
                y: Math.max(0, Math.min(100, (newTop / canvasRect.height) * 100)),
                width: Math.max(5, Math.min(100, (newWidth / canvasRect.width) * 100)),
                height: Math.max(5, Math.min(100, (newHeight / canvasRect.height) * 100)),
            });
        };

        const handleMouseUp = () => {
            setIsTransforming(false);
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    return (
        <div
            ref={wrapperRef}
            className={`absolute group border ${isTransforming ? 'border-blue-500 z-50 shadow-lg' : 'border-transparent hover:border-blue-400/50'} select-none`}
            style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${width}%`,
                height: `${height}%`,
            }}
        >
            {/* Drag Handle Layer Surface Overlay */}
            <div
                className="absolute inset-0 cursor-move bg-blue-500/0 group-hover:bg-blue-500/[0.02] transition-colors z-20"
                onMouseDown={(e) => handleMouseDown(e, 'drag')}
            />

            {/* Render Slot Component Content Frame */}
            <div className="w-full h-full pointer-events-none relative z-10">
                {children}
            </div>

            {/* Anchor Box Corner Controls Resize Handle (Bottom-Right Corner) */}
            <div
                className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-blue-500 border border-white cursor-se-resize z-30 opacity-0 group-hover:opacity-100 transition-opacity rounded-tl shadow"
                onMouseDown={(e) => handleMouseDown(e, 'resize-br')}
            />
        </div>
    );
};
