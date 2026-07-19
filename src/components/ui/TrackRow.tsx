import type { Track } from "../../types";

interface TrackRowProps {
    track: Track;
    masterTime: number;
    maxDuration: number;
    totalTracksDuration: number;
    updateTrack: (id: string, updates: Partial<Track>) => void;
}

export const TrackRow = ({ track, masterTime, maxDuration, totalTracksDuration, updateTrack }: TrackRowProps) => {
    const isActive = masterTime >= track.startTime && masterTime <= (track.startTime + track.duration);
    const progress = isActive
        ? ((masterTime - track.startTime) / track.duration) * 100
        : masterTime > (track.startTime + track.duration) ? 100 : 0;

    const formatTime = (seconds: number) => {
        return seconds.toFixed(1);
    };

    return (
        <div className="grid grid-cols-[140px_1fr] gap-4 items-center group">
            <div className="text-[11px] font-bold text-gray-500 truncate group-hover:text-gray-300 transition-colors">
                {track.label}
            </div>

            <div className="relative h-10 bg-white/[0.02] rounded-xl border border-white/[0.05]">
                <div
                    className={`absolute h-full rounded-lg border flex items-center justify-between transition-all z-10 ${
                        isActive ? 'bg-blue-600/30 border-blue-400' : 'bg-white/5 border-white/10'
                    }`}
                    style={{
                        left: `${(track.startTime / maxDuration) * 100}%`,
                        width: `${(track.duration / maxDuration) * 100}%`
                    }}
                >
                    {/* Left Trim Handle */}
                    <div className="w-2 h-full cursor-ew-resize hover:bg-white/20 rounded-l-lg relative">
                        <input
                            type="range" min="0" max={track.startTime + track.duration - 1}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                            onChange={(e) => {
                                const val = parseInt(e.target.value);
                                const diff = track.startTime - val;
                                updateTrack(track.id, { startTime: val, duration: track.duration + diff });
                            }}
                        />
                    </div>

                    {/* Progress Fill Indicator */}
                    <div className="flex-1 h-full flex flex-col justify-center px-3 overflow-hidden pointer-events-none">
                        <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden mb-1">
                            <div className="h-full bg-white transition-all duration-100" style={{ width: `${progress}%` }} />
                        </div>
                        <span className="text-[9px] text-white/40 font-mono">{formatTime(track.duration)}s</span>
                    </div>

                    {/* Right Trim Handle */}
                    <div className="w-2 h-full cursor-ew-resize hover:bg-white/20 rounded-r-lg relative">
                        <input
                            type="range" min="1" max={maxDuration - track.startTime}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                            onChange={(e) => updateTrack(track.id, { duration: parseInt(e.target.value) })}
                        />
                    </div>
                </div>

                {/* Track Move Track */}
                <input
                    type="range" min="0" max={Math.max(0, totalTracksDuration - track.duration)} value={track.startTime}
                    className="absolute inset-0 opacity-0 cursor-move z-0"
                    onChange={(e) => updateTrack(track.id, { startTime: parseInt(e.target.value) })}
                />
            </div>
        </div>
    );
};
