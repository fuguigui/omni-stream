import React, { useState, useRef } from 'react';
import { Video, Monitor, Layers, Mic, Search, Plus, Sparkles, Image as ImageIcon } from 'lucide-react';
import { NavItem } from '../ui/NavItem';

export const LeftSidebar = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeId, setActiveId] = useState('b-roll');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Initial mock sources
    const [sources, setSources] = useState([
        { id: 'cam-a', icon: <Video size={18} />, label: "Main Camera A" },
        { id: 'b-roll', icon: <Layers size={18} />, label: "B-Roll Footage" },
    ]);

    const handleAddClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const newEntries = Array.from(files).map(file => {
            let icon = <Video size={18} />;
            if (file.type.startsWith('image/')) icon = <ImageIcon size={18} />;
            if (file.type.startsWith('audio/')) icon = <Mic size={18} />;

            return {
                id: Math.random().toString(36).substr(2, 9),
                icon: icon,
                label: file.name
            };
        });

        setSources(prev => [...newEntries, ...prev]);
    };

    const filteredSources = sources.filter(s =>
        s.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <aside className="w-64 border-r border-white/5 bg-[#121212] flex flex-col shrink-0">
            {/* Moved Floating Controls here as a Top Item */}
            <div className="p-4 border-b border-white/5">
                <div className="flex items-center bg-[#1A1A1A] rounded-xl p-1.5 border border-white/10 shadow-lg">
                    <button
                        onClick={handleAddClick}
                        className="flex flex-1 items-center justify-center gap-2 px-3 py-2 text-xs font-bold hover:bg-white/10 rounded-lg transition-colors text-white"
                    >
                        <Plus size={16} /> Add Media
                    </button>
                    <div className="w-px h-5 bg-white/10 mx-1" />
                    <button className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                        <Sparkles size={16} />
                    </button>
                </div>

                {/* Hidden File Input */}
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
                <div className="flex gap-6 mb-6 border-b border-white/5 pb-2 text-sm font-medium">
                    <button className="text-white relative after:absolute after:bottom-[-9px] after:left-0 after:right-0 after:h-[2px] after:bg-white">Sources</button>
                    <button className="text-gray-500 hover:text-gray-300">Extensions</button>
                </div>

                <nav className="space-y-1">
                    {filteredSources.map((source) => (
                        <div key={source.id} onClick={() => setActiveId(source.id)}>
                            <NavItem
                                icon={source.icon}
                                label={source.label}
                                active={activeId === source.id}
                            />
                        </div>
                    ))}
                </nav>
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
