import React, { useState } from "react";
// import { Header } from './components/layout/Header';
import { Canvas } from './components/layout/Canvas';
import { Sidebar } from './components/layout/Sidebar';
// import { ReportIssueButton } from './components/layout/ReportIssueButton';
import type { Track } from "./types";

const App: React.FC = () => {
  const [maxDuration, setMaxDuration] = useState<number>(0); // Default to 0 seconds.
  const [tracks, setTracks] = useState<Track[]>([]);
  const [selectedTrackIds, setSelectedTrackIds] = useState<string[]>([]);

  // options.multi (Cmd/Ctrl+click) toggles the track in/out of the current
  // selection; a plain click replaces the selection with just this track.
  const handleSelectTrack = (id: string, options?: { multi?: boolean }) => {
    setSelectedTrackIds(prev => {
      if (options?.multi) {
        return prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id];
      }
      return [id];
    });
  };

  const clearSelection = () => setSelectedTrackIds([]);

  return (
    <div className="flex flex-col h-screen bg-[#121212] text-gray-300 font-sans overflow-hidden">
      {/* <Header /> */}
      {/* <ReportIssueButton /> */}
      <main className="flex flex-1 overflow-hidden">
      <Sidebar
          tracks={tracks}
          setTracks={setTracks}
          selectedTrackIds={selectedTrackIds}
          onSelectTrack={handleSelectTrack}
          setMaxDuration={setMaxDuration}
        />
      <Canvas
          tracks={tracks}
          setTracks={setTracks}
          maxDuration={maxDuration}
          setMaxDuration={setMaxDuration}
          selectedTrackIds={selectedTrackIds}
          onSelectTrack={handleSelectTrack}
          onClearSelection={clearSelection}
        />
      </main>
    </div>
  );
};

export default App;
