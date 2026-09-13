import { useRef, useState, useEffect } from "react";
import { Eye, EyeOff, FlipHorizontal, Trash2, Volume2, VolumeX } from "lucide-react";
import type { Track } from "../../types";

interface TrackRowProps {
    track: Track;
    masterTime: number;
    maxDuration: number;
    // Candidate times (seconds) this clip's edges should snap to while
    // dragging/trimming — other clips' start/end points, the playhead, 0, etc.
    snapPoints: number[];
    updateTrack: (id: string, updates: Partial<Track>, persist?: boolean) => void;
    // Reports the time (seconds) currently locked onto via snapping, so the
    // parent can draw a single guide line spanning every track lane. `null`
    // when nothing is being dragged or no snap is active.
    onSnapGuideChange: (time: number | null) => void;
    isSelected: boolean;
    onSelectTrack: (id: string, options?: { multi?: boolean }) => void;
    onDeleteTrack: (id: string) => void;
}

// Below this many pixels of cursor movement from a snap candidate, the drag
// locks onto it instead of the raw (unsnapped) position.
const SNAP_PX = 8;

type DragMode = 'move' | 'trim-left' | 'trim-right';

const formatClock = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.max(0, seconds % 60).toFixed(2).padStart(5, '0');
    return `${m}:${s}`;
};

export const TrackRow = ({
    track, masterTime, maxDuration, snapPoints, updateTrack, onSnapGuideChange,
    isSelected, onSelectTrack, onDeleteTrack,
}: TrackRowProps) => {
    const laneRef = useRef<HTMLDivElement>(null);
    const [dragMode, setDragMode] = useState<DragMode | null>(null);
    const [dragLabel, setDragLabel] = useState<string | null>(null);

    // maxDuration can change mid-drag (dragging a clip past the current end
    // extends it), so keep a ref in sync rather than closing over a stale
    // value inside the drag's mousemove listener.
    const maxDurationRef = useRef(maxDuration);
    useEffect(() => { maxDurationRef.current = maxDuration; }, [maxDuration]);

    const isActive = masterTime >= track.startTime && masterTime <= (track.startTime + track.duration);
    const progress = isActive
        ? ((masterTime - track.startTime) / track.duration) * 100
        : masterTime > (track.startTime + track.duration) ? 100 : 0;

    const formatTime = (seconds: number) => seconds.toFixed(1);

    // Snaps `value` to the nearest candidate within SNAP_PX of pixel distance.
    const snapTime = (value: number, pixelsPerSecond: number): { value: number; guide: number | null } => {
        const thresholdSeconds = SNAP_PX / pixelsPerSecond;
        let best: number | null = null;
        let bestDist = thresholdSeconds;
        for (const candidate of snapPoints) {
            const dist = Math.abs(candidate - value);
            if (dist < bestDist) {
                bestDist = dist;
                best = candidate;
            }
        }
        return best !== null ? { value: best, guide: best } : { value, guide: null };
    };

    const beginDrag = (e: React.MouseEvent, mode: DragMode) => {
        e.preventDefault();
        e.stopPropagation();
        if (!laneRef.current) return;

        const rect = laneRef.current.getBoundingClientRect();
        const startX = e.clientX;
        const initialStart = track.startTime;
        const initialDuration = track.duration;

        // `updateTrack` is a prop closure captured once here at drag start —
        // it won't pick up newer versions across the re-renders each
        // intermediate move triggers. Track the latest values ourselves so
        // the final mouseup persist writes what the drag actually landed on,
        // instead of replaying this stale closure's original track state.
        let latestUpdate: Partial<Track> = {};

        setDragMode(mode);

        const handleMove = (moveEvent: MouseEvent) => {
            const pixelsPerSecond = rect.width / maxDurationRef.current;
            const deltaTime = (moveEvent.clientX - startX) / pixelsPerSecond;

            if (mode === 'move') {
                const rawStart = Math.max(0, initialStart + deltaTime);
                const startSnap = snapTime(rawStart, pixelsPerSecond);
                const endSnap = snapTime(rawStart + initialDuration, pixelsPerSecond);

                let nextStart = rawStart;
                let guide: number | null = null;
                if (startSnap.guide !== null) {
                    nextStart = startSnap.value;
                    guide = startSnap.guide;
                } else if (endSnap.guide !== null) {
                    nextStart = endSnap.value - initialDuration;
                    guide = endSnap.guide;
                }
                nextStart = Math.max(0, nextStart);

                latestUpdate = { startTime: nextStart };
                updateTrack(track.id, latestUpdate);
                onSnapGuideChange(guide);
                setDragLabel(formatClock(nextStart));
            } else if (mode === 'trim-left') {
                const rawStart = Math.max(0, Math.min(initialStart + initialDuration - 1, initialStart + deltaTime));
                const { value: snapped, guide } = snapTime(rawStart, pixelsPerSecond);
                const nextStart = Math.max(0, Math.min(initialStart + initialDuration - 1, snapped));
                const nextDuration = initialDuration + (initialStart - nextStart);

                latestUpdate = { startTime: nextStart, duration: nextDuration };
                updateTrack(track.id, latestUpdate);
                onSnapGuideChange(guide);
                setDragLabel(formatClock(nextStart));
            } else {
                const rawEnd = Math.max(initialStart + 1, initialStart + initialDuration + deltaTime);
                const { value: snapped, guide } = snapTime(rawEnd, pixelsPerSecond);
                const nextEnd = Math.max(initialStart + 1, snapped);

                latestUpdate = { duration: nextEnd - initialStart };
                updateTrack(track.id, latestUpdate);
                onSnapGuideChange(guide);
                setDragLabel(formatClock(nextEnd));
            }
        };

        const handleUp = () => {
            document.removeEventListener('mousemove', handleMove);
            document.removeEventListener('mouseup', handleUp);
            setDragMode(null);
            setDragLabel(null);
            onSnapGuideChange(null);
            // Write the final position/duration to IndexedDB now that the
            // drag has settled, instead of on every intermediate frame.
            if (Object.keys(latestUpdate).length > 0) {
                updateTrack(track.id, latestUpdate, true);
            }
        };

        document.addEventListener('mousemove', handleMove);
        document.addEventListener('mouseup', handleUp);
    };

    return (
        <div className="grid grid-cols-[140px_1fr] gap-4 items-center group">
            <div
                onClick={(e) => onSelectTrack(track.id, { multi: e.metaKey || e.ctrlKey })}
                className={`flex flex-col gap-1 rounded-lg px-1.5 py-1 border cursor-pointer transition-colors ${
                    isSelected ? 'bg-blue-500/10 border-blue-500' : 'border-transparent hover:bg-white/5'
                }`}
            >
                <span
                    className="text-[11px] font-bold text-gray-500 truncate group-hover:text-gray-300 transition-colors"
                    title={track.label}
                >
                    {track.label}
                </span>

                <div className="flex items-center gap-1">
                    <button
                        onClick={(e) => { e.stopPropagation(); updateTrack(track.id, { isDisplayed: !track.isDisplayed }, true); }}
                        title={track.isDisplayed ? 'Hide' : 'Show'}
                        className={`p-1 rounded hover:bg-white/10 shrink-0 ${track.isDisplayed ? 'text-blue-400' : 'text-gray-600'}`}
                    >
                        {track.isDisplayed ? <Eye size={12} /> : <EyeOff size={12} />}
                    </button>

                    <button
                        onClick={(e) => { e.stopPropagation(); updateTrack(track.id, { isMirrored: !track.isMirrored }, true); }}
                        title="Mirror Flip"
                        className={`p-1 rounded hover:bg-white/10 shrink-0 ${track.isMirrored ? 'text-blue-400' : 'text-gray-600'}`}
                    >
                        <FlipHorizontal size={12} />
                    </button>

                    <button
                        onClick={(e) => { e.stopPropagation(); updateTrack(track.id, { isMuted: !track.isMuted }, true); }}
                        title={track.isMuted ? 'Unmute' : 'Mute'}
                        className={`p-1 rounded hover:bg-white/10 shrink-0 ${track.isMuted ? 'text-gray-600' : 'text-blue-400'}`}
                    >
                        {track.isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                    </button>

                    <button
                        onClick={(e) => { e.stopPropagation(); onDeleteTrack(track.id); }}
                        title="Delete"
                        className="p-1 rounded hover:bg-red-500/20 text-gray-600 hover:text-red-500 transition-colors shrink-0"
                    >
                        <Trash2 size={12} />
                    </button>
                </div>
            </div>

            <div ref={laneRef} className={`relative h-10 bg-white/[0.02] rounded-xl border border-white/[0.05] ${track.isDisplayed ? '' : 'opacity-40'}`}>
                <div
                    className={`absolute h-full rounded-lg border flex items-center justify-between cursor-grab active:cursor-grabbing z-10 ${
                        dragMode ? 'ring-2 ring-blue-400 z-20' : 'transition-all'
                    } ${isActive ? 'bg-blue-600/30 border-blue-400' : 'bg-white/5 border-white/10'}`}
                    style={{
                        left: `${(track.startTime / maxDuration) * 100}%`,
                        width: `${(track.duration / maxDuration) * 100}%`,
                    }}
                    onMouseDown={(e) => beginDrag(e, 'move')}
                >
                    {/* Progress Fill Indicator — absolutely positioned across the
                        clip's own full width (not inset by the trim handles/padding
                        below), so `progress`% here lands on the exact same pixel as
                        the global playhead line in Canvas.tsx: both are computed as
                        a fraction of the same maxDuration, so left(clip) + progress%
                        of width(clip) == masterTime / maxDuration. Nesting it inside
                        the padded flex content instead (as before) shrank its 0-100%
                        span by the handles' width plus its own padding, so its filled
                        edge stopped short of — or overshot — where the playhead
                        actually was, worse on shorter clips where that inset is a
                        bigger fraction of the box. */}
                    <div className="absolute inset-x-0 top-1.5 h-1 bg-white/10 overflow-hidden pointer-events-none">
                        <div className="h-full bg-white transition-all duration-100" style={{ width: `${progress}%` }} />
                    </div>

                    {/* Left Trim Handle */}
                    <div
                        className="w-2 h-full cursor-ew-resize hover:bg-white/20 rounded-l-lg shrink-0"
                        onMouseDown={(e) => beginDrag(e, 'trim-left')}
                    />

                    <div className="flex-1 h-full flex flex-col justify-end pb-1.5 px-3 overflow-hidden pointer-events-none">
                        <span className="text-[9px] text-white/40 font-mono">{formatTime(track.duration)}s</span>
                    </div>

                    {/* Right Trim Handle */}
                    <div
                        className="w-2 h-full cursor-ew-resize hover:bg-white/20 rounded-r-lg shrink-0"
                        onMouseDown={(e) => beginDrag(e, 'trim-right')}
                    />

                    {/* Live start-time readout while dragging/trimming */}
                    {dragMode && dragLabel && (
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-black/90 border border-blue-400/30 text-[10px] font-mono text-blue-300 whitespace-nowrap pointer-events-none z-30">
                            {dragLabel}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
