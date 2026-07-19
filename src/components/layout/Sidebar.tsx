import React, { useEffect, useRef } from 'react';
import { deleteTrackFromDB, getAllTracksFromDB, saveTrackToDB } from '../../utils/db';
import { Eye, EyeOff, FlipHorizontal, Image as ImageIcon, Music, Plus, Search, Trash2, Volume2, Video, VolumeX } from 'lucide-react';
import type { Track } from "../../types";

// Define the shape of our props
interface SidebarProps {
    tracks: Track[];
    setTracks: React.Dispatch<React.SetStateAction<Track[]>>;
    selectedTrackId: string | null;
    onSelectTrack: (id: string) => void;
    setMaxDuration: React.Dispatch<React.SetStateAction<number>>;
}

const getMediaDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
        // Only attempt to get duration for video/audio
        if (!file.type.startsWith('video') && !file.type.startsWith('audio')) {
            resolve(10); // Default 10s for images
            return;
        }

        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
            window.URL.revokeObjectURL(video.src);
            resolve(video.duration);
        };
        video.onerror = () => resolve(30); // Fallback if loading fails
        video.src = URL.createObjectURL(file);
    });
};


export const Sidebar = ({
    tracks, setTracks,
    selectedTrackId,
    onSelectTrack,
    setMaxDuration }: SidebarProps) => {

    const [searchQuery, setSearchQuery] = React.useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleAddClick = () => {
        fileInputRef.current?.click();
    };
    // TODO: add a deduplicated operation.
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const promises = Array.from(files).map(async (file) => {
            let type = 'video';
            if (file.type.startsWith('image/')) type = 'image';
            if (file.type.startsWith('audio/')) type = 'audio';

            const realDuration = await getMediaDuration(file);
            const hasExistingTracks = tracks.length > 0;

            const id = Math.random().toString(36).substring(2, 9);
            const newTrack: Track = {
                id: id,
                file: file,
                label: file.name,
                type: type,
                url: URL.createObjectURL(file),
                startTime: 0,
                duration: realDuration,
                isDisplayed: true,
                isMuted: false,
                isMirrored: false,
                x: hasExistingTracks ? 50 : 0,
                y: 0,
                width: hasExistingTracks ? 50 : 100,
                height: 100,
            }
            await saveTrackToDB(newTrack);

            return newTrack;
        });

        // 2. Wait for all the asynchronous media durations to resolve completely
        const newEntries = await Promise.all(promises);
        const nextTracks = [...tracks, ...newEntries];
        setTracks(nextTracks);
        setMaxDuration(Math.max(...nextTracks.map(t => t.startTime + t.duration), 0));
    };

    const filteredTracks = tracks.filter(t =>
        t.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const toggleVisibility = (id: string) => {
        const nextTracks = tracks.map((t: Track) =>
            t.id === id ? { ...t, isDisplayed: !t.isDisplayed } : t
        );

        setTracks(nextTracks);

        // Calculate the new max duration using the fresh nextTracks data
        const newMaxDuration = nextTracks.reduce((max, t) => {
            if (t.isDisplayed) {
                const trackEnd = t.startTime + t.duration;
                return trackEnd > max ? trackEnd : max;
            }
            return max;
        }, 0);

        // Update the max duration state safely
        setMaxDuration(newMaxDuration);
    };

    const toggleMute = (id: string) => {
        setTracks(prev => prev.map((t: Track) =>
            t.id === id ? { ...t, isMuted: !t.isMuted } : t
        ));
    };

    const deleteTrack = async (id: string) => {
        // 1. Delete from IndexedDB first
        await deleteTrackFromDB(id);

        const trackToDelete = tracks.find(t => t.id === id);

        // Clean up the memory used by the Blob URL
        if (trackToDelete?.url) {
            URL.revokeObjectURL(trackToDelete.url);
        }

        const nextTracks = tracks.filter(t => t.id !== id);
        setTracks(nextTracks);

        // Recalculate the max duration now that this track is gone
        const newMaxDuration = nextTracks.reduce((max, t) => {
            if (t.isDisplayed) {
                const trackEnd = t.startTime + t.duration;
                return trackEnd > max ? trackEnd : max;
            }
            return max;
        }, 0);

        setMaxDuration(newMaxDuration);
    };

    // 1. STARTUP HOOK: Load everything permanently saved on disk
    useEffect(() => {
        const loadStoredTracks = async () => {
            try {
                const savedTracks = await getAllTracksFromDB();
                if (!savedTracks || savedTracks.length === 0) return;

                // Reconstruct dynamic live blob URLs for every single track found on disk
                const rehydratedTracks = savedTracks.map(track => {
                    if (track.file) {
                        return {
                            ...track,
                            url: URL.createObjectURL(track.file) // Generate a valid pointer for this new tab session
                        };
                    }
                    return track;
                });

                setTracks(rehydratedTracks);
                setMaxDuration(Math.max(...rehydratedTracks.map((t: Track) => t.isDisplayed ? t.startTime + t.duration : 0), 0));
            } catch (error) {
                console.error("Failed to rehydrate track media out of IndexedDB:", error);
            }
        };

        loadStoredTracks();
    }, []); // Empty array ensures this ONLY fires once when the browser finishes loading the page layout

    return (
        <aside className="w-100 border-r border-white/5 bg-[#121212] flex flex-col shrink-0">
            <div className="p-4 border-b border-white/5">
                <div className="flex items-center bg-[#1A1A1A] rounded-xl p-1.5 border border-white/10 shadow-lg">
                    <button
                        onClick={handleAddClick}
                        className="flex flex-1 items-center justify-center gap-2 px-3 py-2 text-xs font-bold hover:bg-white/10 rounded-lg transition-colors text-white"
                    >
                        <Plus size={16} /> Add Media
                    </button>
                    <div className="w-px h-5 bg-white/10 mx-1" />
                    {/* TODO: add AI extensions */}
                    {/* <button className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                        <Sparkles size={16} />
                    </button> */}
                </div>

                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    multiple
                    accept="video/*,image/*,audio/*"
                    className="hidden"
                />
            </div>

            <div className="p-4 flex-1 overflow-y-auto">
                {/* TODO: develop this Extension function
                <div className="flex gap-6 mb-6 border-b border-white/5 pb-2 text-sm font-medium">
                    <button className="text-white relative after:absolute after:bottom-[-9px] after:left-0 after:right-0 after:h-[2px] after:bg-white">
                        Sources
                    </button>
                    <button className="text-gray-500 hover:text-gray-300">Extensions</button>
                </div> */}
                {filteredTracks.map(track => (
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

            <div className="p-4 border-t border-white/5">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        type="text"
                        placeholder="Search files..."
                        className="w-full bg-[#1A1A1A] border border-white/5 rounded-xl py-2 pl-9 pr-3 text-xs outline-none focus:border-white/20 transition-all"
                    />
                </div>
            </div>
        </aside>
    );
};
