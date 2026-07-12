import React, { useState } from "react";
import { Header } from './components/layout/Header';
import { Canvas } from './components/layout/Canvas';
import { Sidebar } from './components/layout/Sidebar';
import type { Track } from "./types";

const App: React.FC = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-screen bg-[#121212] text-gray-300 font-sans overflow-hidden">
      <Header />
      <main className="flex flex-1 overflow-hidden">
      <Sidebar
          tracks={tracks}
          setTracks={setTracks}
          selectedTrackId={selectedTrackId}
          onSelectTrack={setSelectedTrackId}
        />
      <Canvas tracks={tracks} setTracks={setTracks}/>
      </main>
    </div>
  );
};

export default App;
