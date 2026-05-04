import React, { useState } from 'react';
import { Header } from './layout/Header';
import { LeftSidebar } from './layout/LeftSidebar';
import { Canvas } from './layout/Canvas';
import { RightSidebar } from './layout/RightSidebar';

interface Track {
    id: string;
    label: string;
    startTime: number;
    duration: number;
    url?: string;      // The Blob URL for the media
    type?: string;     // 'video', 'image', or 'audio'
    isDisplayed: boolean; // Toggle for visibility
  }

export default function VideoEditor() {
    const [sources, setSources] = useState([
        { id: 'cam-1', label: 'Main Camera A', type: 'video', file: null, icon: null },
    ]);
    const [tracks, setTracks] = useState([
        { id: '1', label: 'Main Video', startTime: 0, duration: 120 },
        { id: 'cam-1', label: 'Main Camera A', startTime: 10, duration: 60  },
    ]);
    const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);

    return (
        <div className="flex flex-col h-screen bg-[#121212] text-gray-300 font-sans overflow-hidden">
            <Header />
            <main className="flex flex-1 overflow-hidden">
                <LeftSidebar
                    sources={sources}
                    setSources={setSources}
                    selectedSourceId={selectedSourceId}
                    onSelectSource={setSelectedSourceId}
                />
                <Canvas tracks={tracks} setTracks={setTracks} sources={sources} />
                <RightSidebar
                    tracks={tracks}
                    setTracks={setTracks}
                />
            </main>
        </div>
    );
}

