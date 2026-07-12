import React, { useRef } from 'react';
import { Eye, EyeOff, FlipHorizontal, Image as ImageIcon, Music, Plus, Search, Trash2, Volume2, Video, VolumeX } from 'lucide-react';
import { NavItem } from '../ui/NavItem';
import type { MediaFile, Track } from "../../types";

// Define the shape of our props
interface SidebarProps {
    sources: MediaFile[];
    setSources: React.Dispatch<React.SetStateAction<MediaFile[]>>;
    selectedSourceId: string | null;
    onSelectSource: (id: string) => void;
    tracks: Track[];
    setTracks: React.Dispatch<React.SetStateAction<Track[]>>;
}

// Map each type directly to its respective icon component
const iconMap = {
    video: <Video size={18} />,
    image: <ImageIcon size={18} />,
    audio: <Music size={18} />
};

export const Sidebar = ({ sources,
    setSources,
    selectedSourceId,
    onSelectSource, tracks, setTracks }: SidebarProps) => {

    const [searchQuery, setSearchQuery] = React.useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleAddClick = () => {
        fileInputRef.current?.click();
    };
    // TODO: add a deduplicated operation.
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const newEntries = Array.from(files).map(file => {
            // Determine the type for logic later
            let type = 'video';
            if (file.type.startsWith('image/')) type = 'image';
            if (file.type.startsWith('audio/')) type = 'audio';

            return {
                id: Math.random().toString(36).substr(2, 9),
                file: file, // CRITICAL: Store the actual browser File object
                label: file.name,
                type: type,
                icon: iconMap[type]
            };
        });

        setSources(prev => [...prev, ...newEntries]);
    };

    const filteredSources = sources.filter(s =>
        s.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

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
        <aside className="w-136 border-r border-white/5 bg-[#121212] flex flex-col shrink-0">
            {/* // <aside className="w-72 border-l border-white/5 bg-[#121212] p-5 flex flex-col shrink-0"> */}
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

                <nav className="space-y-1">
                    {filteredSources.map((source) => (
                        <div
                            key={source.id}
                            draggable
                            onDragStart={(e) => {
                                // 2. Attach data to the drag event
                                e.dataTransfer.setData("sourceId", source.id);
                                e.dataTransfer.setData("label", source.label);
                                e.dataTransfer.effectAllowed = "copy";
                            }}
                            onClick={() => onSelectSource(source.id)}
                            className="cursor-grab active:cursor-grabbing"
                        >
                            <NavItem
                                icon={source.icon}
                                label={source.label}
                                active={selectedSourceId === source.id}
                            />
                        </div>
                    ))}
                </nav>
            </div>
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

            <div className="p-4 border-t border-white/5">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        type="text"
                        placeholder="Search sources..."
                        className="w-full bg-[#1A1A1A] border border-white/5 rounded-xl py-2 pl-9 pr-3 text-xs outline-none focus:border-white/20 transition-all"
                    />
                </div>
            </div>
        </aside>
    );
};
