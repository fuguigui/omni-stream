import React, { useEffect, useRef } from 'react';
import { deleteTrackFromDB, getAllTracksFromDB, saveTrackToDB } from '../../utils/db';
import { parseYouTubeVideoId, youtubeThumbnailUrl } from '../../utils/youtube';
import { Eye, EyeOff, FlipHorizontal, Image as ImageIcon, Link2, Music, Plus, Search, Trash2, Upload, Volume2, Video, VolumeX } from 'lucide-react';
import type { Track } from "../../types";

// Define the shape of our props
interface SidebarProps {
    tracks: Track[];
    setTracks: React.Dispatch<React.SetStateAction<Track[]>>;
    selectedTrackIds: string[];
    onSelectTrack: (id: string, options?: { multi?: boolean }) => void;
    setMaxDuration: React.Dispatch<React.SetStateAction<number>>;
}

// Default on-canvas position/size for the Nth track added (existingCount is
// how many tracks were already present before this one). Only the new track
// gets positioned this way — existing tracks are never moved/resized — so
// this can't guarantee zero overlap in every case, but it fixes the previous
// behavior where every track after the first landed on the exact same spot
// (x:50,y:0,width:50,height:100), invisibly stacking on top of one another.
const DEFAULT_LAYOUTS: Array<Pick<Track, 'x' | 'y' | 'width' | 'height'>> = [
    { x: 0, y: 0, width: 100, height: 100 }, // 1st track: full frame
    { x: 50, y: 0, width: 50, height: 100 }, // 2nd track: right half
    { x: 0, y: 50, width: 50, height: 50 },  // 3rd track: bottom-left quadrant
    { x: 50, y: 50, width: 50, height: 50 }, // 4th track: bottom-right quadrant
];

const getDefaultLayout = (existingCount: number): Pick<Track, 'x' | 'y' | 'width' | 'height'> => {
    if (existingCount < DEFAULT_LAYOUTS.length) {
        return DEFAULT_LAYOUTS[existingCount];
    }
    // Beyond a 2x2 grid: cascade smaller boxes diagonally so a 5th, 6th, ...
    // track is at least visually distinct rather than exactly overlapping
    // the 4th one forever.
    const step = (existingCount - DEFAULT_LAYOUTS.length) % 6;
    const offset = 5 + step * 8;
    return { x: offset, y: offset, width: 35, height: 35 };
};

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
    selectedTrackIds,
    onSelectTrack,
    setMaxDuration }: SidebarProps) => {

    const [searchQuery, setSearchQuery] = React.useState('');
    const [youtubeUrlInput, setYoutubeUrlInput] = React.useState('');
    const [youtubeError, setYoutubeError] = React.useState<string | null>(null);
    const [isDragOver, setIsDragOver] = React.useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleAddClick = () => {
        fileInputRef.current?.click();
    };

    const handleAddYoutubeUrl = async () => {
        const videoId = parseYouTubeVideoId(youtubeUrlInput.trim());
        if (!videoId) {
            setYoutubeError("Couldn't find a video ID in that URL.");
            return;
        }

        const newTrack: Track = {
            id: Math.random().toString(36).substring(2, 9),
            label: `YouTube: ${videoId}`,
            type: 'youtube',
            youtubeId: videoId,
            url: `https://www.youtube.com/watch?v=${videoId}`,
            startTime: 0,
            duration: 10, // Placeholder — corrected once the player reports its real duration
            isDisplayed: true,
            isMuted: false,
            isMirrored: false,
            ...getDefaultLayout(tracks.length),
            zoom: 1,
            cropX: 50,
            cropY: 50,
        };

        await saveTrackToDB(newTrack);

        const nextTracks = [...tracks, newTrack];
        setTracks(nextTracks);
        setMaxDuration(Math.max(...nextTracks.map(t => t.startTime + t.duration), 0));

        setYoutubeError(null);
        setYoutubeUrlInput('');
    };
    // TODO: add a deduplicated operation.
    const addFiles = async (files: FileList | File[]) => {
        const existingCount = tracks.length;
        const promises = Array.from(files).map(async (file, index) => {
            let type = 'video';
            if (file.type.startsWith('image/')) type = 'image';
            if (file.type.startsWith('audio/')) type = 'audio';

            const realDuration = await getMediaDuration(file);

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
                // +index so multiple files dropped in the same batch each get
                // their own slot too, instead of all landing on existingCount's.
                ...getDefaultLayout(existingCount + index),
                zoom: 1,
                cropX: 50,
                cropY: 50,
            }
            await saveTrackToDB(newTrack);

            return newTrack;
        });

        // Wait for all the asynchronous media durations to resolve completely
        const newEntries = await Promise.all(promises);
        const nextTracks = [...tracks, ...newEntries];
        setTracks(nextTracks);
        setMaxDuration(Math.max(...nextTracks.map(t => t.startTime + t.duration), 0));
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;
        await addFiles(files);
        e.target.value = ''; // Allow re-selecting the same file(s) later
    };

    const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        const files = e.dataTransfer.files;
        if (!files || files.length === 0) return;
        await addFiles(files);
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

                // Reconstruct dynamic live blob URLs for every single track found on disk.
                // Also backfill zoom/cropX/cropY for tracks saved before those fields
                // existed, so old records don't render with an undefined transform.
                const rehydratedTracks = savedTracks.map(track => {
                    const withDefaults = {
                        ...track,
                        zoom: track.zoom ?? 1,
                        cropX: track.cropX ?? 50,
                        cropY: track.cropY ?? 50,
                    };
                    if (track.file) {
                        return {
                            ...withDefaults,
                            url: URL.createObjectURL(track.file) // Generate a valid pointer for this new tab session
                        };
                    }
                    return withDefaults;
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
            <div className="p-4 border-b border-white/5 space-y-3">
                {/* Upload video */}
                <div className="bg-[#1A1A1A] rounded-xl p-3 border border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 bg-white/5 rounded-lg text-blue-400">
                            <Upload size={14} />
                        </div>
                        <h3 className="text-xs font-bold text-white">Upload video</h3>
                    </div>
                    <p className="text-[10px] text-gray-500 mb-2">
                        Video files from your computer.
                    </p>

                    <div
                        onClick={handleAddClick}
                        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                        onDragLeave={() => setIsDragOver(false)}
                        onDrop={handleDrop}
                        className={`flex flex-col items-center justify-center gap-1 py-4 rounded-lg border-2 border-dashed cursor-pointer transition-colors ${
                            isDragOver ? 'border-blue-400 bg-blue-400/5' : 'border-white/10 hover:border-white/20'
                        }`}
                    >
                        <Plus size={16} className="text-gray-400" />
                        <span className="text-[11px] font-semibold text-gray-300">Drop files or click to upload</span>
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

                {/* Add from YouTube */}
                <div className="bg-[#1A1A1A] rounded-xl p-3 border border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 bg-white/5 rounded-lg text-red-400">
                            <Link2 size={14} />
                        </div>
                        <h3 className="text-xs font-bold text-white">Add from YouTube</h3>
                    </div>
                    <p className="text-[10px] text-gray-500 mb-2">
                        Preview and playback only — YouTube tracks can't be cropped or exported.
                    </p>

                    <div className="flex items-center gap-1.5">
                        <input
                            type="text"
                            value={youtubeUrlInput}
                            onChange={(e) => setYoutubeUrlInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleAddYoutubeUrl(); }}
                            placeholder="https://youtube.com/watch?v=..."
                            className="flex-1 min-w-0 bg-[#121212] border border-white/10 rounded-lg px-3 py-2 text-xs outline-none focus:border-white/20 transition-all"
                        />
                        <button
                            onClick={handleAddYoutubeUrl}
                            className="flex items-center gap-1 px-3 py-2 text-xs font-bold bg-white text-black hover:bg-white/90 rounded-lg transition-colors shrink-0"
                        >
                            <Plus size={14} /> Add
                        </button>
                    </div>
                    {youtubeError ? (
                        <p className="text-[10px] text-red-400 mt-1.5">{youtubeError}</p>
                    ) : (
                        <p className="text-[10px] text-gray-600 mt-1.5">Works with youtube.com/watch, youtu.be, and /shorts links.</p>
                    )}
                </div>
            </div>

            <div className="p-4 flex-1 overflow-y-auto">
                {/* TODO: develop this Extension function
                <div className="flex gap-6 mb-6 border-b border-white/5 pb-2 text-sm font-medium">
                    <button className="text-white relative after:absolute after:bottom-[-9px] after:left-0 after:right-0 after:h-[2px] after:bg-white">
                        Sources
                    </button>
                    <button className="text-gray-500 hover:text-gray-300">Extensions</button>
                </div> */}
                {filteredTracks.map(track => {
                    const isSelected = selectedTrackIds.includes(track.id);
                    return (
                    <div
                        key={track.id}
                        onClick={(e) => onSelectTrack(track.id, { multi: e.metaKey || e.ctrlKey })}
                        className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer group ${
                            isSelected ? 'bg-blue-500/10 border-blue-500' : 'bg-white/5 border-white/10'
                        }`}
                    >
                        {/* Thumbnail Preview */}
                        <div className="w-10 h-6 bg-black rounded flex-shrink-0 overflow-hidden">
                            {track.type === 'youtube' && track.youtubeId ? (
                                <img src={youtubeThumbnailUrl(track.youtubeId)} className="w-full h-full object-cover" />
                            ) : track.type?.startsWith('image') ? (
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
                            onClick={(e) => { e.stopPropagation(); toggleVisibility(track.id); }}
                            className={`p-1.5 rounded hover:bg-white/10 ${track.isDisplayed ? 'text-blue-400' : 'text-gray-600'}`}
                        >
                            {track.isDisplayed ? <Eye size={14} /> : <EyeOff size={14} />}
                        </button>

                        {/* Mirror Flip Button */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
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
                        <button onClick={(e) => { e.stopPropagation(); toggleMute(track.id); }}>
                            {track.isMuted ? (
                                <VolumeX size={18} className="text-gray-500 hover:text-white cursor-pointer" />
                            ) : (
                                <Volume2 size={18} className="text-gray-500 hover:text-white cursor-pointer" />
                            )}
                        </button>

                        {/* Delete Button */}
                        <button
                            onClick={(e) => { e.stopPropagation(); deleteTrack(track.id); }}
                            className="p-1.5 rounded hover:bg-red-500/20 text-gray-600 hover:text-red-500 transition-colors"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                    );
                })}
            </div>

            {selectedTrackIds.length > 0 && (() => {
                const firstSelected = tracks.find(t => selectedTrackIds.includes(t.id));
                const cropDisabled = firstSelected?.type === 'youtube';
                return (
                    <div className="p-4 border-t border-white/5 space-y-2">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold text-white">Crop & Zoom</h3>
                            <button
                                onClick={() => setTracks(prev => prev.map(t =>
                                    selectedTrackIds.includes(t.id) ? { ...t, zoom: 1, cropX: 50, cropY: 50 } : t
                                ))}
                                className="text-[10px] text-gray-500 hover:text-white"
                            >
                                Reset
                            </button>
                        </div>
                        <p className="text-[10px] text-gray-500">
                            {selectedTrackIds.length} track{selectedTrackIds.length > 1 ? 's' : ''} selected
                            {cropDisabled ? ' — YouTube tracks can\'t be cropped' : ''}
                        </p>

                        <label className="block text-[10px] text-gray-500 uppercase tracking-wide">Zoom</label>
                        <input
                            type="range" min="1" max="4" step="0.1"
                            value={firstSelected?.zoom ?? 1}
                            disabled={cropDisabled}
                            onChange={(e) => {
                                const zoom = parseFloat(e.target.value);
                                setTracks(prev => prev.map(t => selectedTrackIds.includes(t.id) ? { ...t, zoom } : t));
                            }}
                            className="w-full disabled:opacity-30"
                        />

                        <label className="block text-[10px] text-gray-500 uppercase tracking-wide">Pan X</label>
                        <input
                            type="range" min="0" max="100"
                            value={firstSelected?.cropX ?? 50}
                            disabled={cropDisabled}
                            onChange={(e) => {
                                const cropX = parseFloat(e.target.value);
                                setTracks(prev => prev.map(t => selectedTrackIds.includes(t.id) ? { ...t, cropX } : t));
                            }}
                            className="w-full disabled:opacity-30"
                        />

                        <label className="block text-[10px] text-gray-500 uppercase tracking-wide">Pan Y</label>
                        <input
                            type="range" min="0" max="100"
                            value={firstSelected?.cropY ?? 50}
                            disabled={cropDisabled}
                            onChange={(e) => {
                                const cropY = parseFloat(e.target.value);
                                setTracks(prev => prev.map(t => selectedTrackIds.includes(t.id) ? { ...t, cropY } : t));
                            }}
                            className="w-full disabled:opacity-30"
                        />
                    </div>
                );
            })()}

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
