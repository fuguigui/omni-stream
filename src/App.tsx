import React, { useState } from "react";
import { Header } from './components/layout/Header';
import { Canvas } from './components/layout/Canvas';
import { Sidebar } from './components/layout/Sidebar';
import type { MediaFile, Track } from "./types";

const App: React.FC = () => {
  const [sources, setSources] = useState<MediaFile[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-screen bg-[#121212] text-gray-300 font-sans overflow-hidden">
      <Header />
      <main className="flex flex-1 overflow-hidden">
      <Sidebar
          sources={sources}
          setSources={setSources}
          selectedSourceId={selectedSourceId}
          onSelectSource={setSelectedSourceId}
          tracks={tracks}
          setTracks={setTracks}
        />
      <Canvas tracks={tracks} setTracks={setTracks} sources={sources} />
      </main>
    </div>
  );
};

export default App;
