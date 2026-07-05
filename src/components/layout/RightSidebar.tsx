import { Plus, Eye, EyeOff, Trash2, Volume2, VolumeX, FlipHorizontal } from 'lucide-react';
import type { Track } from "../../types";

// Define the shape of the right side props
interface RightSidebarProps {
    tracks: Track[];
    setTracks: React.Dispatch<React.SetStateAction<Track[]>>;
}

export const RightSidebar = ({ tracks, setTracks }: RightSidebarProps) => {

    const toggleVisibility = (id: string) => {
        setTracks(prev => prev.map((t: Track) =>
            t.id === id ? { ...t, isDisplayed: !t.isDisplayed } : t
        ));
    };

    const toggleMute = (id: string) => {
        setTracks(prev => prev.map((t: Track) =>
            t.id === id ? { ...t, isMuted: !t.isMuted } : t
        ));
    };

    const deleteTrack = (id: string) => {
        setTracks(prev => {
            const trackToDelete = prev.find(t => t.id === id);

            // Clean up the memory used by the Blob URL
            if (trackToDelete?.url) {
                URL.revokeObjectURL(trackToDelete.url);
            }

            return prev.filter(t => t.id !== id);
        });
    };

    return (
        <aside className="w-72 border-l border-white/5 bg-[#121212] p-5 flex flex-col shrink-0">
            <div className="flex items-center justify-between mb-5">
                <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Layers</span>
                <button className="p-1 hover:bg-white/5 rounded-md"><Plus size={14} /></button>
            </div>

            <div className="space-y-2">
                {tracks.map(track => (
                    <div
                        key={track.id}
                        className="flex items-center gap-3 p-2 bg-white/5 rounded-lg border border-white/10 group"
                    >
                        {/* Thumbnail Preview */}
                        <div className="w-10 h-6 bg-black rounded flex-shrink-0 overflow-hidden">
                            {track.type?.startsWith('image') ? (
                                <img src={track.url} className="w-full h-full object-cover" />
                            ) : track.type?.startsWith('video') ? (
                                /* If track.cover exists, use it. Otherwise, fall back to the video source directly to let the browser render the first frame. */
                                <video src={track.url} className="w-full h-full object-cover" muted playsInline preload="metadata" />
                            ) : (
                                <div className="w-full h-full bg-blue-900/20" />
                            )}
                        </div>

                        <span className="flex-1 text-xs truncate" title={track.label}>{track.label}</span>

                        {/* Visibility Toggle */}
                        <button
                            onClick={() => toggleVisibility(track.id)}
                            className={`p-1.5 rounded hover:bg-white/10 ${track.isDisplayed ? 'text-blue-400' : 'text-gray-600'}`}
                        >
                            {track.isDisplayed ? <Eye size={14} /> : <EyeOff size={14} />}
                        </button>

                        {/* Mirror Flip Button */}
                        <button
                            onClick={() => {
                                setTracks(prev => prev.map(t =>
                                    t.id === track.id ? { ...t, isMirrored: !t.isMirrored } : t
                                ));
                            }}
                            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${track.isMirrored ? 'text-blue-400' : 'text-gray-500'}`}
                            title="Mirror Flip"
                        >
                            <FlipHorizontal size={14} />
                        </button>

                        {/* Mute Toggle */}
                        <button onClick={() => toggleMute(track.id)}>
                            {track.isMuted ? (
                                <VolumeX size={18} className="text-gray-500 hover:text-white cursor-pointer" />
                            ) : (
                                <Volume2 size={18} className="text-gray-500 hover:text-white cursor-pointer" />
                            )}
                        </button>

                        {/* Delete Button */}
                        <button
                            onClick={() => deleteTrack(track.id)}
                            className="p-1.5 rounded hover:bg-red-500/20 text-gray-600 hover:text-red-500 transition-colors"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </aside>
    );
};
